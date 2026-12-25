import type { Request, Response } from "express";

export async function getDashboardSummary(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const patientId = req.query.patient_id;
    if (typeof patientId !== "string" || !patientId.trim()) {
      res.status(400).json({ success: false, message: "patient_id query parameter is required." });
      return;
    }
    const { data: patient, error: patientError } = await req.supabase
      .from("patients").select("id, name, age").eq("id", patientId).single();
    if (patientError || !patient) {
      res.status(404).json({ success: false, message: "Patient not found or access denied." });
      return;
    }
    const [{ data: medicines, error: medicineError }, { data: doses, error: doseError }] = await Promise.all([
      req.supabase.from("medicines").select("id, name, dosage, frequency, time, instructions, start_date, end_date").eq("patient_id", patientId).order("created_at", { ascending: false }),
      req.supabase.from("dose_logs").select("id, medicine_id, scheduled_at, status, taken_at, confirmed_by, medicines!inner(patient_id)").eq("medicines.patient_id", patientId).order("scheduled_at", { ascending: false }).limit(200),
    ]);
    if (medicineError || doseError) {
      res.status(400).json({ success: false, message: "Could not load the patient dashboard." });
      return;
    }
    const counts = { total: doses.length, taken: 0, pending: 0, missed: 0, late: 0, skipped: 0 };
    for (const dose of doses) {
      const status = dose.status as keyof Omit<typeof counts, "total">;
      if (status in counts) counts[status] += 1;
    }
    const completed = counts.taken + counts.late;
    res.status(200).json({
      success: true, generated_at: new Date().toISOString(), patient,
      medicines: medicines ?? [], doses: doses ?? [],
      summary: { ...counts, adherence_percentage: counts.total ? Math.round((completed / counts.total) * 100) : 0 },
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ success: false, message: "Could not load dashboard summary." });
  }
}
