import { Handle, Position } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";

function ResultNode({ data }) {
  const response = data.response || "No output yet.";
  const isProcessing = Boolean(data.isProcessing);
  const outputRef = useRef(null);
  const [stickToBottom, setStickToBottom] = useState(true);

  const stopWheelPropagation = (event) => {
    event.stopPropagation();
  };

  useEffect(() => {
    const el = outputRef.current;
    if (!el || !stickToBottom) return;
    el.scrollTop = el.scrollHeight;
  }, [response, stickToBottom]);

  const onScroll = () => {
    const el = outputRef.current;
    if (!el) return;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 48;
    setStickToBottom(nearBottom);
  };

  return (
    <div className="node-card result-node">
      <div className="node-header node-header-with-state">
        <div>
          <p className="node-kicker">Target</p>
          <h3 className="node-title">AI Response</h3>
        </div>

        {isProcessing && (
          <div className="working-indicator" aria-live="polite">
            <span className="working-dot" />
            Agent is working...
          </div>
        )}
      </div>

      <div
        className="result-text nowheel nodrag nopan"
        role="region"
        aria-label="AI response output"
        onWheelCapture={stopWheelPropagation}
        onScroll={onScroll}
        ref={outputRef}
        data-processing={isProcessing ? "true" : "false"}
      >
        <span>{response}</span>
        {isProcessing ? <span className="typing-caret" aria-hidden="true" /> : null}
      </div>

      <p className="node-meta">Scrollable output area</p>
      <Handle type="target" position={Position.Left} />
    </div>
  );
}

export default ResultNode;
