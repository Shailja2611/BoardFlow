import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Canvas from "../../components/canvas";
import Toolbar from "../../components/toolbar";
import { useHistory } from "../../hooks/usehistory";
import { getBoard } from "../../services/boardService";
import type { Board } from "../../services/boardService";
import type { Camera, Shape, Tool } from "../../types/shapes";
import { zoomAt } from "../../utils/camera";
import { errorMessage } from "../../utils/errorMessage";
import "./board.css";

export default function BoardPage() {
  const { id } = useParams();
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#1c2340");
  const [size, setSize] = useState(3);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const { present: shapes, commit, undo, redo, canUndo, canRedo } = useHistory<Shape[]>([]);

  useEffect(() => {
    getBoard(id!)
      .then(setBoard)
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  // Ctrl+Z to undo, Ctrl+Y or Ctrl+Shift+Z to redo
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === "z" || key === "y") {
        e.preventDefault();
        if (key === "y" || e.shiftKey) redo();
        else undo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const zoom = (factor: number) =>
    setCamera((c) => zoomAt(c, { x: window.innerWidth / 2, y: window.innerHeight / 2 }, factor));

  return (
    <main className="board">
      <header>
        <Link to="/dashboard">Back to boards</Link>
        <h1>{board?.title ?? (error ? "Board unavailable" : "Loading…")}</h1>
      </header>
      {error && <p role="alert">{error}</p>}
      {board && (
        <>
          <Toolbar tool={tool} color={color} size={size} zoom={camera.zoom}
            canUndo={canUndo} canRedo={canRedo}
            onTool={setTool} onColor={setColor} onSize={setSize} onZoom={zoom}
            onResetView={() => setCamera({ x: 0, y: 0, zoom: 1 })}
            onUndo={undo} onRedo={redo} />
          <Canvas tool={tool} color={color} size={size} shapes={shapes} commit={commit}
            camera={camera} setCamera={setCamera} />
        </>
      )}
    </main>
  );
}