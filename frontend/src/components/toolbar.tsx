import type { Tool } from "../types/shapes";
import { NOTE_COLORS } from "../utils/shapess";

interface Props {
  tool: Tool;
  color: string;
  noteColor: string;
  onNoteColor: (color: string) => void;
  size: number;
  zoom: number;
  canUndo: boolean;
  canRedo: boolean;
  onTool: (tool: Tool) => void;
  onColor: (color: string) => void;
  onSize: (size: number) => void;
  onZoom: (factor: number) => void;
  onResetView: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

const tools: [Tool, string][] = [
  ["pan", "Hand"], ["pen", "Pen"], ["eraser", "Eraser"],
  ["rect", "Rectangle"], ["circle", "Circle"], ["text", "Text"], ["note", "Sticky note"],
];

export default function Toolbar(props: Props) {
  return (
    <div className="toolbar">
      {tools.map(([id, label]) => (
        <button key={id} aria-pressed={props.tool === id} onClick={() => props.onTool(id)}>
          {label}
        </button>
      ))}
      {props.tool === "note" && NOTE_COLORS.map((c) => (
        <button key={c} className="swatch" style={{ background: c }}
          aria-label={`Note color ${c}`} aria-pressed={props.noteColor === c}
          onClick={() => props.onNoteColor(c)} />
      ))}
      <label>Color
        <input type="color" value={props.color} onChange={(e) => props.onColor(e.target.value)} />
      </label>
      <label>Size
        <input type="range" min={1} max={20} value={props.size}
          onChange={(e) => props.onSize(Number(e.target.value))} />
      </label>
      <button onClick={props.onUndo} disabled={!props.canUndo}>Undo</button>
      <button onClick={props.onRedo} disabled={!props.canRedo}>Redo</button>
      <button aria-label="Zoom out" onClick={() => props.onZoom(1 / 1.2)}>−</button>
      <button title="Reset view" onClick={props.onResetView}>{Math.round(props.zoom * 100)}%</button>
      <button aria-label="Zoom in" onClick={() => props.onZoom(1.2)}>+</button>
    </div>
  );
}