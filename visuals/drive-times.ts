// How long the course's robot takes to cross its room at four top speeds.
// Made for a slide: it is a flat drawing with large type.
//
// The steps: one bar for each speed, in the order the class tries them.
//
// The times were measured once, on one laptop (an Apple Silicon Mac), by
// setting desired_linear_vel in code/robot/nav2.yaml and running
// `python3 robot/goal.py 3.8 0.0`. Another laptop gives other times.
//
//   ::visual{name="drive-times"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const UNITS_PER_SECOND = 24;
const LEFT = 420; // where the bars start

const DRIVES = [
  { speed: "0.2 m/s", seconds: 41, color: ink.muted },
  { speed: "0.4 m/s", seconds: 26, color: ink.blue },
  { speed: "1.0 m/s", seconds: 24, color: ink.blue },
  { speed: "3.0 m/s", seconds: 36, color: ink.red },
];

const CAPTIONS = [
  "At the top speed the robot came with, the drive takes 41 seconds.",
  "Twice the top speed does not halve the time.",
  "Five times the top speed saves 2 more seconds.",
  "At 15 times the top speed, the drive is slower than at twice.",
];

export default class DriveTimes extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(DRIVES.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}

function drawingAt(step: number): string {
  const parts = [textAt(LEFT - 40, 70, "top speed", { size: 30, fill: ink.muted, anchor: "end" })];
  parts.push(textAt(LEFT, 70, "time to cross the room", { size: 30, fill: ink.muted, anchor: "start" }));
  DRIVES.slice(0, step + 1).forEach((drive, index) => {
    const y = 120 + index * 130;
    const width = drive.seconds * UNITS_PER_SECOND;
    const isNew = index === step;
    parts.push(textAt(LEFT - 40, y + 58, drive.speed, { size: 44, anchor: "end", isNew }));
    parts.push(
      `<rect${isNew ? ' class="new"' : ""} x="${LEFT}" y="${y}" width="${width}" height="86" rx="8" fill="${drive.color}"/>`,
    );
    parts.push(textAt(LEFT + width + 24, y + 58, `${drive.seconds} s`, { size: 44, bold: true, anchor: "start", isNew }));
  });
  parts.push(textAt(WIDTH / 2, HEIGHT - 50, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}
