import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Canvas from "../../components/canvas";
import ChatPanel from "../../components/chatpanel";
import SharePanel from "../../components/sharepanel";
import Toolbar from "../../components/toolbar";
import { useAuth } from "../../context/AuthContext";
import { useBoardRoom } from "../../hooks/useBoardRoom";
import type { Camera, Tool } from "../../types/shapes";
import { zoomAt } from "../../utils/camera";
import { NOTE_COLORS } from "../../utils/shapess";
import "./board.css";

export default function BoardPage() {
  const { id } = useParams();
  // A new key gives each board its own fresh state
  return <BoardRoom key={id} id={id!} />;
}

function BoardRoom({ id }: { id: string }) {
  const { user } = useAuth();
  const { board, shapes, messages, error, canEdit, commit, undo, redo, canUndo, canRedo, sendMessage } =
    useBoardRoom(id);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#1c2340");
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0]);
  const [size, setSize] = useState(3);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const [panel, setPanel] = useState<"chat" | "share" | null>(null);

  // Ctrl+Z to undo, Ctrl+Y or Ctrl+Shift+Z to redo
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLInputElement && ["text", "email"].includes(e.target.type));
      if (!(e.ctrlKey || e.metaKey) || typing) return;
      const key = e.key.toLowerCase();
      if (key === "z" || key === "y") {
        e.preventDefault();
        if (key === "y" || e.shiftKey) redo();
        else undo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const zoom = (factor: number) =>
    setCamera((c) => zoomAt(c, { x: window.innerWidth / 2, y: window.innerHeight / 2 }, factor));
  const toggle = (next: "chat" | "share") => setPanel(panel === next ? null : next);

  return (
    <main className="board">
      <header>
        <Link to="/dashboard">Back to boards</Link>
        <h1>{board?.title ?? (error ? "Board unavailable" : "Loading…")}</h1>
        {board && !canEdit && <span>View only</span>}
        <div className="board-actions">
          {board?.role === "owner" && <button onClick={() => toggle("share")}>Share</button>}
          {board && <button onClick={() => toggle("chat")}>Chat</button>}
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      {board && (
        <>
          <Toolbar tool={tool} color={color} noteColor={noteColor} size={size}
            zoom={camera.zoom} canUndo={canUndo} canRedo={canRedo}
            onTool={setTool} onColor={setColor} onNoteColor={setNoteColor} onSize={setSize}
            onZoom={zoom} onResetView={() => setCamera({ x: 0, y: 0, zoom: 1 })}
            onUndo={undo} onRedo={redo} />
          <div className="board-body">
            <Canvas tool={canEdit ? tool : "pan"} color={color} noteColor={noteColor} size={size}
              shapes={shapes} commit={commit} camera={camera} setCamera={setCamera} />
            {panel === "share" && board.role === "owner" && <SharePanel boardId={id} />}
            {panel === "chat" && <ChatPanel messages={messages} userId={user?.id} onSend={sendMessage} />}
          </div>
        </>
      )}
    </main>
  );
}
