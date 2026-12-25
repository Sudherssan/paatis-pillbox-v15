import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import patientRoutes from "./routes/patient.routes";
import medicineRoutes from "./routes/medicine.routes";
import doseRoutes from "./routes/dose.routes";
import ocrRoutes from "./routes/ocr.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import voiceRoutes from "./routes/voice.routes";

const app = express();

// Support one or more explicitly configured frontend origins. This is useful
// when the frontend has both a local URL and a deployed preview URL.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server and local health checks with no Origin header.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS."));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "14mb" }));
app.use(express.urlencoded({ extended: true, limit: "14mb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "paatis-pillbox-api",
    message: "Paati's Pillbox backend is running.",
    timestamp: new Date().toISOString(),
    integrations: {
      supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      elevenLabsConfigured: Boolean(process.env.ELEVENLABS_API_KEY && (process.env.ELEVENLABS_TAMIL_VOICE_ID || process.env.ELEVENLABS_VOICE_ID) && (process.env.ELEVENLABS_ENGLISH_VOICE_ID || process.env.ELEVENLABS_VOICE_ID)),
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/doses", doseRoutes);
app.use("/api/ocr", ocrRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/voice", voiceRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Normalize malformed JSON and oversized-body errors instead of returning
// Express' default HTML error page to the frontend.
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = typeof error === "object" && error !== null && "status" in error
    ? Number((error as { status?: unknown }).status)
    : 500;
  if (status === 400 || status === 413) {
    res.status(status).json({
      success: false,
      message: status === 413 ? "Request is too large. Please use an image under 10 MB." : "Request body is invalid JSON.",
    });
    return;
  }
  console.error("Unhandled API error:", error);
  res.status(500).json({ success: false, message: "An unexpected server error occurred." });
});

export default app;
