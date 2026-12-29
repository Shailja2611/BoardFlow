import type { Point, Shape } from "../types/shapes";

export const fontSize = (size: number) => 14 + size * 2;
export const FONT = "system-ui, sans-serif";

export function drawShape(ctx: CanvasRenderingContext2D, s: Shape) {
  ctx.strokeStyle = ctx.fillStyle = s.color;
  ctx.lineWidth = s.size;
  ctx.lineCap = ctx.lineJoin = "round";

  if (s.type === "text") {
    const h = fontSize(s.size);
    ctx.font = `${h}px ${FONT}`;
    ctx.textBaseline = "top";
    s.text.split("\n").forEach((line, i) => ctx.fillText(line, s.x, s.y + i * h * 1.25 + h * 0.125));
    return;
  }
  ctx.beginPath();
  if (s.type === "pen") {
    ctx.moveTo(s.points[0].x, s.points[0].y);
    s.points.forEach((p) => ctx.lineTo(p.x, p.y));
  } else if (s.type === "rect") {
    ctx.rect(s.x, s.y, s.width, s.height);
  } else {
    ctx.ellipse(s.x + s.width / 2, s.y + s.height / 2,
      Math.abs(s.width / 2), Math.abs(s.height / 2), 0, 0, Math.PI * 2);
  }
  ctx.stroke();
}

function distanceToSegment(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// Is the point touching this shape? Used by the eraser and for editing text
export function hits(s: Shape, p: Point, radius: number): boolean {
  if (s.type === "text") {
    const h = fontSize(s.size);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = `${h}px ${FONT}`;
    const lines = s.text.split("\n");
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width));
    return p.x >= s.x - radius && p.x <= s.x + width + radius &&
      p.y >= s.y - radius && p.y <= s.y + lines.length * h * 1.25 + radius;
  }
  const reach = radius + s.size / 2;
  if (s.type === "pen") {
    return s.points.some((a, i) => distanceToSegment(p, a, s.points[i + 1] ?? a) <= reach);
  }
  if (s.type === "rect") {
    const c = [
      { x: s.x, y: s.y }, { x: s.x + s.width, y: s.y },
      { x: s.x + s.width, y: s.y + s.height }, { x: s.x, y: s.y + s.height },
    ];
    return c.some((a, i) => distanceToSegment(p, a, c[(i + 1) % 4]) <= reach);
  }
  const rx = Math.abs(s.width / 2) || 1, ry = Math.abs(s.height / 2) || 1;
  const d = Math.hypot((p.x - s.x - s.width / 2) / rx, (p.y - s.y - s.height / 2) / ry);
  return Math.abs(d - 1) * Math.min(rx, ry) <= reach;
}