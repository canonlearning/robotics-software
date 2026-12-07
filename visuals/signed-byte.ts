// One byte of motor power read two ways, for a slide. The sender counts
// from 0 to 255. The receiver reads the same byte as a number from -128 to
// 127, so at 128 the motor is sent to full reverse.
//
// The fault is the example in the LCM paper (Huang, Olson, and Moore,
// 2010): "a disagreement in the signedness of a motor control message".
//
//   ::visual{name="signed-byte"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const CAPTIONS = [
  "The sender raises the power one step at a time, and writes it in one byte.",
  "The receiver reads the same byte. Up to 127 the two agree.",
  "At 128 the receiver reads -128.",
  "The motor goes from full forward to full reverse, and nothing reports an error.",
];
const SENT = [125, 126, 127, 128, 129];
const LEFT = 420;
const GAP = 225;

const asSigned = (value: number) => (value > 127 ? value - 256 : value);
const asBits = (value: number) => value.toString(2).padStart(8, "0").replace(/(.{4})/, "$1 ");

function drawingAt(step: number): string {
  const parts = [
    textAt(60, 150, "the sender wrote", { size: 38, fill: ink.muted, anchor: "start" }),
    textAt(60, 290, "the byte", { size: 38, fill: ink.muted, anchor: "start" }),
  ];
  if (step >= 1) parts.push(textAt(60, 430, "the receiver read", { size: 38, fill: ink.muted, anchor: "start", isNew: step === 1 }));

  SENT.forEach((value, index) => {
    const x = LEFT + index * GAP + 100;
    const isWrong = value > 127;
    parts.push(
      textAt(x, 156, String(value), { size: 64, bold: true }),
      `<text x="${x}" y="296" font-size="33" text-anchor="middle" fill="${ink.text}" font-family="ui-monospace, Menlo, monospace">${asBits(value)}</text>`,
    );
    if (step >= 1 && !isWrong) parts.push(textAt(x, 436, String(asSigned(value)), { size: 64, bold: true, fill: ink.blue, isNew: step === 1 }));
    if (step >= 2 && isWrong) parts.push(textAt(x, 436, String(asSigned(value)), { size: 64, bold: true, fill: ink.red, isNew: step === 2 }));
  });

  if (step >= 3) {
    // The power the motor is given, as a bar from zero.
    const zero = 600;
    parts.push(
      `<line class="new" x1="${LEFT}" y1="${zero}" x2="${LEFT + SENT.length * GAP}" y2="${zero}" stroke="${ink.muted}" stroke-width="3"/>`,
      textAt(60, zero + 12, "the motor", { size: 38, fill: ink.muted, anchor: "start", isNew: true }),
    );
    SENT.forEach((value, index) => {
      const x = LEFT + index * GAP + 100;
      const height = (asSigned(value) / 128) * 90;
      parts.push(
        `<rect class="new" x="${x - 45}" y="${height > 0 ? zero - height : zero}" width="90" height="${Math.abs(height)}"` +
          ` fill="${height > 0 ? ink.blue : ink.red}"/>`,
      );
    });
  }
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}

export default class SignedByte extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(CAPTIONS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
