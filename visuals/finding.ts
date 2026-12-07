// Three ways for the readers of a topic to find its publisher: a list
// written by hand, a broker, and discovery. The three are drawn one under
// another, with scans moving along the arrows. The figure plays by itself.
//
//   ::visual{name="finding"}

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import { DARK, MUTED, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { playLoop } from "./parts/loop.ts";

const WIDTH = 1040;
const ROW_HEIGHT = 292;
const HEIGHT = 3 * ROW_HEIGHT + 10;
const PAPER = "#fbfaf7";

const LIDAR = { x: 60, width: 190, height: 56 };
const BROKER = { x: 425, width: 190, height: 56 };
const READER = { x: 770, width: 210, height: 44 };
const READER_NAMES = ["localization", "planner", "controller"];
const READERS_TOP = 70; // below the top of a row
const READER_GAP = 14;
const MIDDLE = READERS_TOP + READER.height + READER_GAP + READER.height / 2; // of the middle reader

const SECONDS_PER_ROW = 4; // a row appears, and then the next
const SECONDS_PER_TRIP = 1.6; // a scan going from the lidar to a reader
const LOOP_SECONDS = 3 * SECONDS_PER_ROW + 8 * SECONDS_PER_TRIP;

type Point = [number, number];

const readerMiddle = (index: number) => READERS_TOP + index * (READER.height + READER_GAP) + READER.height / 2;
const lidarOut: Point = [LIDAR.x + LIDAR.width + 4, MIDDLE];
const brokerIn: Point = [BROKER.x - 4, MIDDLE];
const brokerOut: Point = [BROKER.x + BROKER.width + 4, MIDDLE];
const readerIn = (index: number): Point => [READER.x - 4, readerMiddle(index)];

function box(x: number, middle: number, width: number, height: number, name: string, color: string): string {
  return (
    `<rect x="${x}" y="${middle - height / 2}" width="${width}" height="${height}" rx="10" fill="${PAPER}" stroke="${color}" stroke-width="3"/>` +
    `<text x="${x + width / 2}" y="${middle + 8}" font-size="24" text-anchor="middle" fill="${DARK}">${name}</text>`
  );
}

function line(from: Point, to: Point): string {
  return `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${RED}" stroke-width="2.5" opacity="0.45"/>`;
}

// A scan that is `part` of the way along the points, from 0 to 1.
function scanOn(points: Point[], part: number): string {
  const lengths = points.slice(1).map((point, index) => Math.hypot(point[0] - points[index][0], point[1] - points[index][1]));
  let left = part * lengths.reduce((sum, length) => sum + length, 0);
  for (let index = 0; index < lengths.length; index++) {
    if (left <= lengths[index] || index === lengths.length - 1) {
      const along = Math.min(left / lengths[index], 1);
      const x = points[index][0] + along * (points[index + 1][0] - points[index][0]);
      const y = points[index][1] + along * (points[index + 1][1] - points[index][1]);
      return `<circle cx="${x}" cy="${y}" r="8" fill="${RED}"/>`;
    }
    left -= lengths[index];
  }
  return "";
}

// Two programs telling each other what topics they have. The dashes move.
function exchange(path: string, time: number): string {
  return `<path d="${path}" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="7 6" stroke-dashoffset="${-time * 18}"/>`;
}

function programs(withBroker: boolean): string {
  return (
    box(LIDAR.x, MIDDLE, LIDAR.width, LIDAR.height, "lidar", RED) +
    (withBroker ? box(BROKER.x, MIDDLE, BROKER.width, BROKER.height, "broker", TEAL) : "") +
    READER_NAMES.map((name, index) => box(READER.x, readerMiddle(index), READER.width, READER.height, name, DARK)).join("")
  );
}

const ROWS: { title: string; note: string; drawing: (time: number) => string }[] = [
  {
    title: "A list written by hand",
    note: "each program is given the address of every program it talks to",
    drawing: (time) => {
      const part = (time / SECONDS_PER_TRIP) % 1;
      return (
        READER_NAMES.map((_, index) => line(lidarOut, readerIn(index)) + scanOn([lidarOut, readerIn(index)], part)).join("") +
        programs(false)
      );
    },
  },
  {
    title: "A broker (MQTT)",
    note: "every program is given one address, the broker's, and every scan passes through it",
    drawing: (time) => {
      const part = (time / SECONDS_PER_TRIP) % 1;
      return (
        line(lidarOut, brokerIn) +
        READER_NAMES.map((_, index) => line(brokerOut, readerIn(index))).join("") +
        (part < 0.5
          ? scanOn([lidarOut, brokerIn], part * 2)
          : READER_NAMES.map((_, index) => scanOn([brokerOut, readerIn(index)], part * 2 - 1)).join("")) +
        programs(true)
      );
    },
  },
  {
    title: "Discovery (DDS)",
    note: "no program is given an address: every pair exchanges its list of topics (dashed), 6 pairs here",
    drawing: (time) => {
      const part = (time / SECONDS_PER_TRIP) % 1;
      const right = READER.x + READER.width + 6;
      const pairs = [
        ...READER_NAMES.map((_, index) => `M${lidarOut[0]},${MIDDLE - 14} L${READER.x - 4},${readerMiddle(index) - 14}`),
        `M${right},${readerMiddle(0)} h20 V${readerMiddle(1) - 6} h-20`,
        `M${right},${readerMiddle(1) + 6} h20 V${readerMiddle(2)} h-20`,
        `M${right},${readerMiddle(0) - 10} h44 V${readerMiddle(2) + 10} h-44`,
      ];
      return (
        pairs.map((path) => exchange(path, time)).join("") +
        READER_NAMES.map((_, index) => line(lidarOut, readerIn(index)) + scanOn([lidarOut, readerIn(index)], part)).join("") +
        programs(false)
      );
    },
  },
];

function drawingAt(time: number): string {
  const parts = [`<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`];
  ROWS.forEach((row, index) => {
    const since = time - index * SECONDS_PER_ROW;
    if (since < 0) return;
    const top = index * ROW_HEIGHT;
    parts.push(
      `<g transform="translate(0 ${top})" opacity="${Math.min(1, since / 0.5)}">` +
        (index > 0 ? `<line x1="40" y1="4" x2="${WIDTH - 40}" y2="4" stroke="${cssColor(palette.grid)}" stroke-width="2"/>` : "") +
        `<text x="60" y="40" font-size="26" font-weight="600" fill="${DARK}">${row.title}</text>` +
        `<text x="60" y="${ROW_HEIGHT - 16}" font-size="21" fill="${SMALL_TEXT}">${row.note}</text>` +
        row.drawing(time) +
        `</g>`,
    );
  });
  return parts.join("");
}

export default class Finding extends Visual {
  protected build(figure: Figure): void {
    const flatBox = figure.flatBox();
    const stepStartTimes = ROWS.map((_, index) => index * SECONDS_PER_ROW);
    playLoop(this, figure, stepStartTimes, LOOP_SECONDS, (time) => {
      flatBox.innerHTML = svg(WIDTH, HEIGHT, drawingAt(time));
    });
    figure.caption(
      "A red dot is one scan. With a list or with discovery the scan goes straight from the lidar to each reader. " +
        "With a broker it goes through a program in the middle, and when that program stops, every topic stops.",
    );
  }
}
