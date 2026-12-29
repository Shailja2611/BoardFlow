import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { createBoard, deleteBoard, getBoards, renameBoard } from "../../services/boardService";
import type { Board } from "../../services/boardService";
import { errorMessage } from "../../utils/errorMessage";
import "./dashboard.css";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [boards, setBoards] = useState<Board[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getBoards()
      .then(setBoards)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function run(action: () => Promise<void>) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const board = await createBoard(title.trim());
      setBoards((list) => [board, ...list]);
      setTitle("");
    });
  }

  function handleRename(board: Board) {
    const next = window.prompt("New board name", board.title)?.trim();
    if (!next) return;
    run(async () => {
      const updated = await renameBoard(board._id, next);
      setBoards((list) => list.map((b) => (b._id === updated._id ? updated : b)));
    });
  }

  function handleDelete(board: Board) {
    if (!window.confirm(`Delete "${board.title}"? This can't be undone.`)) return;
    run(async () => {
      await deleteBoard(board._id);
      setBoards((list) => list.filter((b) => b._id !== board._id));
    });
  }

  return (
    <main className="dashboard">
      <header>
        <h1>{user?.username}’s boards</h1>
        <button onClick={logout}>Log out</button>
      </header>

      <form onSubmit={handleCreate}>
        <input aria-label="Board name" placeholder="Board name" maxLength={100}
          value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="submit">Create board</button>
      </form>

      {error && <p className="dashboard-error" role="alert">{error}</p>}
      {loading && <p>Loading boards…</p>}
      {!loading && !error && boards.length === 0 && <p>No boards yet. Create your first one.</p>}

      <ul>
        {boards.map((board) => (
          <li key={board._id}>
            <Link to={`/board/${board._id}`}>{board.title}</Link>
            <button onClick={() => handleRename(board)}>Rename</button>
            <button onClick={() => handleDelete(board)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}