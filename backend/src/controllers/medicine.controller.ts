import type { Request, Response } from "express";

export async function createMedicine(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user || !req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const {
      patient_id,
      name,
      dosage,
      frequency,
      time,
      instructions,
      start_date,
      end_date,
    } = req.body;

    if (!patient_id || !name || !dosage || !frequency || !time) {
      res.status(400).json({
        success: false,
        message: "Patient, medicine name, dosage, frequency and time are required.",
      });
      return;
    }

    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({ success: false, message: "Invalid medicine name." });
      return;
    }

    const { data: patient, error: patientError } = await req.supabase
      .from("patients")
      .select("id")
      .eq("id", patient_id)
      .single();

    if (patientError || !patient) {
      res.status(404).json({ success: false, message: "Patient not found or access denied." });
      return;
    }

    const { data, error } = await req.supabase
      .from("medicines")
      .insert({
        patient_id,
        name: name.trim(),
        dosage: String(dosage).trim(),
        frequency: String(frequency).trim(),
        time: String(time).trim(),
        instructions: instructions ? String(instructions).trim() : null,
        start_date: start_date || null,
        end_date: end_date || null,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Medicine added successfully.",
      medicine: data,
    });
  } catch (error) {
    console.error("Create medicine error:", error);
    res.status(500).json({ success: false, message: "Could not add medicine." });
  }
}

export async function getMedicines(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const patientId = req.query.patient_id;

    if (!patientId || typeof patientId !== "string") {
      res.status(400).json({ success: false, message: "patient_id query parameter is required." });
      return;
    }

    const { data, error } = await req.supabase
      .from("medicines")
      .select("*")
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false });

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(200).json({
      success: true,
      count: data.length,
      medicines: data,
    });
  } catch (error) {
    console.error("Get medicines error:", error);
    res.status(500).json({ success: false, message: "Could not retrieve medicines." });
  }
}

export async function getMedicineById(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { data, error } = await req.supabase
      .from("medicines")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error || !data) {
      res.status(404).json({ success: false, message: "Medicine not found." });
      return;
    }

    res.status(200).json({ success: true, medicine: data });
  } catch (error) {
    console.error("Get medicine error:", error);
    res.status(500).json({ success: false, message: "Could not retrieve medicine." });
  }
}

export async function updateMedicine(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const allowedFields = [
      "name",
      "dosage",
      "frequency",
      "time",
      "instructions",
      "start_date",
      "end_date",
    ] as const;

    const updates: Record<string, string | null> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const value = req.body[field];

        if (field === "name" && (typeof value !== "string" || !value.trim())) {
          res.status(400).json({ success: false, message: "Invalid medicine name." });
          return;
        }

        updates[field] =
          value === null || value === "" ? null : String(value).trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ success: false, message: "No valid fields provided." });
      return;
    }

    const { data, error } = await req.supabase
      .from("medicines")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !data) {
      res.status(404).json({
        success: false,
        message: "Medicine not found or update not permitted.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully.",
      medicine: data,
    });
  } catch (error) {
    console.error("Update medicine error:", error);
    res.status(500).json({ success: false, message: "Could not update medicine." });
  }
}

export async function deleteMedicine(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { error } = await req.supabase
      .from("medicines")
      .delete()
      .eq("id", req.params.id);

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Medicine deleted successfully.",
    });
  } catch (error) {
    console.error("Delete medicine error:", error);
    res.status(500).json({ success: false, message: "Could not delete medicine." });
  }
}
