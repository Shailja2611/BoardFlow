export type Tool = "pan" | "pen" | "eraser" | "rect" | "circle" | "text";

export interface Point { x: number; y: number }

// All positions are in "board" coordinates, not screen pixels
export type Shape = { id: string; color: string; size: number } & (
  | { type: "pen"; points: Point[] }
  | { type: "rect" | "circle"; x: number; y: number; width: number; height: number }
  | { type: "text"; x: number; y: number; text: string }
);

export type TextShape = Extract<Shape, { type: "text" }>;

export interface Camera { x: number; y: number; zoom: number }