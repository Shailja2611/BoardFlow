import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1>Page not found</h1>
      <Link to="/dashboard">Go to your boards</Link>
    </main>
  );
}