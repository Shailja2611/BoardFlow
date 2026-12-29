import { useEffect, useRef, useState } from "react";
import type { Dispatch, PointerEvent, SetStateAction } from "react";
import type { Camera, Point, Shape, TextShape, Tool } from "../types/shapes";
import { drawShape, fontSize, FONT, hits } from "../utils/shapess";
import { zoomAt } from "../utils/camera";

interface Props {
  tool: Tool;
  color: string;
  size: number;
  shapes: Shape[];
  commit: (update: (shapes: Shape[]) => Shape[]) => void;
  camera: Camera;
  setCamera: Dispatch<SetStateAction<Camera>>;
}

type Gesture =
  | { kind: "pan"; last: Point }
  | { kind: "draw"; shape: Shape }
  | { kind: "erase"; last: Point; ids: string[] };

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

export default function Canvas({ tool, color, size, shapes, commit, camera, setCamera }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [editing, setEditing] = useState<TextShape | null>(null);
  const editingRef = useRef<TextShape | null>(null);
  const spaceDown = useRef(false);

  useEffect(() => {
    const box = boxRef.current!;
    const observer = new ResizeObserver(() =>
      setArea({ width: box.clientWidth, height: box.clientHeight }));
    observer.observe(box);

    // Wheel scrolls the board; Ctrl + wheel (or trackpad pinch) zooms
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = box.getBoundingClientRect();
      const at = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      setCamera((c) => e.ctrlKey || e.metaKey
        ? zoomAt(c, at, Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.005))
        : { ...c, x: c.x - e.deltaX, y: c.y - e.deltaY });
    }
    box.addEventListener("wheel", onWheel, { passive: false });

    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") spaceDown.current = e.type === "keydown";
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      observer.disconnect();
      box.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [setCamera]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = area.width * ratio;
    canvas.height = area.height * ratio;
    ctx.setTransform(ratio * camera.zoom, 0, 0, ratio * camera.zoom, ratio * camera.x, ratio * camera.y);

    shapes.forEach((s) => {
      if (s.id === editing?.id) return;
      ctx.globalAlpha = gesture?.kind === "erase" && gesture.ids.includes(s.id) ? 0.2 : 1;
      drawShape(ctx, s);
    });
    ctx.globalAlpha = 1;
    if (gesture?.kind === "draw") drawShape(ctx, gesture.shape);
  }, [area, camera, shapes, gesture, editing]);

  const screenPoint = (e: PointerEvent): Point => {
    const rect = boxRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const toBoard = (p: Point): Point => ({
    x: (p.x - camera.x) / camera.zoom,
    y: (p.y - camera.y) / camera.zoom,
  });

  // Ids of the shapes touched while the eraser moves from one point to another
  function erased(from: Point, to: Point) {
    const radius = 8 / camera.zoom;
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / radius) || 1;
    const path = Array.from({ length: steps + 1 }, (_, i) => ({
      x: from.x + ((to.x - from.x) * i) / steps,
      y: from.y + ((to.y - from.y) * i) / steps,
    }));
    return shapes.filter((s) => path.some((p) => hits(s, p, radius))).map((s) => s.id);
  }

  function openText(shape: TextShape | null) {
    editingRef.current = shape;
    setEditing(shape);
  }

  function finishText() {
    const draft = editingRef.current;
    if (!draft) return;
    openText(null);
    const old = shapes.find((s) => s.id === draft.id);
    const empty = !draft.text.trim();
    if (!old && !empty) commit((list) => [...list, draft]);
    else if (old?.type === "text" && old.text !== draft.text) {
      commit((list) => empty
        ? list.filter((s) => s.id !== draft.id)
        : list.map((s) => (s.id === draft.id ? draft : s)));
    }
  }

  function handleDown(e: PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    if (editingRef.current) return finishText();
    if (gesture || e.button > 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const screen = screenPoint(e);
    const p = toBoard(screen);
    const base = { id: newId(), color, size };

    if (tool === "pan" || e.button === 1 || spaceDown.current) {
      setGesture({ kind: "pan", last: screen });
    } else if (tool === "text") {
      const found = [...shapes].reverse()
        .find((s): s is TextShape => s.type === "text" && hits(s, p, 4));
      openText(found ?? { ...base, type: "text", x: p.x, y: p.y, text: "" });
    } else if (tool === "eraser") {
      setGesture({ kind: "erase", last: p, ids: erased(p, p) });
    } else if (tool === "pen") {
      setGesture({ kind: "draw", shape: { ...base, type: "pen", points: [p] } });
    } else {
      setGesture({ kind: "draw", shape: { ...base, type: tool, x: p.x, y: p.y, width: 0, height: 0 } });
    }
  }

  function handleMove(e: PointerEvent) {
    if (!gesture) return;
    const screen = screenPoint(e);
    const p = toBoard(screen);
    if (gesture.kind === "pan") {
      const { last } = gesture;
      setCamera((c) => ({ ...c, x: c.x + screen.x - last.x, y: c.y + screen.y - last.y }));
      setGesture({ kind: "pan", last: screen });
    } else if (gesture.kind === "erase") {
      const ids = [...new Set([...gesture.ids, ...erased(gesture.last, p)])];
      setGesture({ kind: "erase", last: p, ids });
    } else {
      const s = gesture.shape;
      if (s.type === "pen") setGesture({ kind: "draw", shape: { ...s, points: [...s.points, p] } });
      else if (s.type !== "text") {
        setGesture({ kind: "draw", shape: { ...s, width: p.x - s.x, height: p.y - s.y } });
      }
    }
  }

  function handleUp() {
    if (gesture?.kind === "draw") {
      const s = gesture.shape;
      const tooSmall = (s.type === "rect" || s.type === "circle") && !s.width && !s.height;
      if (!tooSmall) commit((list) => [...list, s]);
    }
    if (gesture?.kind === "erase" && gesture.ids.length) {
      const { ids } = gesture;
      commit((list) => list.filter((s) => !ids.includes(s.id)));
    }
    setGesture(null);
  }

  const grid = 22 * camera.zoom;

  return (
    <div ref={boxRef} className="board-surface" style={{
      backgroundSize: `${grid}px ${grid}px`,
      backgroundPosition: `${camera.x}px ${camera.y}px`,
    }}>
      <canvas ref={canvasRef} data-tool={tool}
        onPointerDown={handleDown} onPointerMove={handleMove}
        onPointerUp={handleUp} onPointerCancel={() => setGesture(null)} />
      {editing && (
        <textarea
          autoFocus aria-label="Board text" wrap="off"
          value={editing.text}
          rows={editing.text.split("\n").length}
          cols={Math.max(8, ...editing.text.split("\n").map((l) => l.length + 2))}
          style={{
            left: editing.x * camera.zoom + camera.x,
            top: editing.y * camera.zoom + camera.y,
            font: `${fontSize(editing.size) * camera.zoom}px/1.25 ${FONT}`,
            color: editing.color,
          }}
          onChange={(e) => openText({ ...editing, text: e.target.value })}
          onBlur={finishText}
          onKeyDown={(e) => { if (e.key === "Escape") finishText(); }}
        />
      )}
    </div>
  );
}