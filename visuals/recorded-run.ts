// Plays one recorded run of the course's robot, seen from above: the robot
// drives from its corner of the room to the goal. What each service
// produced during the run is drawn in that service's color.
//
//   ::visual{name="recorded-run"}
//
// The recording is data/room-run.json, made by running the robot in code/.
// Nothing here is simulated in the browser.

import { cssColor, palette, svg, textAt, Visual, type Figure } from "canon";
import run from "./data/room-run.json";
import { GOAL, goalDrawing, inRoom, ROBOT_RADIUS, robotDrawing, roomDrawing, type RoomPlace } from "./parts/room.ts";

const WIDTH = 1040;
const HEIGHT = 880;
const ROOM: RoomPlace = { left: 20, top: 20, scale: 200 };

const PLAYBACK_SPEED = 3; // seconds of the run for each second on the page
const DEGREES_PER_RAY = 3; // the recording keeps one lidar ray in three

const DARK = cssColor(palette.dark);
const BLUE = cssColor(palette.blue);
const RED = cssColor(palette.red);
const TEAL = cssColor(palette.teal);

type Frame = (typeof run.frames)[number];
const LAST_TIME = run.frames[run.frames.length - 1].time;

export default class RecordedRun extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    const shown = { scan: true, estimate: true, path: true };
    let time = 0;
    let lastTick: number | undefined;
    let frameRequest = 0;

    const draw = () => {
      const frame = frameAt(time);
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(frame, time, shown));
      figure.readout(
        `<i>time</i> <b>${frame.time.toFixed(0)} s</b> &nbsp; ` +
          `<i>driven</i> <b>${distanceDriven(time).toFixed(1)} m</b> &nbsp; ` +
          `<i>forward</i> <b>${frame.command[0].toFixed(2)} m/s</b> &nbsp; ` +
          `<i>estimate off by</i> <b>${(100 * estimateError(frame)).toFixed(0)} cm</b>`,
      );
    };

    // The run plays once and then rests on its last moment.
    const tick = (now: number) => {
      const seconds = lastTick === undefined ? 0 : (now - lastTick) / 1000;
      lastTick = now;
      time = Math.min(time + seconds * PLAYBACK_SPEED, LAST_TIME);
      draw();
      if (time < LAST_TIME) frameRequest = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frameRequest);
      time = 0;
      lastTick = undefined;
      frameRequest = requestAnimationFrame(tick);
    };

    figure.button("Replay", play);
    figure.toggle("Lidar", true, (on) => { shown.scan = on; draw(); });
    figure.toggle("Localization", true, (on) => { shown.estimate = on; draw(); });
    figure.toggle("Planner", true, (on) => { shown.path = on; draw(); });
    figure.caption(
      `The dark disc is the robot and the dark line is where it has been. ` +
        `<span style="color:${RED}">Red dots</span> are what the lidar measured, ` +
        `the <span style="color:${BLUE}">blue ring</span> is where the localization service says the robot is, ` +
        `and the <span style="color:${TEAL}">dashed line</span> is the planner's path to the goal. ` +
        `The run is played at ${PLAYBACK_SPEED} times its speed.`,
    );
    figure.onPrint(() => { time = LAST_TIME; draw(); });
    figure.onDispose(() => cancelAnimationFrame(frameRequest));
    play();
  }
}

function drawingAt(frame: Frame, time: number, shown: { scan: boolean; estimate: boolean; path: boolean }): string {
  const [x, y, heading] = frame.truePose;
  const parts: string[] = [
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`,
    roomDrawing(ROOM),
    goalDrawing(ROOM),
    textAt(inRoom(ROOM, ...GOAL)[0], inRoom(ROOM, ...GOAL)[1] + 50, "goal", { size: 26, fill: TEAL }),
  ];

  // Where the robot has been so far.
  const trail = run.frames
    .filter((earlier) => earlier.time <= time)
    .map((earlier) => inRoom(ROOM, earlier.truePose[0], earlier.truePose[1]).join(","));
  parts.push(`<polyline points="${trail.join(" ")}" fill="none" stroke="${DARK}" stroke-width="4"/>`);

  if (shown.path) {
    const plan = run.plans.filter((made) => made.time <= time).at(-1);
    if (plan) {
      const points = plan.path.map(([pathX, pathY]) => inRoom(ROOM, pathX, pathY).join(","));
      parts.push(
        `<polyline points="${points.join(" ")}" fill="none" stroke="${TEAL}" stroke-width="4" stroke-dasharray="12 9"/>`,
      );
    }
  }

  if (shown.scan) {
    frame.scan.forEach((distance, ray) => {
      if (distance === 0) return; // nothing within the lidar's range
      const angle = heading + (ray * DEGREES_PER_RAY * Math.PI) / 180;
      const [hitX, hitY] = inRoom(ROOM, x - 0.032 * Math.cos(heading) + distance * Math.cos(angle),
        y - 0.032 * Math.sin(heading) + distance * Math.sin(angle));
      parts.push(`<circle cx="${hitX.toFixed(1)}" cy="${hitY.toFixed(1)}" r="4" fill="${RED}"/>`);
    });
  }

  if (shown.estimate) {
    const [estimateX, estimateY] = inRoom(ROOM, frame.estimate[0], frame.estimate[1]);
    parts.push(
      `<circle cx="${estimateX}" cy="${estimateY}" r="${ROBOT_RADIUS * ROOM.scale + 9}" fill="none"` +
        ` stroke="${BLUE}" stroke-width="4"/>`,
    );
  }

  parts.push(robotDrawing(ROOM, x, y, heading));
  return parts.join("");
}

// The recorded moment nearest to `time`.
function frameAt(time: number): Frame {
  let nearest = run.frames[0];
  for (const frame of run.frames) {
    if (Math.abs(frame.time - time) < Math.abs(nearest.time - time)) nearest = frame;
  }
  return nearest;
}

// How far the robot has driven by `time`, in meters.
function distanceDriven(time: number): number {
  let distance = 0;
  for (let index = 1; index < run.frames.length && run.frames[index].time <= time; index++) {
    const [x, y] = run.frames[index].truePose;
    const [earlierX, earlierY] = run.frames[index - 1].truePose;
    distance += Math.hypot(x - earlierX, y - earlierY);
  }
  return distance;
}

// The distance between where the robot is and where it is said to be.
function estimateError(frame: Frame): number {
  return Math.hypot(frame.estimate[0] - frame.truePose[0], frame.estimate[1] - frame.truePose[1]);
}
