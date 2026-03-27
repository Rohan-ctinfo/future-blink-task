import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import FlowRun from "./models/FlowRun.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

app.use(cors());
app.use(express.json());

const connectMongo = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn("MONGODB_URI is not set. Save endpoint will not work.");
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};

connectMongo();

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/ask-ai", async (req, res) => {
  try {
    const prompt = req.body?.prompt?.trim();

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ error: "OPENROUTER_API_KEY is missing." });
    }

    const preferredModel = process.env.OPENROUTER_MODEL || "openrouter/free";
    const fallbackModel = "openrouter/free";

    const callOpenRouter = async (model) => {
      const openrouterRes = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "HTTP-Referer": process.env.APP_URL || "http://localhost:5173",
          "X-Title": "MERN React Flow Demo"
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await openrouterRes.json();
      return { openrouterRes, data };
    };

    let { openrouterRes, data } = await callOpenRouter(preferredModel);

    const noEndpoints =
      !openrouterRes.ok &&
      typeof data?.error?.message === "string" &&
      data.error.message.toLowerCase().includes("no endpoints found");

    if (noEndpoints && preferredModel !== fallbackModel) {
      ({ openrouterRes, data } = await callOpenRouter(fallbackModel));
    }

    if (!openrouterRes.ok) {
      const errorMessage = data?.error?.message || "OpenRouter request failed.";
      return res.status(openrouterRes.status).json({ error: errorMessage });
    }

    const responseText = data?.choices?.[0]?.message?.content?.trim();

    if (!responseText) {
      return res.status(502).json({ error: "No response returned by AI model." });
    }

    res.json({ response: responseText });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to ask AI." });
  }
});

app.post("/api/save", async (req, res) => {
  try {
    const prompt = req.body?.prompt?.trim();
    const response = req.body?.response?.trim();

    if (!prompt || !response) {
      return res.status(400).json({ error: "Prompt and response are required." });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "MongoDB is not connected." });
    }

    const saved = await FlowRun.create({ prompt, response });

    res.status(201).json({
      id: saved._id,
      prompt: saved.prompt,
      response: saved.response,
      createdAt: saved.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to save flow result." });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
