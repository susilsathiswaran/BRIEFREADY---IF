import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "BriefReady backend is running" });
});

app.post("/api/generate", async (req, res) => {
  try {
    const { request } = req.body;

    if (!request || !request.trim()) {
      return res.status(400).json({ error: "Please enter a project request." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `
You are BriefReady, an expert project brief assistant.

Convert the following client request into a structured project brief.

Keep the original meaning. Do not invent confirmed requirements.
Separate confirmed requirements from unclear requirements.
Return ONLY valid JSON with these exact fields:
{
  "projectTitle": "string",
  "summary": "string",
  "confirmed": ["string"],
  "unclear": ["string"],
  "missingDecisions": ["string"],
  "deliverables": ["string"],
  "questions": ["string"],
  "assumptions": ["string"]
}

Client request:
${request}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Gemini request failed."
      });
    }

    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!resultText) {
      return res.status(500).json({ error: "Gemini returned an empty response." });
    }

    res.json(JSON.parse(resultText));
  } catch (error) {
    console.error("BriefReady error:", error);
    res.status(500).json({ error: "Could not generate the brief. Please try again." });
  }
});

app.use(express.static(path.join(__dirname, "dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`BriefReady running on port ${PORT}`);
});
