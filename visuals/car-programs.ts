// What ran in MIT's car at the 2007 DARPA Urban Challenge, for a slide:
// 10 computers, 70 programs, and the messages between them.
//
// The numbers are from the LCM paper (Huang, Olson, and Moore, 2010),
// section V. Seven programs are drawn on each computer: the paper does
// not say how the 70 were spread.
//
//   ::visual{name="car-programs"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const CAPTIONS = [
  "MIT's car carried 10 computers.",
  "70 programs ran on them at once.",
  "They passed 6,775 messages a second: 16.6 MB every second.",
  "There were almost 100 kinds of message, from a few numbers to a camera picture.",
];
const BOX = { width: 250, height: 190 };
const NETWORK = 350;

const place = (index: number): [number, number] => [70 + (index % 5) * 302, index < 5 ? 40 : 470];

function drawingAt(step: number): string {
  const parts: string[] = [];
  if (step >= 2) {
    parts.push(`<line class="${step === 2 ? "new" : ""}" x1="70" y1="${NETWORK}" x2="${WIDTH - 70}" y2="${NETWORK}" stroke="${ink.red}" stroke-width="6"/>`);
  }
  for (let index = 0; index < 10; index++) {
    const [x, y] = place(index);
    const middle = x + BOX.width / 2;
    if (step >= 2) {
      const [from, to] = index < 5 ? [y + BOX.height, NETWORK] : [NETWORK, y];
      parts.push(`<line class="${step === 2 ? "new" : ""}" x1="${middle}" y1="${from}" x2="${middle}" y2="${to}" stroke="${ink.red}" stroke-width="4"/>`);
    }
    parts.push(`<rect x="${x}" y="${y}" width="${BOX.width}" height="${BOX.height}" rx="14" fill="${ink.wash}" stroke="${ink.text}" stroke-width="4"/>`);
    if (step >= 1) {
      for (let program = 0; program < 7; program++) {
        const dotX = x + 50 + (program % 4) * 50 + (program >= 4 ? 25 : 0);
        const dotY = y + (program < 4 ? 68 : 124);
        parts.push(`<circle class="${step === 1 ? "new" : ""}" cx="${dotX}" cy="${dotY}" r="17" fill="${ink.blue}"/>`);
      }
    }
  }
  if (step === 2) {
    parts.push(
      `<rect class="new" x="470" y="${NETWORK - 44}" width="660" height="88" rx="12" fill="white"/>`,
      textAt(WIDTH / 2, NETWORK + 18, "6,775 messages a second", { size: 52, bold: true, fill: ink.red, isNew: true }),
    );
  }
  if (step === 3) {
    // The smallest and the largest kind of message, as two squares.
    parts.push(
      `<rect class="new" x="250" y="${NETWORK - 52}" width="1100" height="104" rx="12" fill="white"/>`,
      `<rect class="new" x="290" y="${NETWORK - 8}" width="16" height="16" fill="${ink.red}"/>`,
      textAt(326, NETWORK + 13, "the car's position", { size: 38, anchor: "start", isNew: true }),
      `<rect class="new" x="790" y="${NETWORK - 40}" width="80" height="80" fill="${ink.red}"/>`,
      textAt(894, NETWORK + 13, "a camera picture", { size: 38, anchor: "start", isNew: true }),
    );
  }
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}

export default class CarPrograms extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(CAPTIONS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
