// Messages sent over a link that drops packets: a scan, which is 1
// packet, beside a camera picture, which is 69. A message arrives only if
// every one of its packets does. The figure sends 200 of each, one after
// another, and starts again.
//
//   ::visual{name="packets" loss="1"}     the percent of packets dropped
//
// The drops are drawn at random in the browser, each packet by itself,
// from a fixed seed. They are not the recorded runs: those are the
// numbers in the caption.

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import { DARK, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { playLoop } from "./parts/loop.ts";

const WIDTH = 1040;
const HEIGHT = 330;
const MESSAGES = 200;
const PICTURE_PACKETS = 69;
const PACKETS_PER_ROW = 23;
const SQUARE = 26;
const GAP = 6;
const SECONDS_PER_MESSAGE = 0.09;
const REST_SECONDS = 5;
const MEASURED: Record<string, { scans: number; pictures: number }> = {
  "1": { scans: 199, pictures: 91 },
  "5": { scans: 191, pictures: 3 },
};

// A random number generator that gives the same numbers every time.
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// For each message, which of its packets were dropped.
function dropsFor(packets: number, loss: number, seed: number): boolean[][] {
  const random = seeded(seed);
  return Array.from({ length: MESSAGES }, () => Array.from({ length: packets }, () => random() < loss));
}

function squares(left: number, top: number, dropped: boolean[]): string {
  return dropped
    .map((isDropped, index) => {
      const x = left + (index % PACKETS_PER_ROW) * (SQUARE + GAP);
      const y = top + Math.floor(index / PACKETS_PER_ROW) * (SQUARE + GAP);
      return `<rect x="${x}" y="${y}" width="${SQUARE}" height="${SQUARE}" rx="4" fill="${isDropped ? RED : TEAL}" opacity="${isDropped ? 1 : 0.55}"/>`;
    })
    .join("");
}

export default class Packets extends Visual {
  protected build(figure: Figure): void {
    const percent = this.getAttribute("loss") ?? "1";
    const measured = MEASURED[percent];
    if (!measured) throw new Error(`The packets figure has no measurement for a loss of ${percent}%.`);
    const loss = Number(percent) / 100;
    const scans = dropsFor(1, loss, 7);
    const pictures = dropsFor(PICTURE_PACKETS, loss, 11);
    const arrivedBy = (drops: boolean[][]) => {
      let arrived = 0;
      return drops.map((dropped) => (arrived += dropped.some(Boolean) ? 0 : 1));
    };
    const scansArrived = arrivedBy(scans);
    const picturesArrived = arrivedBy(pictures);

    const box = figure.flatBox();
    const playSeconds = MESSAGES * SECONDS_PER_MESSAGE;
    playLoop(this, figure, [0], playSeconds + REST_SECONDS, (time) => {
      const sent = Math.min(MESSAGES, Math.floor(time / SECONDS_PER_MESSAGE) + 1);
      const scan = scans[sent - 1];
      const picture = pictures[sent - 1];
      const verdict = (dropped: boolean[]) =>
        dropped.some(Boolean)
          ? `<tspan fill="${RED}" font-weight="600">lost</tspan>`
          : `<tspan fill="${TEAL}" font-weight="600">arrived</tspan>`;
      const count = (x: number, arrived: number) =>
        `<text x="${x}" y="270" font-size="40" font-weight="600" fill="${DARK}">${arrived}</text>` +
        `<text x="${x}" y="300" font-size="22" fill="${SMALL_TEXT}">arrived, of ${sent} sent</text>`;
      box.innerHTML = svg(
        WIDTH,
        HEIGHT,
        `<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>` +
          `<text x="60" y="50" font-size="24" fill="${DARK}">a scan: 1 packet</text>` +
          `<text x="60" y="82" font-size="22" fill="${SMALL_TEXT}">scan ${sent}: ${verdict(scan)}</text>` +
          squares(60, 104, scan) +
          count(60, scansArrived[sent - 1]) +
          `<text x="300" y="50" font-size="24" fill="${DARK}">a picture: 69 packets</text>` +
          `<text x="300" y="82" font-size="22" fill="${SMALL_TEXT}">picture ${sent}: ${verdict(picture)}</text>` +
          squares(300, 104, picture) +
          count(300, picturesArrived[sent - 1]),
      );
    });
    figure.caption(
      `Each square is a packet, and a red one was dropped. ${percent}% of packets are dropped, each by chance. ` +
        `These drops are made at random on this page. On the course's robot, ${measured.scans} of 200 scans and ` +
        `${measured.pictures} of 200 pictures arrived.`,
    );
  }
}
