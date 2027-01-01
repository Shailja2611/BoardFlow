import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import type { Role } from "../services/boardService";
import type { Shape } from "../types/shapes";

export interface Message {
  _id: string;
  sender: string;
  senderName: string;
  text: string;
}

interface Changes { upsert: Shape[]; remove: string[] }
type Edit = { id: string; before?: Shape; after?: Shape };
type Reply = { ok: boolean; message?: string };
type JoinReply = Reply & {
  board: { _id: string; title: string; role: Role };
  shapes: Shape[];
  messages: Message[];
};

const SERVER = (import.meta.env.VITE_API_URL ?? "http://localhost:5000/api").replace(/\/api\/?$/, "");

function apply(list: Shape[], { upsert, remove }: Changes) {
  const incoming = new Map(upsert.map((s) => [s.id, s]));
  const next = list
    .filter((s) => !remove.includes(s.id))
    .map((s) => incoming.get(s.id) ?? s);
  const known = new Set(list.map((s) => s.id));
  return [...next, ...upsert.filter((s) => !known.has(s.id))];
}

export function useBoardRoom(boardId: string) {
  const socketRef = useRef<Socket | null>(null);
  const joinRef = useRef<() => void>(() => {});
  const [board, setBoard] = useState<JoinReply["board"] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [shapes, setShapes] = useState<Shape[]>([]);
  const shapesRef = useRef<Shape[]>([]);
  // Undo and redo only cover your own changes, not other people's
  const past = useRef<Edit[][]>([]);
  const future = useRef<Edit[][]>([]);

  const show = useCallback((next: Shape[]) => {
    shapesRef.current = next;
    setShapes(next);
  }, []);

  useEffect(() => {
    const socket = io(SERVER, { auth: { token: localStorage.getItem("token") } });
    socketRef.current = socket;

    const join = () => socket.emit("join", boardId, null, (reply: JoinReply) => {
      if (!reply.ok) {
        setBoard(null);
        setError(reply.message ?? "Couldn't open the board");
        return;
      }
      console.log("JOIN RESPONSE:", reply);
      console.log("SHAPES:", reply?.shapes);
      setBoard(reply.board);
      setMessages(reply.messages);
      show(reply.shapes);
    });
    joinRef.current = join;

    socket.on("connect", () => { setError(""); join(); });
    socket.on("connect_error", () => setError("Can't connect to the server."));
    socket.on("disconnect", () => setError("Connection lost. Reconnecting…"));
    socket.on("shapes:changed", (id: string, changes: Changes) => {
      if (id === boardId) show(apply(shapesRef.current, changes));
    });
    socket.on("chat:new", (id: string, message: Message) => {
      if (id === boardId) setMessages((list) => [...list, message]);
    });
    socket.on("board:access", (id: string) => { if (id === boardId) join(); });

    return () => { socket.removeAllListeners(); socket.disconnect(); };
  }, [boardId, show]);

  const canEdit = !!board && board.role !== "viewer";

  // Show a change at once, then send it to the server to save and share
  const send = useCallback((edits: Edit[]) => {
    const changes: Changes = {
      upsert: edits.flatMap((e) => (e.after ? [e.after] : [])),
      remove: edits.filter((e) => !e.after).map((e) => e.id),
    };
    show(apply(shapesRef.current, changes));
    socketRef.current?.emit("shapes:change", boardId, changes, (reply: Reply) => {
      if (reply.ok) return;
      setError(reply.message ?? "Your change wasn't saved");
      joinRef.current();
    });
  }, [boardId, show]);

  function commit(update: (list: Shape[]) => Shape[]) {
    if (!canEdit) return;
    const before = new Map(shapesRef.current.map((s) => [s.id, s]));
    const after = new Map(update(shapesRef.current).map((s) => [s.id, s]));
    const edits = [...new Set([...before.keys(), ...after.keys()])]
      .filter((id) => before.get(id) !== after.get(id))
      .map((id) => ({ id, before: before.get(id), after: after.get(id) }));
    if (!edits.length) return;
    past.current.push(edits);
    future.current = [];
    send(edits);
  }

  function undo() {
    const edits = canEdit ? past.current.pop() : undefined;
    if (!edits) return;
    future.current.push(edits);
    send(edits.map((e) => ({ id: e.id, before: e.after, after: e.before })));
  }

  function redo() {
    const edits = canEdit ? future.current.pop() : undefined;
    if (!edits) return;
    past.current.push(edits);
    send(edits);
  }

  function sendMessage(text: string) {
    socketRef.current?.emit("chat:send", boardId, text, (reply: Reply) => {
      if (!reply.ok) setError(reply.message ?? "Message not sent");
    });
  }

  return {
    board, shapes, messages, error, canEdit, commit, undo, redo, sendMessage,
    canUndo: past.current.length > 0, canRedo: future.current.length > 0,
  };
}
