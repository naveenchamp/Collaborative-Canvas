import { FaEraser, FaBrush, FaUndo, FaRedo } from "react-icons/fa";
import "./toolbar.css";

function Toolbar({ color, size, tool, onColor, onSize, onTool, onUndo, onRedo }) {
  return (
    <div className="toolbar">
      <div className="color-picker">
        <input
          type="color"
          value={color}
          onChange={(e) => onColor(e.target.value)}
        />
        <span className="tooltip">Color</span>
      </div>
      <div className="brushSize">
        <select value={size} onChange={(e) => onSize(+e.target.value)}>
          {[4, 8, 12, 16, 20].map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
        <span className="tooltip">Stroke</span>
      </div>
      <div className="brushSize">
        <button
          className={tool === "brush" ? "active" : ""}
          onClick={() => onTool("brush")}
        >
          <FaBrush className="footsvg" />
        </button>
        <span className="tooltip">Brush</span>
      </div>
      <div className="brushSize">
        <button
          className={tool === "eraser" ? "active" : ""}
          onClick={() => onTool("eraser")}
        >
          <FaEraser className="footsvg" />
        </button>
        <span className="tooltip">Eraser</span>
      </div>
      <div className="brushSize">
  <button onClick={onUndo}>
    <FaUndo className="footsvg" />
  </button>
  <span className="tooltip">Undo</span>
</div>

<div className="brushSize">
  <button onClick={onRedo}>
    <FaRedo className="footsvg" />
  </button>
  <span className="tooltip">Redo</span>
</div>

    </div>
  );
}

export default Toolbar;
