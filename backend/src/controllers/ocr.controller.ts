import type { Request, Response } from "express";
import { getGeminiModel } from "../config/gemini";

// In-memory per-user guardrail for costly OCR calls. For multi-instance production
// deployments, move this counter to Redis or another shared rate-limit store.
const scanWindows = new Map<string, { startedAt: number; count: number }>();
const SCAN_WINDOW_MS = 10 * 60 * 1000;
const MAX_SCANS_PER_WINDOW = 8;

function matchesImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === "image/jpeg") return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimeType === "image/png") return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === "image/webp") return buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  return false;
}

export async function scanPrescription(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { image, mimeType } = req.body;

    if (!image || !mimeType) {
      res.status(400).json({
        success: false,
        message: "Prescription image and MIME type are required.",
      });
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(mimeType)) {
      res.status(400).json({
        success: false,
        message: "Only JPEG, PNG, and WebP images are supported.",
      });
      return;
    }

    if (typeof image !== "string") {
      res.status(400).json({ success: false, message: "Image must be supplied as a base64 string." });
      return;
    }

    // Apply the per-account limit before decoding potentially large base64 data.
    const userKey = req.user?.id;
    if (!userKey) {
      res.status(401).json({ success: false, message: "Authentication required." });
      return;
    }
    const now = Date.now();
    // Prune expired buckets periodically to prevent unbounded memory growth.
    if (scanWindows.size > 1000) {
      for (const [key, value] of scanWindows) {
        if (now - value.startedAt >= SCAN_WINDOW_MS) scanWindows.delete(key);
      }
    }
    const previousWindow = scanWindows.get(userKey);
    const activeWindow = !previousWindow || now - previousWindow.startedAt >= SCAN_WINDOW_MS
      ? { startedAt: now, count: 0 }
      : previousWindow;
    if (activeWindow.count >= MAX_SCANS_PER_WINDOW) {
      res.status(429).json({ success: false, message: "OCR limit reached. Please wait a few minutes before scanning again." });
      return;
    }
    activeWindow.count += 1;
    scanWindows.set(userKey, activeWindow);

    const dataUrlMatch = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
    if (dataUrlMatch && dataUrlMatch[1] !== mimeType) {
      res.status(400).json({ success: false, message: "Image MIME type does not match the uploaded data." });
      return;
    }

    const base64Data = dataUrlMatch ? dataUrlMatch[2] : image;
    if (!base64Data || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64Data)) {
      res.status(400).json({ success: false, message: "Image data is not valid base64." });
      return;
    }

    // Check encoded size before allocating the decoded buffer.
    if (base64Data.length > Math.ceil((10 * 1024 * 1024 * 4) / 3) + 8) {
      res.status(400).json({ success: false, message: "Image exceeds the 10 MB limit." });
      return;
    }

    const imageBuffer = Buffer.from(base64Data, "base64");

    if (!imageBuffer.length || imageBuffer.length > 10 * 1024 * 1024) {
      res.status(400).json({
        success: false,
        message: "Image is empty or exceeds the 10 MB limit.",
      });
      return;
    }

    if (!matchesImageSignature(imageBuffer, mimeType)) {
      res.status(400).json({ success: false, message: "The uploaded file content does not match its image type." });
      return;
    }


    const model = getGeminiModel();

    const prompt = `
You are a prescription-reading assistant for an elderly medication management application.

Analyze the supplied prescription image and extract only information that is visibly supported by the image.

Return valid JSON in exactly this structure:

{
  "patientName": null,
  "doctorName": null,
  "medicines": [
    {
      "name": "",
      "dosage": "",
      "frequency": "",
      "time": "",
      "instructions": "",
      "duration": "",
      "confidence": "high"
    }
  ],
  "additionalNotes": [],
  "warnings": []
}

Rules:
- Never invent missing medicine names, dosages, frequencies, or instructions.
- Use null or an empty string when information is unreadable.
- Preserve the prescription's original medicine names and original script.
- The prescription may contain English, Tamil, or a mixture of both. Read Tamil text as Tamil; do not silently translate medicine names or alter their spelling.
- Do not calculate or recommend doses.
- If handwriting is unclear, mention it in warnings.
- Use confidence values: high, medium, or low.
- Do not treat this extraction as medical advice.
- Return JSON only.
`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imageBuffer.toString("base64"),
          mimeType,
        },
      },
    ]);

    const responseText = result.response.text().trim();

    let extractedData: unknown;

    try {
      // Models occasionally wrap otherwise valid JSON in a Markdown fence.
      const jsonText = responseText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
      extractedData = JSON.parse(jsonText);
      if (!extractedData || typeof extractedData !== "object" || !Array.isArray((extractedData as { medicines?: unknown }).medicines)) {
        throw new Error("Unexpected OCR response shape.");
      }
    } catch {
      res.status(502).json({
        success: false,
        message: "Could not interpret the prescription response.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Prescription scanned successfully. Review the extracted details.",
      data: extractedData,
      requiresReview: true,
    });
  } catch (error) {
    console.error("Prescription OCR error:", error);

    res.status(500).json({
      success: false,
      message: "Prescription scanning failed.",
    });
  }
}
