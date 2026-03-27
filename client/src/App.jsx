import { useCallback, useMemo, useState } from "react";
import axios from "axios";
import {
  Background,
  Controls,
  MiniMap,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import InputNode from "./nodes/InputNode";
import ResultNode from "./nodes/ResultNode";

const NODE_IDS = {
  input: "input",
  result: "result"
};

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const initialNodes = [
  {
    id: NODE_IDS.input,
    type: "inputNode",
    position: { x: 80, y: 160 },
    data: {
      prompt: "",
      onPromptChange: () => {},
      disabled: false
    }
  },
  {
    id: NODE_IDS.result,
    type: "resultNode",
    position: { x: 560, y: 160 },
    data: {
      response: "Your generated answer will appear here.",
      isProcessing: false
    }
  }
];

const initialEdges = [
  {
    id: "input-to-result",
    source: NODE_IDS.input,
    target: NODE_IDS.result,
    type: "smoothstep",
    animated: true,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 18,
      height: 18,
      color: "#0f5f83"
    },
    style: {
      stroke: "#0f5f83",
      strokeWidth: 2.2
    }
  }
];

const nodeTypes = {
  inputNode: InputNode,
  resultNode: ResultNode
};

function getErrorMessage(payload, fallbackMessage) {
  if (payload && typeof payload.error === "string" && payload.error.trim()) {
    return payload.error;
  }

  return fallbackMessage;
}

function safeJsonParse(value) {
  if (typeof value !== "string") return null;

  try {
    return JSON.parse(value);
  } catch (_error) {
    return null;
  }
}

function normalizeApiPayload(data) {
  if (data && typeof data === "object") return data;
  const parsed = safeJsonParse(data);
  return parsed && typeof parsed === "object" ? parsed : null;
}

function getAxiosErrorMessage(error, fallbackMessage) {
  try {
    const responseData = error?.response?.data;
    const payload = normalizeApiPayload(responseData);
    return getErrorMessage(payload, fallbackMessage);
  } catch (_ignore) {
    return fallbackMessage;
  }
}

function parseSseText(rawText) {
  if (typeof rawText !== "string") return "";
  const events = rawText.split(/\n\n+/);
  const chunks = [];

  for (const evt of events) {
    const lines = evt.split("\n");
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trimStart();
      if (!data || data === "[DONE]") continue;
      chunks.push(data);
    }
  }

  return chunks.join("");
}

function FlowCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, _setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({
    tone: "neutral",
    text: "Ready. Enter prompt and click Run Flow."
  });

  const prompt =
    nodes.find((node) => node.id === NODE_IDS.input)?.data?.prompt || "";
  const response =
    nodes.find((node) => node.id === NODE_IDS.result)?.data?.response || "";

  const updateNodeData = useCallback(
    (nodeId, dataPatch) => {
      setNodes((prevNodes) =>
        prevNodes.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...dataPatch
                }
              }
            : node
        )
      );
    },
    [setNodes]
  );

  const onPromptChange = useCallback(
    (value) => {
      updateNodeData(NODE_IDS.input, { prompt: value });
    },
    [updateNodeData]
  );

  const setResultText = useCallback(
    (text) => {
      updateNodeData(NODE_IDS.result, { response: text });
    },
    [updateNodeData]
  );

  const hydratedNodes = useMemo(
    () =>
      nodes.map((node) => {
        if (node.id === NODE_IDS.input) {
          return {
            ...node,
            data: {
              ...node.data,
              onPromptChange,
              disabled: loading
            }
          };
        }

        if (node.id === NODE_IDS.result) {
          return {
            ...node,
            data: {
              ...node.data,
              isProcessing: loading
            }
          };
        }

        return node;
      }),
    [loading, nodes, onPromptChange]
  );

  const runFlow = async () => {
    if (!prompt.trim()) {
      setStatus({
        tone: "warning",
        text: "Please enter a prompt in the input node first."
      });
      return;
    }

    setLoading(true);
    setStatus({ tone: "working", text: "Agent is working... generating answer." });

    try {
      let streamMode = "unknown"; // unknown | json | sse | text
      let lastPreview = "";

      const responseFromApi = await axios.post(
        `${API_BASE}/api/ask-ai`,
        { prompt },
        {
          params: { stream: 1 },
          headers: { "Content-Type": "application/json", Accept: "text/plain" },
          responseType: "text",
          onDownloadProgress: (progressEvent) => {
            const rawText = progressEvent?.event?.target?.responseText;
            if (typeof rawText !== "string" || !rawText) return;

            if (streamMode === "unknown") {
              const trimmed = rawText.replace(/^\uFEFF/, "").trimStart();
              if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
                streamMode = "json";
              } else if (trimmed.startsWith("data:")) {
                streamMode = "sse";
              } else {
                streamMode = "text";
              }
            }

            if (streamMode === "json") return;

            const nextPreview =
              streamMode === "sse" ? parseSseText(rawText) : rawText;

            if (nextPreview && nextPreview !== lastPreview) {
              lastPreview = nextPreview;
              setResultText(nextPreview);
            }
          }
        }
      );

      const payload = normalizeApiPayload(responseFromApi.data);

      if (!payload) {
        if (streamMode === "sse") {
          const sseText = parseSseText(responseFromApi.data);
          if (sseText.trim()) {
            setResultText(sseText);
            setStatus({ tone: "success", text: "Flow completed successfully." });
            return;
          }
        }

        const rawText =
          typeof responseFromApi.data === "string" ? responseFromApi.data : "";
        if (rawText.trim()) {
          setResultText(rawText);
          setStatus({ tone: "success", text: "Flow completed successfully." });
          return;
        }

        throw new Error("AI returned an empty response.");
      }

      const aiText = typeof payload?.response === "string" ? payload.response : "";

      if (!aiText.trim()) {
        throw new Error("AI returned an empty response.");
      }

      setResultText(aiText);
      setStatus({ tone: "success", text: "Flow completed successfully." });
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? getAxiosErrorMessage(error, "Failed to run flow.")
        : error instanceof Error
          ? error.message
          : "Unexpected error.";
      setResultText("Could not generate response. Check backend/OpenRouter config.");
      setStatus({ tone: "error", text: message });
    } finally {
      setLoading(false);
    }
  };

  const saveFlow = async () => {
    if (!prompt.trim() || !response.trim()) {
      setStatus({
        tone: "warning",
        text: "Run the flow first. Prompt and response are both required for saving."
      });
      return;
    }

    setSaving(true);
    setStatus({ tone: "working", text: "Saving prompt and response to MongoDB..." });

    try {
      const saveResponse = await axios.post(
        `${API_BASE}/api/save`,
        { prompt, response },
        {
          headers: { "Content-Type": "application/json" },
          responseType: "json"
        }
      );

      const payload = saveResponse?.data || {};
      setStatus({ tone: "success", text: `Saved successfully. ID: ${payload.id}` });
    } catch (error) {
      const message = getAxiosErrorMessage(error, "Failed to save result.");
      setStatus({ tone: "error", text: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="title-wrap">
          <h1>FlowLab AI</h1>
          <p>MERN + React Flow + OpenRouter</p>
        </div>

        <div className="actions">
          <button className="btn btn-primary" onClick={runFlow} disabled={loading}>
            {loading ? "Running..." : "Run Flow"}
          </button>
          <button
            className="btn btn-secondary"
            onClick={saveFlow}
            disabled={saving || loading}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </header>

      <section className="status-row" data-tone={status.tone}>
        <span className="status-label">Status</span>
        <span className="status-text">{status.text}</span>
      </section>

      <main className="flow-stage">
        <ReactFlow
          nodes={hydratedNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          minZoom={0.35}
          maxZoom={1.8}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          proOptions={{ hideAttribution: true }}
        >
          <MiniMap
            pannable
            zoomable
            className="flow-minimap"
            maskColor="rgba(14, 23, 34, 0.14)"
          />
          <Controls showInteractive={false} position="bottom-left" />
          <Background color="#c3d5dd" gap={18} size={1} />
        </ReactFlow>
      </main>
    </div>
  );
}

function App() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  );
}

export default App;
