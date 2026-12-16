// AI proxy: le chiavi AI (AI_BASE_URL/AI_API_KEY/AI_MODEL oppure GEMINI_API_KEY) vivono solo
// nel backend. Il frontend chiama POST /api/v1/ai/generate e non vede mai alcuna chiave.
const express = require("express");
const { authenticate, rateLimit } = require("../middleware/auth.js");
const logger = require("../helpers/logger.js").default;
const router = express.Router();

const generate = async (contents, systemInstruction) => {
  const baseUrl = process.env.AI_BASE_URL;
  if (baseUrl) {
    // Gateway OpenAI-compatible (chat/completions)
    const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY || ""}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
          { role: "user", content: contents }
        ]
      })
    });
    if (!res.ok) throw new Error(`AI gateway returned ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? "";
  }
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: contents }] }],
        ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {})
      })
    });
    if (!res.ok) throw new Error(`Gemini returned ${res.status}`);
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ?? "";
  }
  throw new Error("AI not configured on the server (set AI_BASE_URL/AI_API_KEY or GEMINI_API_KEY)");
};

router.post("/generate", authenticate, rateLimit(30, 60000), async (req, res, next) => {
  try {
    const { contents, systemInstruction } = req.body || {};
    if (typeof contents !== "string" || !contents.trim()) {
      return res.status(400).json({ message: "contents (string) is required" });
    }
    if (contents.length > 20000) {
      return res.status(400).json({ message: "contents too long (max 20000 chars)" });
    }
    const text = await generate(contents, typeof systemInstruction === "string" ? systemInstruction.slice(0, 4000) : undefined);
    res.json({ text });
  } catch (error) {
    logger.error("AI generate failed:", error);
    next(error);
  }
});

module.exports = router;
