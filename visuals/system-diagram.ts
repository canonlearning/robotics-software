// The course's robot as a set of services: one box for each service, and
// one arrow for each kind of data that moves between two of them. The
// boxes sit around the room, because the loop of arrows closes through it.
//
//   ::visual{name="system-diagram"}
//       the whole diagram, then a walk along the data: each service in
//       turn is shown with its arrows while the rest goes faint
//   ::visual{name="system-diagram" mark="planner"}
//   ::visual{name="system-diagram" mark="lidar localization"}
//       the whole diagram with one or more services marked, and no walk
//
// `mark` holds names from: wheels, lidar, map, localization, planner,
// controller, task.
//
// The boxes, the arrows, and how often each arrow carries data are those
// of the robot in code/. The small gray name in a box is the program that
// is responsible for it there.

import { cssColor, evenSteps, palette, svg, textAt, Visual, type Figure } from "canon";
import {
  arrowDrawing, arrowHeads, BLUE, boxDrawing, BRASS, DARK, group, MUTED, RED, SMALL_TEXT, TEAL,
  type Arrow, type Box,
} from "./parts/diagram.ts";
import { goalDrawing, robotDrawing, roomDrawing, START, type RoomPlace } from "./parts/room.ts";

const WIDTH = 1600;
const HEIGHT = 980;
const ROOM: RoomPlace = { left: 590, top: 600, scale: 84 };

type ServiceName = "wheels" | "lidar" | "map" | "localization" | "planner" | "controller" | "task";

const SERVICES: Record<ServiceName, Box> = {
  wheels: { title: "Wheels", covers: "turn at a set speed", program: "sim", color: DARK, x: 1180, y: 700 },
  lidar: { title: "Lidar", covers: "360 distances", program: "sim", color: RED, x: 100, y: 700 },
  map: { title: "Map", covers: "the room, drawn ahead", program: "map_server", color: MUTED, x: 100, y: 30 },
  localization: { title: "Localization", covers: "where the robot is", program: "amcl", color: BLUE, x: 100, y: 260 },
  planner: { title: "Planner", covers: "a path to the goal", program: "planner_server", color: TEAL, x: 640, y: 260 },
  controller: { title: "Controller", covers: "the speed to drive at", program: "controller_server", color: BRASS, x: 1180, y: 260 },
  task: { title: "Task", covers: "what to do next", program: "bt_navigator", color: DARK, x: 640, y: 30 },
};

// The room is at both ends of the loop, so an arrow can start or end there.
const ARROWS: Arrow<ServiceName | "room">[] = [
  { from: "wheels", to: "room", points: [[1178, 765], [1014, 765]], color: DARK, label: "motion", labelAt: [1096, 748], anchor: "middle", physical: true },
  { from: "room", to: "lidar", points: [[586, 765], [424, 765]], color: RED, label: "light", labelAt: [505, 748], anchor: "middle", physical: true },
  { from: "lidar", to: "localization", points: [[180, 698], [180, 394]], color: RED, label: "scan", rate: "10 a second", labelAt: [196, 540], anchor: "start" },
  { from: "wheels", to: "localization", points: [[1250, 698], [1250, 500], [340, 500], [340, 394]], color: DARK, label: "wheel turns, 50 a second", labelAt: [795, 484], anchor: "middle" },
  { from: "map", to: "localization", points: [[180, 160], [180, 256]], color: MUTED, label: "map", labelAt: [164, 222], anchor: "end" },
  { from: "map", to: "planner", points: [[420, 95], [540, 95], [540, 295], [636, 295]], color: MUTED, label: "map", labelAt: [480, 80], anchor: "middle" },
  { from: "localization", to: "planner", points: [[420, 350], [636, 350]], color: BLUE, label: "pose", labelAt: [500, 382], anchor: "middle" },
  { from: "planner", to: "controller", points: [[960, 325], [1176, 325]], color: TEAL, label: "path", rate: "1 a second", labelAt: [1068, 278], anchor: "middle" },
  { from: "localization", to: "controller", points: [[260, 258], [260, 205], [1340, 205], [1340, 256]], color: BLUE, label: "pose", labelAt: [1100, 190], anchor: "middle" },
  { from: "controller", to: "wheels", points: [[1420, 390], [1420, 696]], color: BRASS, label: "speed", rate: "20 a second", labelAt: [1436, 540], anchor: "start" },
  { from: "task", to: "planner", points: [[800, 160], [800, 256]], color: DARK, label: "goal", labelAt: [816, 190], anchor: "start" },
];

// The walk along the data. Each step shows one service with the arrows
// into and out of it, and `null` shows the whole diagram.
const WALK: { service: ServiceName | null; caption: string }[] = [
  {
    service: null,
    caption: "The robot's services. Each box is a service and each solid arrow is an interface.",
  },
  {
    service: "task",
    caption: "A person gives the task service a goal, and it passes the goal to the planner.",
  },
  {
    service: "lidar",
    caption: "The lidar sends out light and times its return. It sends a scan of 360 distances, 10 times a second.",
  },
  {
    service: "localization",
    caption: "The localization service takes the scans, the wheel turns, and the map, and sends the robot's pose.",
  },
  {
    service: "planner",
    caption: "The planner takes the pose, the goal, and the map, and sends a path, 1 time a second.",
  },
  {
    service: "controller",
    caption: "The controller takes the path and the pose, and sends a speed, 20 times a second.",
  },
  {
    service: "wheels",
    caption: "The wheels turn at that speed and report how far they turned. The robot moves, so the next scan is different.",
  },
  {
    service: null,
    caption:
      "The data goes around a loop, and the room is part of it. Each box is a service, each solid arrow is an interface, and the dashed arrows are light and motion in the room.",
  },
];
const SECONDS_PER_STEP = 4;

export default class SystemDiagram extends Visual {
  protected build(figure: Figure): void {
    const marked = (this.getAttribute("mark") ?? "").split(" ").filter((name) => name !== "") as ServiceName[];
    for (const name of marked) {
      if (!(name in SERVICES)) throw new Error(`The system diagram has no service named "${name}".`);
    }
    const box = figure.flatBox();

    if (marked.length > 0) {
      const titles = marked.map((name) => SERVICES[name].title.toLowerCase());
      box.innerHTML = svg(WIDTH, HEIGHT, drawing(marked));
      figure.caption(
        marked.length === 1
          ? `The robot's services, with the ${titles[0]} service marked.`
          : `The robot's services, with the ${titles.slice(0, -1).join(", ")}, and ${titles.at(-1)} services marked.`,
      );
      return;
    }

    // The walk runs by itself and rests on the whole diagram. On a slide
    // it waits at each step for the teacher.
    const lastStep = WALK.length - 1;
    const show = (step: number) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawing(WALK[step].service === null ? [] : [WALK[step].service]));
      figure.caption(WALK[step].caption);
    };
    const timeline = figure.timeline(evenSteps(WALK.length, SECONDS_PER_STEP));
    let shownStep = -1;
    let lastTick: number | undefined;
    let frameRequest = 0;
    const tick = (now: number) => {
      const seconds = lastTick === undefined ? 0 : (now - lastTick) / 1000;
      lastTick = now;
      const time = timeline.advance(seconds);
      const step = Math.min(Math.floor(time / SECONDS_PER_STEP), lastStep);
      if (step !== shownStep) {
        shownStep = step;
        show(step);
      }
      frameRequest = requestAnimationFrame(tick);
    };
    frameRequest = requestAnimationFrame(tick);
    figure.onPrint(() => show(lastStep));
    figure.onDispose(() => cancelAnimationFrame(frameRequest));
  }
}

// The whole diagram. The services in `marked`, and the arrows into and out
// of them, are drawn in full and everything else is faint. With none
// marked, everything is drawn in full.
function drawing(marked: ServiceName[]): string {
  const isMarked = (name: ServiceName | "room") => name !== "room" && marked.includes(name);
  const parts: string[] = [
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="14" fill="${cssColor(palette.background)}"/>`,
    arrowHeads(),
    roomDrawing(ROOM),
    goalDrawing(ROOM),
    robotDrawing(ROOM, START[0], START[1], 0),
    textAt(ROOM.left + 210, ROOM.top + 336 + 36, "the room", { size: 28, fill: SMALL_TEXT }),
  ];
  for (const arrow of ARROWS) {
    const faint = marked.length > 0 && !isMarked(arrow.from) && !isMarked(arrow.to);
    parts.push(group(arrowDrawing(arrow), faint));
  }
  for (const [name, service] of Object.entries(SERVICES)) {
    parts.push(group(boxDrawing(service), marked.length > 0 && !isMarked(name as ServiceName)));
  }
  return parts.join("");
}
