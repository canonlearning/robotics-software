// Three recorded runs of the course's robot to the same goal, for the
// practice problem "Two programs send the wheels a speed". In two of them
// a second program starts publishing a speed of zero on /cmd_vel 8 seconds
// in. The runs are played together in one room, with each robot's speed
// drawn under it. The figure plays by itself and starts again.
//
//   ::visual{name="two-commanders"}
//
// The recording is data/two-commanders.json, made by running the robot in
// code/ with code/connecting/second_commander.py. Nothing here is
// simulated in the browser.

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import runs from "./data/two-commanders.json";
import { BLUE, DARK, MUTED, RED, SMALL_TEXT } from "./parts/diagram.ts";
import { playLoop } from "./parts/loop.ts";
import { goalDrawing, inRoom, robotDrawing, roomDrawing, type RoomPlace } from "./parts/room.ts";

const WIDTH = 1040;
const ROOM: RoomPlace = { left: 120, top: 20, scale: 160 };
const ROOM_BOTTOM = 20 + 4 * 160;
const CHART = { left: 120, top: ROOM_BOTTOM + 70, width: 800, height: 150 };
const HEIGHT = CHART.top + CHART.height + 70;

const LAST_TIME = 60; // seconds of the runs that are shown
const TOP_SPEED = 0.2; // meters a second, the top of the chart
const PLAYBACK_SPEED = 5; // seconds of the run for each second on the page
const REST_SECONDS = 4;
const SPEED_WINDOW = 1; // seconds over which a speed is averaged

type Frame = (typeof runs.alone)[number];
const RUNS: { frames: Frame[]; color: string; name: string }[] = [
  { frames: runs.alone, color: MUTED, name: "no second program" },
  { frames: runs.barely, color: DARK, name: "second program, one run" },
  { frames: runs.crawled, color: BLUE, name: "second program, another run" },
];

// The robot's speed at each recorded moment, in meters a second.
function speedsOf(frames: Frame[]): [number, number][] {
  return frames.map((frame, index) => {
    let earlier = index;
    while (earlier > 0 && frame.time - frames[earlier].time < SPEED_WINDOW) earlier--;
    let distance = 0;
    for (let at = earlier + 1; at <= index; at++) {
      distance += Math.hypot(
        frames[at].truePose[0] - frames[at - 1].truePose[0],
        frames[at].truePose[1] - frames[at - 1].truePose[1],
      );
    }
    const seconds = frame.time - frames[earlier].time;
    return [frame.time, seconds > 0 ? distance / seconds : 0];
  });
}
const SPEEDS = RUNS.map((run) => speedsOf(run.frames));

const chartX = (seconds: number) => CHART.left + (seconds / LAST_TIME) * CHART.width;
const chartY = (speed: number) => CHART.top + CHART.height - (Math.min(speed, TOP_SPEED) / TOP_SPEED) * CHART.height;

function drawingAt(time: number): string {
  const parts = [
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`,
    roomDrawing(ROOM),
    goalDrawing(ROOM),
  ];

  // The chart's frame.
  for (const speed of [0, 0.1, 0.2]) {
    parts.push(
      `<line x1="${CHART.left}" y1="${chartY(speed)}" x2="${CHART.left + CHART.width}" y2="${chartY(speed)}" stroke="${cssColor(palette.grid)}" stroke-width="2"/>` +
        `<text x="${CHART.left - 12}" y="${chartY(speed) + 7}" font-size="20" text-anchor="end" fill="${SMALL_TEXT}">${speed.toFixed(1)}</text>`,
    );
  }
  for (let seconds = 0; seconds <= LAST_TIME; seconds += 10) {
    parts.push(`<text x="${chartX(seconds)}" y="${CHART.top + CHART.height + 28}" font-size="20" text-anchor="middle" fill="${SMALL_TEXT}">${seconds} s</text>`);
  }
  parts.push(
    `<text x="${CHART.left}" y="${CHART.top - 16}" font-size="22" fill="${SMALL_TEXT}">speed of the robot, in meters a second</text>` +
      `<line x1="${chartX(runs.secondStart)}" y1="${CHART.top - 6}" x2="${chartX(runs.secondStart)}" y2="${CHART.top + CHART.height}" stroke="${RED}" stroke-width="2" stroke-dasharray="6 5"/>` +
      `<text x="${chartX(runs.secondStart) + 8}" y="${CHART.top + CHART.height + 54}" font-size="20" fill="${RED}" text-anchor="start">the second program is started</text>`,
  );

  RUNS.forEach((run, index) => {
    const shown = run.frames.filter((frame) => frame.time <= time);
    if (shown.length === 0) return;
    const trail = shown.map((frame) => inRoom(ROOM, frame.truePose[0], frame.truePose[1]).join(",")).join(" ");
    const [x, y, heading] = shown[shown.length - 1].truePose;
    const speeds = SPEEDS[index].filter(([seconds]) => seconds <= time);
    const line = speeds.map(([seconds, speed]) => `${chartX(seconds)},${chartY(speed)}`).join(" ");
    parts.push(
      `<polyline points="${trail}" fill="none" stroke="${run.color}" stroke-width="4" opacity="0.6"/>` +
        robotDrawing(ROOM, x, y, heading, run.color) +
        `<polyline points="${line}" fill="none" stroke="${run.color}" stroke-width="3.5" stroke-linejoin="round"/>`,
    );
  });
  return parts.join("");
}

export default class TwoCommanders extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    const playSeconds = LAST_TIME / PLAYBACK_SPEED;
    playLoop(this, figure, [0], playSeconds + REST_SECONDS, (pageTime) => {
      const time = Math.min(pageTime * PLAYBACK_SPEED, LAST_TIME);
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(time));
      figure.readout(`<i>time</i> <b>${time.toFixed(0)} s</b>`);
    });
    figure.caption(
      `Three recorded runs to the same goal. The <span style="color:${MUTED}">gray robot</span> has only its controller. ` +
        `For the dark robot and the <span style="color:${BLUE}">blue robot</span>, a second program is started at 8 s and sends a speed of zero. ` +
        `The dark robot loses a tenth of its speed. The blue robot crawls for 18 seconds and then drives on. ` +
        `The runs are played at ${PLAYBACK_SPEED} times their speed.`,
    );
  }
}
