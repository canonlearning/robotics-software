// The boxes and arrows of a diagram of services, drawn as SVG. A box is a
// service and an arrow is data that one service sends to another. It is in
// parts/ because it is not a visual by itself: visuals import it.

import { cssColor, palette, textAt } from "canon";

export const BOX_WIDTH = 320;
export const BOX_HEIGHT = 130;

export const DARK = cssColor(palette.dark);
export const BLUE = cssColor(palette.blue);
export const RED = cssColor(palette.red);
export const TEAL = cssColor(palette.teal);
export const BRASS = cssColor(palette.brass);
export const MUTED = cssColor(palette.muted);
export const SMALL_TEXT = "#6b675f";

const FAINT = 0.22; // how much of a part shows while another part is marked

// `covers` says what the service makes. `program` is the name of the real
// program that does the service's work, for a robot that has one.
export type Box = { title: string; covers: string; program?: string; color: string; x: number; y: number };

// An arrow goes through `points`, from the service that sends the data to
// the one that receives it.
export type Arrow<Name extends string> = {
  from: Name;
  to: Name;
  points: [number, number][];
  color: string;
  label: string;
  rate?: string;
  labelAt: [number, number];
  anchor: "start" | "middle" | "end";
  // True for an arrow that is not data: light and motion in the world.
  physical?: boolean;
};

export function boxDrawing(box: Box): string {
  const middle = box.x + BOX_WIDTH / 2;
  // With no program name, the two lines of text sit lower in the box.
  const down = box.program ? 0 : 14;
  return (
    `<rect x="${box.x}" y="${box.y}" width="${BOX_WIDTH}" height="${BOX_HEIGHT}" rx="14"` +
    ` fill="#fbfaf7" stroke="${box.color}" stroke-width="3"/>` +
    textAt(middle, box.y + 46 + down, box.title, { size: 36, bold: true, fill: DARK }) +
    textAt(middle, box.y + 82 + down, box.covers, { size: 28, fill: SMALL_TEXT }) +
    (box.program
      ? `<text x="${middle}" y="${box.y + 114}" font-size="22" fill="${MUTED}" text-anchor="middle"` +
        ` font-family="ui-monospace, Menlo, monospace">${box.program}</text>`
      : "")
  );
}

export function arrowDrawing(arrow: Arrow<string>): string {
  const path = "M" + arrow.points.map(([x, y]) => `${x},${y}`).join(" L");
  const [x, y] = arrow.labelAt;
  return (
    `<path d="${path}" fill="none" stroke="${arrow.color}" stroke-width="3"` +
    (arrow.physical ? ' stroke-dasharray="12 9"' : "") +
    ` marker-end="url(#head-${arrow.color.slice(1)})"/>` +
    textAt(x, y, arrow.label, { size: 28, fill: arrow.color, anchor: arrow.anchor }) +
    (arrow.rate ? textAt(x, y + 32, arrow.rate, { size: 24, fill: SMALL_TEXT, anchor: arrow.anchor }) : "")
  );
}

// One arrow head for each color an arrow is drawn in. A drawing with
// arrows needs this once.
export function arrowHeads(): string {
  const heads = [DARK, BLUE, RED, TEAL, BRASS, MUTED].map(
    (color) =>
      `<marker id="head-${color.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6"` +
      ` markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`,
  );
  return `<defs>${heads.join("")}</defs>`;
}

// A part of the drawing, shown in full or faint.
export function group(content: string, faint: boolean): string {
  return `<g style="transition: opacity 0.4s" opacity="${faint ? FAINT : 1}">${content}</g>`;
}
