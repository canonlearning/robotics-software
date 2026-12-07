// Two ways to get one message from its sender to the programs that want
// it, on the ten computers of MIT's car, for a slide: a hub that passes
// each message on, and LCM's way, which sends it once to every computer.
//
// The counts (10 computers, 16.6 MB a second) and both designs are from the
// LCM paper (Huang, Olson, and Moore, 2010). How many of the computers
// want the message is made up for the drawing.
//
//   ::visual{name="send-to-all"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const CAPTIONS = [
  "Ten computers on one network. One program sends the car's position.",
  "With a hub, the message goes to the hub and then once to each reader: 6 readers, 7 sends.",
  "LCM sends it once, to every computer. A program that did not subscribe throws it away.",
  "One send, and nothing in the middle. Every computer receives all 16.6 MB a second.",
];
const WANTS = [1, 2, 4, 5, 7, 8]; // the computers with a program that subscribed
const SENDER = 0;

const place = (index: number): [number, number] => [170 + (index % 5) * 315, index < 5 ? 150 : 520];
const HUB: [number, number] = [800, 335];

function computer(index: number, step: number): string {
  const [x, y] = place(index);
  const isSender = index === SENDER;
  const wants = WANTS.includes(index);
  const reached = step >= 2 || (step === 1 && wants);
  const discards = step >= 2 && !wants && !isSender;
  const stroke = isSender ? ink.red : reached && wants ? ink.blue : ink.text;
  return (
    `<rect x="${x - 95}" y="${y - 55}" width="190" height="110" rx="12" fill="${reached && wants && step >= 1 ? ink.blueTint : ink.wash}" stroke="${stroke}" stroke-width="4"/>` +
    textAt(x, y + 12, isSender ? "sends" : discards ? "throws away" : wants && step >= 1 ? "reads" : "", {
      size: 34,
      fill: isSender ? ink.red : discards ? ink.muted : ink.blue,
      bold: !discards,
      isNew: step === 1 || step === 2,
    })
  );
}

function arrow(from: [number, number], to: [number, number], color: string): string {
  return `<line class="new" x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${color}" stroke-width="4"/>`;
}

function drawingAt(step: number): string {
  const parts: string[] = [];
  if (step === 1) {
    parts.push(arrow(place(SENDER), HUB, ink.red));
    for (const index of WANTS) parts.push(arrow(HUB, place(index), ink.blue));
  }
  if (step >= 2) {
    // The network, as one line that every computer is on.
    parts.push(`<line class="new" x1="80" y1="${HUB[1]}" x2="${WIDTH - 80}" y2="${HUB[1]}" stroke="${ink.red}" stroke-width="6"/>`);
    for (let index = 0; index < 10; index++) {
      const [x, y] = place(index);
      parts.push(arrow([x, HUB[1]], [x, y], index === SENDER ? ink.red : WANTS.includes(index) ? ink.blue : ink.faint));
    }
  }
  for (let index = 0; index < 10; index++) parts.push(computer(index, step));
  if (step === 1) {
    parts.push(
      `<rect class="new" x="${HUB[0] - 80}" y="${HUB[1] - 45}" width="160" height="90" rx="12" fill="white" stroke="${ink.text}" stroke-width="4"/>`,
      textAt(HUB[0], HUB[1] + 12, "hub", { size: 34, bold: true, isNew: true }),
    );
  }
  if (step === 3) parts.push(textAt(642, HUB[1] - 22, "16.6 MB a second", { size: 34, fill: ink.red, bold: true, isNew: true }));
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, CAPTIONS[step], { size: 36, isNew: true }));
  return parts.join("");
}

export default class SendToAll extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(CAPTIONS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
