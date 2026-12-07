// How old each scan is when a slow service uses it, under three history
// settings. The lines are drawn one after another as the 12 seconds of
// each run go by, and then the figure starts again.
//
//   ::visual{name="scan-age"}
//
// Measured in the course container with code/connecting/scan_talker.py
// (10 scans a second) and scan_listener.py (0.25 s to use a scan), for 12
// seconds each. A point is [seconds since the start, age in seconds].

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import { BRASS, DARK, MUTED, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { playLoop } from "./parts/loop.ts";

type Point = [number, number];

const KEEP_ALL: Point[] = [
  [0.5, 0.38], [0.7, 0.54], [1.0, 0.69], [1.2, 0.85], [1.5, 1.0], [1.7, 1.16], [2.0, 1.31], [2.2, 1.47],
  [2.5, 1.62], [2.7, 1.78], [3.0, 1.93], [3.3, 2.08], [3.5, 2.24], [3.8, 2.39], [4.0, 2.55], [4.3, 2.7],
  [4.5, 2.85], [4.8, 3.0], [5.0, 3.16], [5.3, 3.31], [5.5, 3.47], [5.8, 3.63], [6.1, 3.79], [6.3, 3.95],
  [6.6, 4.1], [6.8, 4.25], [7.1, 4.4], [7.3, 4.56], [7.6, 4.72], [7.8, 4.87], [8.1, 5.02], [8.3, 5.18],
  [8.6, 5.34], [8.9, 5.49], [9.1, 5.64], [9.4, 5.8], [9.6, 5.95], [9.9, 6.11], [10.1, 6.26], [10.4, 6.41],
  [10.6, 6.56], [10.9, 6.71], [11.1, 6.87], [11.4, 7.02], [11.6, 7.18], [11.9, 7.33],
];
const KEEP_10: Point[] = [
  [0.2, 0.09], [0.4, 0.25], [0.7, 0.4], [1.0, 0.56], [1.2, 0.71], [1.5, 0.86], [1.7, 0.92], [2.0, 0.97],
  [2.2, 0.93], [2.5, 0.98], [2.7, 0.93], [3.0, 0.99], [3.2, 0.94], [3.5, 1.0], [3.7, 0.96], [4.0, 0.91],
  [4.3, 0.96], [4.5, 0.91], [4.8, 0.97], [5.0, 0.92], [5.3, 0.98], [5.5, 0.93], [5.8, 0.99], [6.0, 0.94],
  [6.3, 1.0], [6.5, 0.95], [6.8, 0.9], [7.1, 0.96], [7.3, 0.91], [7.6, 0.97], [7.8, 0.93], [8.1, 0.98],
  [8.3, 0.94], [8.6, 0.99], [8.8, 0.94], [9.1, 1.0], [9.3, 0.95], [9.6, 0.91], [9.9, 0.96], [10.1, 0.92],
  [10.4, 0.97], [10.6, 0.92], [10.9, 0.97], [11.1, 0.93], [11.4, 0.99], [11.6, 0.94], [11.9, 1.0],
];
const KEEP_1: Point[] = [
  [0.1, 0.0], [0.4, 0.06], [0.6, 0.0], [0.9, 0.06], [1.1, 0.01], [1.4, 0.07], [1.6, 0.02], [1.9, 0.08],
  [2.1, 0.03], [2.4, 0.09], [2.6, 0.05], [2.9, 0.0], [3.2, 0.06], [3.4, 0.01], [3.7, 0.07], [3.9, 0.02],
  [4.2, 0.08], [4.4, 0.03], [4.7, 0.09], [4.9, 0.04], [5.2, 0.1], [5.5, 0.05], [5.7, 0.0], [6.0, 0.06],
  [6.2, 0.01], [6.5, 0.06], [6.7, 0.02], [7.0, 0.07], [7.2, 0.03], [7.5, 0.09], [7.7, 0.04], [8.0, 0.09],
  [8.3, 0.05], [8.5, 0.0], [8.8, 0.06], [9.0, 0.01], [9.3, 0.06], [9.5, 0.02], [9.8, 0.07], [10.0, 0.03],
  [10.3, 0.09], [10.5, 0.04], [10.8, 0.1], [11.1, 0.05], [11.3, 0.0], [11.6, 0.06], [11.8, 0.02],
];

const SETTINGS = [
  {
    points: KEEP_ALL,
    color: RED,
    label: "keep every scan",
    end: "7.3 s old",
    labelShift: 0,
  },
  {
    points: KEEP_10,
    color: BRASS,
    label: "keep the last 10",
    end: "1.0 s old",
    labelShift: -40,
  },
  {
    points: KEEP_1,
    color: TEAL,
    label: "keep only the newest",
    end: "under 0.1 s old",
    labelShift: -16,
  },
];

const WIDTH = 1040;
const HEIGHT = 470;
const LEFT = 90;
const BOTTOM = 400;
const UNITS_PER_SECOND = 62; // across: seconds since the start
const UNITS_PER_AGE = 44; // up: age in seconds

const across = (seconds: number) => LEFT + seconds * UNITS_PER_SECOND;
const up = (age: number) => BOTTOM - age * UNITS_PER_AGE;

const SECONDS_PER_LINE = 3.5; // on the page, to draw the 12 seconds of one run
const REST_SECONDS = 5; // the finished chart stays this long

// The chart `time` seconds after the figure starts.
function drawingAt(time: number): string {
  const parts = [`<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`];
  for (let age = 0; age <= 8; age += 2) {
    parts.push(
      `<line x1="${LEFT}" y1="${up(age)}" x2="${across(12)}" y2="${up(age)}" stroke="${cssColor(palette.grid)}" stroke-width="2"/>` +
        `<text x="${LEFT - 14}" y="${up(age) + 8}" font-size="22" text-anchor="end" fill="${SMALL_TEXT}">${age} s</text>`,
    );
  }
  for (let seconds = 0; seconds <= 12; seconds += 2) {
    parts.push(`<text x="${across(seconds)}" y="${BOTTOM + 32}" font-size="22" text-anchor="middle" fill="${SMALL_TEXT}">${seconds} s</text>`);
  }
  parts.push(
    `<text x="${LEFT}" y="34" font-size="22" fill="${SMALL_TEXT}">age of the scan being used</text>` +
      `<text x="${across(12)}" y="${BOTTOM + 62}" font-size="22" text-anchor="end" fill="${SMALL_TEXT}">time since the service started</text>` +
      `<line x1="${LEFT}" y1="${BOTTOM}" x2="${across(12)}" y2="${BOTTOM}" stroke="${MUTED}" stroke-width="2"/>`,
  );
  SETTINGS.forEach((setting, index) => {
    // How far into its run this line has been drawn, in seconds of the run.
    const reached = ((time - index * SECONDS_PER_LINE) / SECONDS_PER_LINE) * 12;
    const drawn = setting.points.filter(([seconds]) => seconds <= reached);
    if (drawn.length === 0) return;
    const path = drawn.map(([seconds, age]) => `${across(seconds)},${up(age)}`).join(" ");
    const [lastSeconds, lastAge] = drawn[drawn.length - 1];
    const isFinished = drawn.length === setting.points.length;
    const shift = isFinished ? setting.labelShift : 0;
    parts.push(
      `<polyline points="${path}" fill="none" stroke="${setting.color}" stroke-width="4" stroke-linejoin="round"/>` +
        `<circle cx="${across(lastSeconds)}" cy="${up(lastAge)}" r="6" fill="${setting.color}"/>` +
        `<text x="${across(lastSeconds) + 14}" y="${up(lastAge) - 6 + shift}" font-size="24" font-weight="600" fill="${setting.color}">` +
        `${isFinished ? setting.end : lastAge.toFixed(1) + " s old"}</text>` +
        (isFinished
          ? `<text x="${across(lastSeconds) + 14}" y="${up(lastAge) + 20 + shift}" font-size="20" fill="${DARK}">${setting.label}</text>`
          : ""),
    );
  });
  return parts.join("");
}

export default class ScanAge extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    const stepStartTimes = SETTINGS.map((_, index) => index * SECONDS_PER_LINE);
    playLoop(this, figure, stepStartTimes, SETTINGS.length * SECONDS_PER_LINE + REST_SECONDS, (time) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(time));
    });
    figure.caption(
      "A scan arrives every 0.1 s and the service takes 0.25 s to use one. Each line is one run of 12 seconds: " +
        "the age of each scan at the moment the service used it, with every scan kept, the last 10 kept, and only the newest kept.",
    );
  }
}
