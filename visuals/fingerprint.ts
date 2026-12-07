// LCM's fingerprint, for a slide: 8 bytes in front of every message, made
// from the definition, which the receiver compares with its own.
//
// How the fingerprint works is from the LCM paper (Huang, Olson, and
// Moore, 2010), section III-B. The two definitions and the hash values
// shown are made up for the drawing.
//
//   ::visual{name="fingerprint"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const CAPTIONS = [
  "LCM puts 8 bytes in front of every message.",
  "They are a hash of the names and types in the sender's definition.",
  "The receiver makes the same hash from its own definition, and the two differ.",
  "The receiver reports an error and does not use the message.",
  "A field that keeps its name and type, and changes its unit, gives the same hash.",
];
const MONO = 'font-family="ui-monospace, Menlo, monospace"';
const OLD_HASH = "5c1e 90a7 3f02 b6d8";
const NEW_HASH = "d207 4be1 88c5 1a9f";

function part(x: number, width: number, title: string, bytes: string, color: string, fill: string): string {
  return (
    `<rect x="${x}" y="70" width="${width}" height="130" rx="10" fill="${fill}" stroke="${color}" stroke-width="4"/>` +
    textAt(x + width / 2, 126, title, { size: 38, bold: true, fill: color }) +
    textAt(x + width / 2, 174, bytes, { size: 30, fill: ink.muted })
  );
}

function definition(x: number, who: string, field: string, hash: string, color: string, isNew: boolean): string {
  return (
    `<g${isNew ? ' class="new"' : ""}>` +
    textAt(x, 300, who, { size: 34, fill: ink.muted, anchor: "start" }) +
    `<rect x="${x}" y="322" width="620" height="150" rx="10" fill="${ink.wash}"/>` +
    `<text x="${x + 28}" y="382" font-size="34" fill="${ink.text}" ${MONO}>int64_t utime;</text>` +
    `<text x="${x + 28}" y="436" font-size="34" fill="${ink.text}" ${MONO}>${field}</text>` +
    `<text x="${x}" y="540" font-size="40" font-weight="600" fill="${color}" ${MONO}>${hash}</text>` +
    `</g>`
  );
}

function drawingAt(step: number): string {
  const unitChange = step === 4;
  const parts = [
    part(170, 560, "fingerprint", "8 bytes", ink.red, ink.redTint),
    part(750, 440, "time", "8 bytes", ink.text, ink.wash),
    part(1210, 220, "power", "1 byte", ink.text, ink.wash),
  ];
  if (step >= 1) {
    parts.push(
      definition(130, "the sender's definition", unitChange ? "byte power;   // percent" : "byte power;", OLD_HASH, ink.text, step === 1 || unitChange),
    );
  }
  if (step >= 2) {
    parts.push(
      definition(
        850,
        "the receiver's definition",
        unitChange ? "byte power;   // 0 to 255" : "int8_t power;",
        unitChange ? OLD_HASH : NEW_HASH,
        unitChange ? ink.blue : ink.red,
        step === 2 || unitChange,
      ),
    );
  }
  if (step === 3) parts.push(textAt(WIDTH / 2, 640, "type error", { size: 56, bold: true, fill: ink.red, isNew: true }));
  if (unitChange) parts.push(textAt(WIDTH / 2, 640, "no error", { size: 56, bold: true, fill: ink.blue, isNew: true }));
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}

export default class Fingerprint extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(CAPTIONS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
