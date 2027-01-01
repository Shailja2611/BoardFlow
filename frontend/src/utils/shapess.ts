import type { NoteShape, Point, Shape } from "../types/shapes";

export const fontSize = (size: number) => 14 + size * 2;
export const FONT = "system-ui, sans-serif";

export const NOTE = { width: 180, padding: 12, font: 16, line: 20 };
export const NOTE_COLORS = ["#fff3a3", "#ffc9de", "#c5f2c7", "#c4e3ff"];

// Break note text into lines that fit inside the paper
function noteLines(text: string) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = `${NOTE.font}px ${FONT}`;
  const max = NOTE.width - NOTE.padding * 2;
  return text.split("\n").flatMap((paragraph) => {
    const lines = [""];
    for (const word of paragraph.split(/(\s+)/)) {
      const last = lines.length - 1;
      if (ctx.measureText(lines[last] + word).width <= max) lines[last] += word;
      else {
        if (lines[last]) lines.push("");
        // A single word wider than the note is split by letters
        for (const ch of word.trimStart()) {
          if (ctx.measureText(lines[lines.length - 1] + ch).width > max) lines.push("");
          lines[lines.length - 1] += ch;
        }
      }
    }
    return lines;
  });
}

export const noteHeight = (note: NoteShape) =>
  Math.max(NOTE.width, noteLines(note.text).length * NOTE.line + NOTE.padding * 2);

export function drawShape(ctx: CanvasRenderingContext2D, s: Shape) {
  ctx.strokeStyle = ctx.fillStyle = s.color;
  ctx.lineWidth = s.size;
  ctx.lineCap = ctx.lineJoin = "round";

  if (s.type === "note") {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillRect(s.x, s.y, NOTE.width, noteHeight(s));
    ctx.restore();
    ctx.fillStyle = "#1c2340";
    ctx.font = `${NOTE.font}px ${FONT}`;
    ctx.textBaseline = "top";
    noteLines(s.text).forEach((line, i) =>
      ctx.fillText(line, s.x + NOTE.padding, s.y + NOTE.padding + i * NOTE.line + 2));
    return;
  }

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
  if (s.type === "note") {
    return p.x >= s.x - radius && p.x <= s.x + NOTE.width + radius &&
      p.y >= s.y - radius && p.y <= s.y + noteHeight(s) + radius;
  }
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