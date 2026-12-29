import type { Camera, Point } from "../types/shapes";

// Zoom while keeping the board point under `at` in the same place
export function zoomAt(c: Camera, at: Point, factor: number): Camera {
  const zoom = Math.max(0.1, Math.min(5, c.zoom * factor));
  const k = zoom / c.zoom;
  return { zoom, x: at.x - (at.x - c.x) * k, y: at.y - (at.y - c.y) * k };
}