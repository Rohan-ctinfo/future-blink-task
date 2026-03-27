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

function shouldStreamResponse(req) {
  const streamParam = req.query?.stream;
  if (streamParam === "1" || streamParam === "true") return true;
  if (req.get("x-stream") === "1") return true;

  const acceptHeader = req.get("accept") || "";
  return acceptHeader.includes("text/event-stream");
}

function shouldUseSse(req) {
  const acceptHeader = req.get("accept") || "";
  return acceptHeader.includes("text/event-stream");
}

function safeJsonParse(value) {
  if (typeof value !== "string") return null;

  try {
    return JSON.parse(value);
  } catch (_error) {
    return null;
  }
}

async function readResponseText(response) {
  try {
    return await response.text();
  } catch (_error) {
    return "";
  }
}

async function readResponseJson(response) {
  try {
    return await response.json();
  } catch (_error) {
    const text = await readResponseText(response);
    return safeJsonParse(text);
  }
}

function getOpenRouterErrorMessage(payload) {
  if (payload && typeof payload?.error?.message === "string" && payload.error.message.trim()) {
    return payload.error.message.trim();
  }

  return null;
}

function isNoEndpointsFound(message) {
  return (
    typeof message === "string" &&
    message.toLowerCase().includes("no endpoints found")
  );
}

function writeSseChunk(res, chunk) {
  const lines = String(chunk ?? "").split("\n");
  for (const line of lines) {
    res.write(`data: ${line}\n`);
  }
  res.write("\n");
}

async function streamOpenRouterToClient(openrouterRes, res, { asSse }) {
  if (!openrouterRes.body) {
    throw new Error("OpenRouter did not return a stream.");
  }

  const decoder = new TextDecoder();
  const reader = openrouterRes.body.getReader();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    buffer = buffer.replace(/\r\n/g, "\n");

    while (true) {
      const boundaryIndex = buffer.indexOf("\n\n");
      if (boundaryIndex === -1) break;

      const eventText = buffer.slice(0, boundaryIndex);
      buffer = buffer.slice(boundaryIndex + 2);

      const lines = eventText.split("\n");
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;

        const dataText = line.slice(5).trim();
        if (!dataText) continue;
        if (dataText === "[DONE]") {
          await reader.cancel();
          return fullText;
        }

        const payload = safeJsonParse(dataText);
        const delta =
          payload?.choices?.[0]?.delta?.content ??
          payload?.choices?.[0]?.message?.content ??
          "";

        if (!delta) continue;

        fullText += delta;
        if (asSse) {
          writeSseChunk(res, delta);
        } else {
          res.write(delta);
        }
      }
    }
  }

  buffer += decoder.decode();
  return fullText;
}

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
    const wantsStream = shouldStreamResponse(req);
    const wantsSse = wantsStream && shouldUseSse(req);

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ error: "OPENROUTER_API_KEY is missing." });
    }

    const preferredModel = process.env.OPENROUTER_MODEL || "openrouter/free";
    const fallbackModel = "openrouter/free";
    const abortController = new AbortController();

    req.on("aborted", () => {
      abortController.abort();
    });

    res.on("close", () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    const buildOpenRouterRequest = (model, { stream }) => ({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": process.env.APP_URL || "http://localhost:5173",
        "X-Title": "MERN React Flow Demo"
      },
      body: JSON.stringify({
        model,
        stream: Boolean(stream),
        messages: [{ role: "user", content: prompt }]
      }),
      signal: abortController.signal
    });

    const callOpenRouterJson = async (model) => {
      const openrouterRes = await fetch(OPENROUTER_URL, {
        ...buildOpenRouterRequest(model, { stream: false })
      });

      const data = await readResponseJson(openrouterRes);
      return { openrouterRes, data };
    };

    const callOpenRouterStream = async (model) => {
      const openrouterRes = await fetch(OPENROUTER_URL, {
        ...buildOpenRouterRequest(model, { stream: true })
      });

      if (!openrouterRes.ok) {
        const payload = await readResponseJson(openrouterRes);
        return { openrouterRes, payload };
      }

      return { openrouterRes, payload: null };
    };

    if (!wantsStream) {
      let { openrouterRes, data } = await callOpenRouterJson(preferredModel);

      const noEndpoints = !openrouterRes.ok && isNoEndpointsFound(getOpenRouterErrorMessage(data));

      if (noEndpoints && preferredModel !== fallbackModel) {
        ({ openrouterRes, data } = await callOpenRouterJson(fallbackModel));
      }

      if (!openrouterRes.ok) {
        const errorMessage = getOpenRouterErrorMessage(data) || "OpenRouter request failed.";
        return res.status(openrouterRes.status).json({ error: errorMessage });
      }

      const responseText = data?.choices?.[0]?.message?.content?.trim();

      if (!responseText) {
        return res.status(502).json({ error: "No response returned by AI model." });
      }

      return res.json({ response: responseText });
    }

    let { openrouterRes, payload } = await callOpenRouterStream(preferredModel);
    const noEndpoints = !openrouterRes.ok && isNoEndpointsFound(getOpenRouterErrorMessage(payload));

    if (noEndpoints && preferredModel !== fallbackModel) {
      ({ openrouterRes, payload } = await callOpenRouterStream(fallbackModel));
    }

    if (!openrouterRes.ok) {
      const errorMessage = getOpenRouterErrorMessage(payload) || "OpenRouter request failed.";
      return res.status(openrouterRes.status).json({ error: errorMessage });
    }

    if (wantsSse) {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders?.();
    } else {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders?.();
    }

    const openrouterContentType = openrouterRes.headers?.get?.("content-type") || "";
    if (openrouterContentType.includes("application/json")) {
      const data = await readResponseJson(openrouterRes);
      const responseText = data?.choices?.[0]?.message?.content?.trim();

      if (!responseText) {
        if (!res.headersSent) {
          return res.status(502).json({ error: "No response returned by AI model." });
        }
        res.end();
        return;
      }

      if (wantsSse) {
        writeSseChunk(res, responseText);
        res.write("data: [DONE]\n\n");
      } else {
        res.write(responseText);
      }

      res.end();
      return;
    }

    const fullText = await streamOpenRouterToClient(openrouterRes, res, { asSse: wantsSse });

    if (wantsSse) {
      res.write("data: [DONE]\n\n");
    }

    if (!fullText.trim()) {
      if (!res.headersSent) {
        return res.status(502).json({ error: "No response returned by AI model." });
      }
    }

    res.end();
  } catch (error) {
    const message = error?.message || "Failed to ask AI.";

    if (res.headersSent) {
      try {
        res.end();
      } catch (_ignore) {
        // ignore
      }
      return;
    }

    res.status(500).json({ error: message });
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
