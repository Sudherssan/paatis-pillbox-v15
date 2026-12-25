import type { Request, Response } from "express";


/** Generate a bounded window of dose records from caregiver-approved medicine times.
 * Duplicate calls are safe because the database has a unique medicine/time key.
 */
export async function generateDoseSchedule(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const { patient_id, from_date, days = 7, timezone_offset_minutes = 0 } = req.body ?? {};
    if (typeof patient_id !== "string" || !patient_id.trim()) {
      res.status(400).json({ success: false, message: "patient_id is required." });
      return;
    }
    if (!Number.isInteger(days) || days < 1 || days > 14) {
      res.status(400).json({ success: false, message: "days must be between 1 and 14." });
      return;
    }
    if (!Number.isInteger(timezone_offset_minutes) || Math.abs(timezone_offset_minutes) > 840) {
      res.status(400).json({ success: false, message: "Invalid timezone offset." });
      return;
    }
    const startDate = typeof from_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(from_date)
      ? from_date : new Date().toISOString().slice(0, 10);
    const [year, month, day] = startDate.split("-").map(Number);
    const checkDate = new Date(Date.UTC(year, month - 1, day));
    if (checkDate.getUTCFullYear() !== year || checkDate.getUTCMonth() !== month - 1 || checkDate.getUTCDate() !== day) {
      res.status(400).json({ success: false, message: "Invalid from_date." });
      return;
    }

    const { data: medicines, error: medicineError } = await req.supabase
      .from("medicines").select("id, time, frequency, start_date, end_date")
      .eq("patient_id", patient_id);
    if (medicineError) {
      res.status(400).json({ success: false, message: medicineError.message });
      return;
    }

    const rows: Array<{ medicine_id: string; scheduled_at: string; status: "pending" }> = [];
    for (const medicine of medicines ?? []) {
      if (/as needed|not specified|other/i.test(String(medicine.frequency ?? ""))) continue;
      const times = String(medicine.time ?? "").split(",").map((value: string) => value.trim()).filter((value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value));
      if (!times.length) continue;
      for (let dayOffset = 0; dayOffset < days; dayOffset += 1) {
        const localDay = new Date(Date.UTC(year, month - 1, day + dayOffset));
        const dateKey = `${localDay.getUTCFullYear()}-${String(localDay.getUTCMonth() + 1).padStart(2, "0")}-${String(localDay.getUTCDate()).padStart(2, "0")}`;
        if (medicine.start_date && dateKey < medicine.start_date) continue;
        if (medicine.end_date && dateKey > medicine.end_date) continue;
        for (const time of times) {
          const [hour, minute] = time.split(":").map(Number);
          const utcMillis = Date.UTC(localDay.getUTCFullYear(), localDay.getUTCMonth(), localDay.getUTCDate(), hour, minute) + timezone_offset_minutes * 60_000;
          rows.push({ medicine_id: medicine.id, scheduled_at: new Date(utcMillis).toISOString(), status: "pending" });
        }
      }
    }
    if (!rows.length) {
      res.status(200).json({ success: true, created: 0, message: "No timed medicines need scheduling. As-needed or unconfigured medicines are skipped." });
      return;
    }
    const { data, error } = await req.supabase.from("dose_logs")
      .upsert(rows, { onConflict: "medicine_id,scheduled_at", ignoreDuplicates: true })
      .select("id");
    if (error) {
      res.status(400).json({ success: false, message: `Could not generate doses. Apply the V10 database migration: ${error.message}` });
      return;
    }
    res.status(200).json({ success: true, created: data?.length ?? 0, considered: rows.length, message: "Dose schedule checked. Existing doses were not duplicated." });
  } catch (error) {
    console.error("Generate dose schedule error:", error);
    res.status(500).json({ success: false, message: "Could not generate the dose schedule." });
  }
}

export async function createDoseLog(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { medicine_id, scheduled_at } = req.body;

    if (!medicine_id || !scheduled_at) {
      res.status(400).json({
        success: false,
        message: "Medicine ID and scheduled time are required.",
      });
      return;
    }

    const scheduledDate = new Date(scheduled_at);

    if (Number.isNaN(scheduledDate.getTime())) {
      res.status(400).json({ success: false, message: "Invalid scheduled time." });
      return;
    }

    const { data, error } = await req.supabase
      .from("dose_logs")
      .upsert({
        medicine_id,
        scheduled_at: scheduledDate.toISOString(),
        status: "pending",
      }, { onConflict: "medicine_id,scheduled_at", ignoreDuplicates: true })
      .select()
      .maybeSingle();

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    // An existing dose is deliberately left untouched (especially if already taken).
    let dose = data;
    if (!dose) {
      const existing = await req.supabase.from("dose_logs").select("*")
        .eq("medicine_id", medicine_id).eq("scheduled_at", scheduledDate.toISOString()).single();
      if (existing.error || !existing.data) {
        res.status(400).json({ success: false, message: "Dose could not be created or retrieved." });
        return;
      }
      dose = existing.data;
    }

    res.status(200).json({
      success: true,
      message: data ? "Dose scheduled successfully." : "Dose already existed; existing status preserved.",
      dose,
    });
  } catch (error) {
    console.error("Create dose error:", error);
    res.status(500).json({ success: false, message: "Could not schedule dose." });
  }
}

export async function getDoseLogs(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const medicineId = req.query.medicine_id;
    const patientId = req.query.patient_id;

    let query = req.supabase
      .from("dose_logs")
      .select("*, medicines!inner(id, name, dosage, patient_id)")
      .order("scheduled_at", { ascending: false });

    if (medicineId && typeof medicineId === "string") {
      query = query.eq("medicine_id", medicineId);
    }

    if (patientId && typeof patientId === "string") {
      query = query.eq("medicines.patient_id", patientId);
    }

    const { data, error } = await query;

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(200).json({
      success: true,
      count: data.length,
      doses: data,
    });
  } catch (error) {
    console.error("Get dose logs error:", error);
    res.status(500).json({ success: false, message: "Could not retrieve dose history." });
  }
}

export async function markDoseTaken(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { data: existingDose, error: lookupError } = await req.supabase
      .from("dose_logs")
      .select("id, status")
      .eq("id", req.params.id)
      .single();

    if (lookupError || !existingDose) {
      res.status(404).json({ success: false, message: "Dose record not found." });
      return;
    }

    if (existingDose.status === "taken") {
      res.status(409).json({ success: false, message: "This dose has already been confirmed." });
      return;
    }

    const { data, error } = await req.supabase
      .from("dose_logs")
      .update({
        status: "taken",
        taken_at: new Date().toISOString(),
        confirmed_by: req.user.id,
      })
      .eq("id", req.params.id)
      .in("status", ["pending", "late"])
      .select()
      .single();

    if (error || !data) {
      res.status(409).json({
        success: false,
        message: "Dose could not be confirmed. It may already have been updated.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Dose confirmed successfully.",
      dose: data,
    });
  } catch (error) {
    console.error("Mark dose taken error:", error);
    res.status(500).json({ success: false, message: "Could not confirm dose." });
  }
}
