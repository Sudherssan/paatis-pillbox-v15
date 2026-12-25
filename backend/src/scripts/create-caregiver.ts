import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

async function createCaregiver() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = (process.env.CAREGIVER_EMAIL || "meena.demo@example.com").trim().toLowerCase();
  const fullName = (process.env.CAREGIVER_NAME || "Meena Demo").trim();
  const password = process.env.CAREGIVER_PASSWORD;

  if (!supabaseUrl || !serviceKey || !password) {
    throw new Error("Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and CAREGIVER_PASSWORD in backend/.env.");
  }
  if (password.length < 8) throw new Error("CAREGIVER_PASSWORD must contain at least 8 characters.");

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "caregiver" },
  });
  if (error) throw error;

  // The schema trigger normally creates this row; upsert also repairs older projects
  // where the trigger was not installed when the account was provisioned.
  const { error: profileError } = await admin.from("profiles").upsert({
    id: data.user.id,
    full_name: fullName,
    role: "caregiver",
  });
  if (profileError) throw profileError;

  console.log("Caregiver account created successfully.");
  console.log(`Email: ${email}`);
  console.log(`User ID: ${data.user.id}`);
  console.log("Role: caregiver");
  console.log("Keep the password private; it is not printed.");
}

createCaregiver().catch((error: unknown) => {
  console.error("Caregiver creation failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
