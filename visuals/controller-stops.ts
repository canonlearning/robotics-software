// Two recorded runs of the course's robot in which the controller stops
// sending speeds 7 seconds in, for the practice problem "The controller
// stops". In one run the wheels stop when no speed has come for 0.5 s. In
// the other they keep the last speed they were given.
//
//   ::visual{name="controller-stops"}
//       both runs, played together in one room
//   ::visual{name="controller-stops" show="moment"}
//       one still picture: the moment the controller stops
//
// The recording is data/controller-stops.json, made by running the robot
// in code/ and freezing its controller, planner, and task programs 7 s
// after it starts to move. The run without the limit starts the simulator
// with command_timeout:=1000.0. Nothing here is simulated in the browser.

import { cssColor, palette, svg, textAt, Visual, type Figure } from "canon";
import runs from "./data/controller-stops.json";
import { GOAL, goalDrawing, inRoom, robotDrawing, roomDrawing, type RoomPlace } from "./parts/room.ts";

const WIDTH = 1040;
const HEIGHT = 840;
const ROOM: RoomPlace = { left: 20, top: 20, scale: 200 };

const PLAYBACK_SPEED = 3; // seconds of the run for each second on the page

const DARK = cssColor(palette.dark);
const BLUE = cssColor(palette.blue);
const RED = cssColor(palette.red);
const TEAL = cssColor(palette.teal);

type Frame = (typeof runs.withLimit)[number];
const LAST_TIME = runs.withLimit[runs.withLimit.length - 1].time;

export default class ControllerStops extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();

    if (this.getAttribute("show") === "moment") {
      const [x, y, heading] = frameAt(runs.withoutLimit, runs.stopTime).truePose;
      box.innerHTML = svg(WIDTH, HEIGHT, background() + roomUpTo(runs.stopTime) + robotDrawing(ROOM, x, y, heading));
      figure.caption(caption());
      return;
    }

    let time = 0;
    let lastTick: number | undefined;
    let frameRequest = 0;

    const draw = () => {
      box.innerHTML = svg(WIDTH, HEIGHT, background() + roomUpTo(time) + twoRobotsAt(time));
      const sinceStop = Math.max(0, time - runs.stopTime);
      figure.readout(
        `<i>since the last speed</i> <b>${sinceStop.toFixed(1)} s</b> &nbsp; ` +
          `<i>driven since then</i> &nbsp; A <b>${drivenSince(runs.withoutLimit, time).toFixed(2)} m</b> &nbsp; ` +
          `<span style="color:${BLUE}">B</span> <b>${drivenSince(runs.withLimit, time).toFixed(2)} m</b>`,
      );
    };

    // The runs play once and then rest on their last moment.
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
    figure.caption(
      `${caption()} After that moment the dark robot is version A, and the ` +
        `<span style="color:${BLUE}">blue robot</span> is version B. ` +
        `The runs are played at ${PLAYBACK_SPEED} times their speed.`,
    );
    figure.onPrint(() => { time = LAST_TIME; draw(); });
    figure.onDispose(() => cancelAnimationFrame(frameRequest));
    play();
  }
}

function caption(): string {
  return (
    `The dark disc is the robot and the dark line is where it has been. ` +
    `The <span style="color:${TEAL}">dashed line</span> is the last path the planner made, ` +
    `and the <span style="color:${RED}">red ring</span> is where the robot was when the controller stopped.`
  );
}

function background(): string {
  return `<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`;
}

// The room, the planner's last path, and where the robot has been up to
// `time`. After the controller stops, this is the trail of version A,
// which is the one that keeps moving.
function roomUpTo(time: number): string {
  const parts: string[] = [
    roomDrawing(ROOM),
    goalDrawing(ROOM),
    textAt(inRoom(ROOM, ...GOAL)[0], inRoom(ROOM, ...GOAL)[1] + 50, "goal", { size: 26, fill: TEAL }),
  ];

  const path = runs.path.map(([x, y]) => inRoom(ROOM, x, y).join(","));
  parts.push(
    `<polyline points="${path.join(" ")}" fill="none" stroke="${TEAL}" stroke-width="4" stroke-dasharray="12 9"/>`,
  );

  const trail = runs.withoutLimit
    .filter((frame) => frame.time <= time)
    .map((frame) => inRoom(ROOM, frame.truePose[0], frame.truePose[1]).join(","));
  parts.push(`<polyline points="${trail.join(" ")}" fill="none" stroke="${DARK}" stroke-width="4"/>`);

  if (time >= runs.stopTime) {
    const [x, y] = frameAt(runs.withoutLimit, runs.stopTime).truePose;
    const [stopX, stopY] = inRoom(ROOM, x, y);
    parts.push(`<circle cx="${stopX}" cy="${stopY}" r="34" fill="none" stroke="${RED}" stroke-width="4"/>`);
  }
  return parts.join("");
}

// The robot of each version at `time`. Until the controller stops they are
// in the same place, so one robot is drawn.
function twoRobotsAt(time: number): string {
  const [x, y, heading] = frameAt(runs.withoutLimit, time).truePose;
  if (time < runs.stopTime) return robotDrawing(ROOM, x, y, heading);

  const [limitX, limitY, limitHeading] = frameAt(runs.withLimit, time).truePose;
  const [labelAX, labelAY] = inRoom(ROOM, x + 0.24, y - 0.05);
  const [labelBX, labelBY] = inRoom(ROOM, limitX + 0.24, limitY - 0.05);
  return (
    robotDrawing(ROOM, limitX, limitY, limitHeading, BLUE) +
    textAt(labelBX, labelBY, "B", { size: 32, bold: true, fill: BLUE }) +
    robotDrawing(ROOM, x, y, heading) +
    (Math.hypot(x - limitX, y - limitY) > 0.4 ? textAt(labelAX, labelAY, "A", { size: 32, bold: true, fill: DARK }) : "")
  );
}

// The recorded moment nearest to `time`.
function frameAt(frames: Frame[], time: number): Frame {
  let nearest = frames[0];
  for (const frame of frames) {
    if (Math.abs(frame.time - time) < Math.abs(nearest.time - time)) nearest = frame;
  }
  return nearest;
}

// How far the robot has driven between the controller's stop and `time`,
// in meters.
function drivenSince(frames: Frame[], time: number): number {
  let distance = 0;
  for (let index = 1; index < frames.length && frames[index].time <= time; index++) {
    if (frames[index].time <= runs.stopTime) continue;
    const [x, y] = frames[index].truePose;
    const [earlierX, earlierY] = frames[index - 1].truePose;
    distance += Math.hypot(x - earlierX, y - earlierY);
  }
  return distance;
}
