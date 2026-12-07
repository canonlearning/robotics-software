// Eight wheel readings sent over a network that loses the third, for a
// slide. One row sends the lost reading again and holds the later ones
// until it arrives. The other row drops it.
//
// The choice is the one the LCM paper describes (Huang, Olson, and Moore,
// 2010): "a lost packet (e.g., a wheel encoder reading) simply be dropped
// rather than delay future messages". The times in the drawing are made
// up to show the order of events.
//
//   ::visual{name="late-or-lost"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const CAPTIONS = [
  "The wheels send a reading at a steady rate. Each one says how far the car has rolled.",
  "Reading 3 is lost on the network.",
  "Send it again: readings 4, 5, and 6 wait behind it, and then four arrive at once.",
  "Drop it: reading 4 arrives on time, and the reader goes without reading 3.",
  "The readings that were held are old when they arrive. The one that was dropped was already replaced.",
];
const READINGS = 8;
const LOST = 2;
const HELD_UNTIL = 5; // the lost reading arrives with this one
const LEFT = 360;
const GAP = 160;
const RADIUS = 40;
const ROWS = { sent: 100, again: 480, drop: 625 };

const slot = (index: number) => LEFT + index * GAP;

function reading(x: number, y: number, label: number, color: string, isNew: boolean, fill = "white"): string {
  return (
    `<g${isNew ? ' class="new"' : ""}><circle cx="${x}" cy="${y}" r="${RADIUS}" fill="${fill}" stroke="${color}" stroke-width="4"/>` +
    `<text x="${x}" y="${y + 13}" font-size="38" text-anchor="middle" fill="${color}" font-weight="600">${label}</text></g>`
  );
}

function drawingAt(step: number): string {
  const parts = [
    textAt(60, ROWS.sent + 12, "sent", { size: 36, fill: ink.muted, anchor: "start" }),
    `<line x1="${LEFT - 60}" y1="${ROWS.sent + 58}" x2="${slot(READINGS - 1) + 60}" y2="${ROWS.sent + 58}" stroke="${ink.faint}" stroke-width="3"/>`,
    textAt(slot(READINGS - 1) + 60, ROWS.sent + 96, "time", { size: 30, fill: ink.muted, anchor: "end" }),
  ];
  for (let index = 0; index < READINGS; index++) {
    const isLost = step >= 1 && index === LOST;
    parts.push(reading(slot(index), ROWS.sent, index + 1, isLost ? ink.red : ink.text, false));
    if (isLost) parts.push(textAt(slot(index), ROWS.sent - 54, "lost", { size: 34, fill: ink.red, bold: true, isNew: step === 1 }));
  }

  if (step >= 2) {
    parts.push(
      textAt(60, ROWS.again - 8, "arrives,", { size: 36, fill: ink.muted, anchor: "start", isNew: step === 2 }),
      textAt(60, ROWS.again + 32, "sent again", { size: 36, fill: ink.muted, anchor: "start", isNew: step === 2 }),
    );
    for (let index = 0; index < READINGS; index++) {
      const isHeld = index >= LOST && index <= HELD_UNTIL;
      const isLate = isHeld && index < HELD_UNTIL;
      // The held readings arrive at one moment, drawn one above another.
      const x = isHeld ? slot(HELD_UNTIL) : slot(index);
      const y = isHeld ? ROWS.again - (HELD_UNTIL - index) * (2 * RADIUS + 2) : ROWS.again;
      parts.push(reading(x, y, index + 1, isLate && step >= 4 ? ink.red : ink.text, step === 2, isLate && step >= 4 ? ink.redTint : "white"));
    }
  }
  if (step >= 3) {
    parts.push(
      textAt(60, ROWS.drop - 8, "arrives,", { size: 36, fill: ink.muted, anchor: "start", isNew: step === 3 }),
      textAt(60, ROWS.drop + 32, "dropped", { size: 36, fill: ink.muted, anchor: "start", isNew: step === 3 }),
    );
    for (let index = 0; index < READINGS; index++) {
      if (index === LOST) continue;
      parts.push(reading(slot(index), ROWS.drop, index + 1, ink.blue, step === 3));
    }
  }
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, CAPTIONS[step], { size: 34, isNew: true }));
  return parts.join("");
}

export default class LateOrLost extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(CAPTIONS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
