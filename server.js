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
      return res.status(400).json({
        error: "Please enter a project request."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }

    const prompt = `
You are BriefReady, an expert project brief assistant.

Convert the following client request into a structured project brief.

Rules:
- Preserve the client's original meaning.
- Never invent confirmed requirements.
- Separate confirmed and unclear requirements.
- Identify missing decisions.
- Create useful deliverables and client questions.
- Return ONLY valid JSON.

Use exactly these fields:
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
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Api-Revision": "2026-05-20"
        },
        body: JSON.stringify({
          model: "gemini-3.5-flash-lite",
          input: prompt,
          store: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return res.status(response.status).json({
        error: data.error?.message || "Gemini API request failed."
      });
    }

    const outputText =
      data.output_text ||
      (data.steps || [])
        .filter(step => step.type === "model_output")
        .flatMap(step => step.content || [])
        .filter(item => item.type === "text")
        .map(item => item.text)
        .join("\n");

    if (!outputText) {
      return res.status(500).json({
        error: "Gemini returned an empty response."
      });
    }

    const cleaned = outputText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const result = JSON.parse(cleaned);

    res.json({
      projectTitle: result.projectTitle || "",
      summary: result.summary || "",
      confirmed: result.confirmed || [],
      unclear: result.unclear || [],
      missingDecisions: result.missingDecisions || [],
      deliverables: result.deliverables || [],
      questions: result.questions || [],
      assumptions: result.assumptions || []
    });

  } catch (error) {
    console.error("BriefReady error:", error);

    res.status(500).json({
      error: error.message || "Could not generate the brief."
    });
  }
});

app.use(express.static(path.join(__dirname, "dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, () => {
  console.log(`BriefReady running on port ${PORT}`);
});
