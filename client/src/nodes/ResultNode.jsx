import { Handle, Position } from "@xyflow/react";

function ResultNode({ data }) {
  const response = data.response || "No output yet.";
  const isProcessing = Boolean(data.isProcessing);

  const stopWheelPropagation = (event) => {
    event.stopPropagation();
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
      >
        {response}
      </div>

      <p className="node-meta">Scrollable output area</p>
      <Handle type="target" position={Position.Left} />
    </div>
  );
}

export default ResultNode;
