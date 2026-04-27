import { useRef, useState, useEffect } from "react";
import { Save, Trash2, Download } from "lucide-react";
import "./DiagramEditor.css";

const TOOLS = ["select", "rect", "arrow", "text", "line"];
const COLORS = [
  "#00b8a3",
  "#e06c75",
  "#61afef",
  "#e5c07b",
  "#98c379",
  "#ffffff",
  "#abb2bf",
];

const DiagramEditor = ({ data, onSave }) => {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState("rect");
  const [color, setColor] = useState("#00b8a3");
  const [shapes, setShapes] = useState(data?.shapes || []);
  const [drawing, setDrawing] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [text, setText] = useState("");
  const [showTextInput, setShowTextInput] = useState(false);
  const [textPos, setTextPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    draw();
  }, [shapes]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = "#ffffff10";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    shapes.forEach((s) => {
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color + "30";
      ctx.lineWidth = 2;
      ctx.font = "14px monospace";

      if (s.type === "rect") {
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        ctx.fillRect(s.x, s.y, s.w, s.h);
      } else if (s.type === "line" || s.type === "arrow") {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
        if (s.type === "arrow") {
          // Draw arrowhead
          const angle = Math.atan2(s.y2 - s.y, s.x2 - s.x);
          ctx.beginPath();
          ctx.moveTo(s.x2, s.y2);
          ctx.lineTo(
            s.x2 - 12 * Math.cos(angle - 0.4),
            s.y2 - 12 * Math.sin(angle - 0.4),
          );
          ctx.lineTo(
            s.x2 - 12 * Math.cos(angle + 0.4),
            s.y2 - 12 * Math.sin(angle + 0.4),
          );
          ctx.closePath();
          ctx.fillStyle = s.color;
          ctx.fill();
        }
      } else if (s.type === "text") {
        ctx.fillStyle = s.color;
        ctx.fillText(s.text, s.x, s.y);
      }
    });
  };

  const handleMouseDown = (e) => {
    const pos = getPos(e);
    if (tool === "text") {
      setTextPos(pos);
      setShowTextInput(true);
      return;
    }
    setDrawing(true);
    setStartPos(pos);
  };

  const handleMouseUp = (e) => {
    if (!drawing || !startPos) return;
    const pos = getPos(e);
    let newShape = null;

    if (tool === "rect") {
      newShape = {
        type: "rect",
        x: startPos.x,
        y: startPos.y,
        w: pos.x - startPos.x,
        h: pos.y - startPos.y,
        color,
      };
    } else if (tool === "arrow" || tool === "line") {
      newShape = {
        type: tool,
        x: startPos.x,
        y: startPos.y,
        x2: pos.x,
        y2: pos.y,
        color,
      };
    }

    if (newShape) setShapes((prev) => [...prev, newShape]);
    setDrawing(false);
    setStartPos(null);
  };

  const addText = () => {
    if (!text.trim()) {
      setShowTextInput(false);
      return;
    }
    setShapes((prev) => [
      ...prev,
      { type: "text", x: textPos.x, y: textPos.y, text, color },
    ]);
    setText("");
    setShowTextInput(false);
  };

  const handleSave = () => {
    onSave?.({ shapes });
  };

  const handleClear = () => {
    if (window.confirm("Clear diagram?")) setShapes([]);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.download = "diagram.png";
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  return (
    <div className="diagram-editor">
      <div className="diagram-toolbar">
        <div className="diagram-tools">
          {TOOLS.map((t) => (
            <button
              key={t}
              className={`diagram-tool ${tool === t ? "active" : ""}`}
              onClick={() => setTool(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="diagram-colors">
          {COLORS.map((c) => (
            <button
              key={c}
              className={`diagram-color ${color === c ? "active" : ""}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <div className="diagram-actions">
          <button className="btn btn-primary btn-sm" onClick={handleSave}>
            <Save size={13} /> Save
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleDownload}>
            <Download size={13} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleClear}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {showTextInput && (
        <div
          className="diagram-text-input"
          style={{ top: textPos.y + 60, left: textPos.x }}
        >
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addText()}
            placeholder="Type text, press Enter"
          />
          <button onClick={addText}>Add</button>
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={900}
        height={500}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        style={{
          cursor: tool === "text" ? "text" : "crosshair",
          display: "block",
          width: "100%",
        }}
      />
    </div>
  );
};

export default DiagramEditor;
