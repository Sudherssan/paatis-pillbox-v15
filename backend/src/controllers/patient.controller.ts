import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";

export async function createPatient(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user || !req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { name, age } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({ success: false, message: "Patient name is required." });
      return;
    }

    if (age !== undefined && (!Number.isInteger(age) || age < 0 || age > 130)) {
      res.status(400).json({ success: false, message: "Please provide a valid age." });
      return;
    }

    const { data, error } = await req.supabase
      .from("patients")
      .insert({
        name: name.trim(),
        age: age ?? null,
        owner_id: req.user.id,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(201).json({ success: true, message: "Patient created successfully.", patient: data });
  } catch (error) {
    console.error("Create patient error:", error);
    res.status(500).json({ success: false, message: "Could not create patient." });
  }
}

export async function getPatients(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { data, error } = await req.supabase
      .from("patients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(200).json({ success: true, count: data.length, patients: data });
  } catch (error) {
    console.error("Get patients error:", error);
    res.status(500).json({ success: false, message: "Could not retrieve patients." });
  }
}

export async function getPatientById(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { data, error } = await req.supabase
      .from("patients")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error || !data) {
      res.status(404).json({ success: false, message: "Patient not found." });
      return;
    }

    res.status(200).json({ success: true, patient: data });
  } catch (error) {
    console.error("Get patient error:", error);
    res.status(500).json({ success: false, message: "Could not retrieve patient." });
  }
}

export async function updatePatient(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { name, age } = req.body;
    const updates: { name?: string; age?: number | null } = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({ success: false, message: "Please provide a valid name." });
        return;
      }
      updates.name = name.trim();
    }

    if (age !== undefined) {
      if (age !== null && (!Number.isInteger(age) || age < 0 || age > 130)) {
        res.status(400).json({ success: false, message: "Please provide a valid age." });
        return;
      }
      updates.age = age;
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ success: false, message: "No valid fields provided." });
      return;
    }

    const { data, error } = await req.supabase
      .from("patients")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error || !data) {
      res.status(404).json({ success: false, message: "Patient not found or update not permitted." });
      return;
    }

    res.status(200).json({ success: true, message: "Patient updated successfully.", patient: data });
  } catch (error) {
    console.error("Update patient error:", error);
    res.status(500).json({ success: false, message: "Could not update patient." });
  }
}

export async function deletePatient(req: Request, res: Response): Promise<void> {
  try {
    if (!req.supabase || !req.user) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }

    const { error } = await req.supabase
      .from("patients")
      .delete()
      .eq("id", req.params.id);

    if (error) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    res.status(200).json({ success: true, message: "Patient deleted successfully." });
  } catch (error) {
    console.error("Delete patient error:", error);
    res.status(500).json({ success: false, message: "Could not delete patient." });
  }
}


/** Create a short-lived, single-use invitation for a patient account. */
export async function createPatientInvite(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user || !req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const patientId = req.params.id;
    const { data: patient, error: patientError } = await req.supabase
      .from("patients").select("id, name").eq("id", patientId).single();
    if (patientError || !patient) {
      res.status(404).json({ success: false, message: "Patient not found or access denied." });
      return;
    }
    const inviteCode = randomBytes(24).toString("base64url");
    const tokenHash = createHash("sha256").update(inviteCode).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const { error } = await req.supabase.rpc("create_patient_invite", {
      p_patient_id: patientId,
      p_token_hash: tokenHash,
      p_expires_at: expiresAt,
    });
    if (error) {
      console.error("Create patient invite RPC error:", error);
      res.status(400).json({ success: false, message: "Could not create invitation. Apply the latest Supabase schema first." });
      return;
    }
    res.status(201).json({
      success: true,
      message: "Invite created. Share this code privately; it expires in 24 hours and can be used once.",
      invite: { code: inviteCode, patient_id: patientId, patient_name: patient.name, expires_at: expiresAt },
    });
  } catch (error) {
    console.error("Create patient invite error:", error);
    res.status(500).json({ success: false, message: "Could not create patient invitation." });
  }
}

/** Link the signed-in patient account using a one-time caregiver invitation. */
export async function acceptPatientInvite(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user || !req.supabase) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const code = req.body?.code;
    if (typeof code !== "string" || code.length < 20 || code.length > 128) {
      res.status(400).json({ success: false, message: "Enter a valid invitation code." });
      return;
    }
    const tokenHash = createHash("sha256").update(code.trim()).digest("hex");
    const { data, error } = await req.supabase.rpc("accept_patient_invite", { p_token_hash: tokenHash });
    if (error || !data) {
      res.status(400).json({ success: false, message: "Invitation is invalid, expired, already used, or your account is not a patient account." });
      return;
    }
    res.status(200).json({ success: true, message: "Your account is now linked to your caregiver.", patient: data });
  } catch (error) {
    console.error("Accept patient invite error:", error);
    res.status(500).json({ success: false, message: "Could not accept invitation." });
  }
}
