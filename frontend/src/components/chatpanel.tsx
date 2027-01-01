import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Message } from "../hooks/useBoardRoom.js";

interface Props {
  messages: Message[];
  userId?: string;
  onSend: (text: string) => void;
}

export default function ChatPanel({ messages, userId, onSend }: Props) {
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <section className="panel chat">
      <h2>Chat</h2>
      <div className="chat-list">
        {messages.length === 0 && <p>No messages yet.</p>}
        {messages.map((m) => (
          <p key={m._id}>
            <strong>{m.sender === userId ? "You" : m.senderName}:</strong> {m.text}
          </p>
        ))}
        <div ref={endRef} />
      </div>
      <form onSubmit={handleSubmit}>
        <input type="text" maxLength={1000} placeholder="Message" aria-label="Message"
          value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
