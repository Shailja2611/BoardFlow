import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getMembers, removeMember, shareBoard } from "../services/boardService";
import type { Member } from "../services/boardService";
import { errorMessage } from "../utils/errorMessage";

export default function SharePanel({ boardId }: { boardId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Member["role"]>("viewer");
  const [error, setError] = useState("");

  useEffect(() => {
    getMembers(boardId).then(setMembers).catch((err) => setError(errorMessage(err)));
  }, [boardId]);

  async function run(action: () => Promise<Member[]>) {
    setError("");
    try {
      setMembers(await action());
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (await run(() => shareBoard(boardId, email, role))) setEmail("");
  }

  return (
    <section className="panel">
      <h2>Share this board</h2>
      <form onSubmit={handleSubmit}>
        <input type="email" required placeholder="Email address" aria-label="Email address"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <select aria-label="Permission" value={role} onChange={(e) => setRole(e.target.value as Member["role"])}>
          <option value="viewer">Can view</option>
          <option value="editor">Can edit</option>
        </select>
        <button type="submit">Share</button>
      </form>
      {error && <p role="alert" className="panel-error">{error}</p>}
      <ul>
        {members.map((m) => (
          <li key={m.id}>
            <span title={m.email}>{m.username}</span>
            <select aria-label={`Permission for ${m.username}`} value={m.role}
              onChange={(e) => run(() => shareBoard(boardId, m.email, e.target.value as Member["role"]))}>
              <option value="viewer">Can view</option>
              <option value="editor">Can edit</option>
            </select>
            <button onClick={() => run(() => removeMember(boardId, m.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
