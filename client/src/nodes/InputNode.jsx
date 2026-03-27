import { Handle, Position } from "@xyflow/react";

function InputNode({ data }) {
  const isDisabled = Boolean(data.disabled);

  const stopWheelPropagation = (event) => {
    event.stopPropagation();
  };

  return (
    <div className="node-card input-node">
      <div className="node-header">
        <p className="node-kicker">Source</p>
        <h3 className="node-title">Prompt Input</h3>
      </div>

      <textarea
        className="nowheel nodrag nopan"
        value={data.prompt}
        onChange={(event) => data.onPromptChange(event.target.value)}
        onWheelCapture={stopWheelPropagation}
        placeholder="Ask anything. Example: Explain recursion with a simple JavaScript example."
        rows={7}
        spellCheck={false}
        disabled={isDisabled}
      />

      <p className="node-meta">
        {isDisabled ? "Input locked while agent is working..." : `${data.prompt.length} characters`}
      </p>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

export default InputNode;
