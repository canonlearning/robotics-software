// The services of a robot arm that picks bottles off a moving belt, for
// the practice problem "An arm at a belt". This robot is made up for the
// problem: it is not the robot in code/.
//
//   ::visual{name="arm-diagram"}
//       the six services and the arrows between them
//   ::visual{name="arm-diagram" arrows="none"}
//       the six services alone, for a reader who is about to draw the arrows

import { cssColor, palette, svg, textAt, Visual, type Figure } from "canon";
import {
  arrowDrawing, arrowHeads, BLUE, boxDrawing, BRASS, DARK, MUTED, RED, SMALL_TEXT, TEAL,
  type Arrow, type Box,
} from "./parts/diagram.ts";

const WIDTH = 1600;
const HEIGHT = 880;

type ServiceName = "camera" | "finder" | "task" | "planner" | "controller" | "joints";

const SERVICES: Record<ServiceName, Box> = {
  camera: { title: "Camera", covers: "pictures of the belt", color: RED, x: 100, y: 640 },
  finder: { title: "Bottle finder", covers: "where each bottle is", color: BLUE, x: 100, y: 260 },
  task: { title: "Task", covers: "which bottle is next", color: DARK, x: 640, y: 30 },
  planner: { title: "Planner", covers: "a motion to the bottle", color: TEAL, x: 640, y: 260 },
  controller: { title: "Controller", covers: "a speed for each joint", color: BRASS, x: 1180, y: 260 },
  joints: { title: "Joints", covers: "motors and angle sensors", color: DARK, x: 1180, y: 640 },
};

// The belt is at both ends of the loop, so an arrow can start or end there.
const ARROWS: Arrow<ServiceName | "belt">[] = [
  { from: "joints", to: "belt", points: [[1178, 705], [1014, 705]], color: DARK, label: "motion", labelAt: [1096, 688], anchor: "middle", physical: true },
  { from: "belt", to: "camera", points: [[586, 705], [424, 705]], color: RED, label: "light", labelAt: [505, 688], anchor: "middle", physical: true },
  { from: "camera", to: "finder", points: [[180, 638], [180, 394]], color: RED, label: "picture", labelAt: [196, 520], anchor: "start" },
  { from: "finder", to: "task", points: [[260, 258], [260, 95], [636, 95]], color: BLUE, label: "bottle positions", labelAt: [448, 80], anchor: "middle" },
  { from: "task", to: "planner", points: [[800, 160], [800, 256]], color: DARK, label: "the bottle to pick", labelAt: [816, 218], anchor: "start" },
  { from: "planner", to: "controller", points: [[960, 325], [1176, 325]], color: TEAL, label: "motion", labelAt: [1068, 308], anchor: "middle" },
  { from: "controller", to: "joints", points: [[1420, 390], [1420, 636]], color: BRASS, label: "joint speeds", labelAt: [1404, 560], anchor: "end" },
  // The joint angles go to two services, along one line that splits.
  { from: "joints", to: "controller", points: [[1230, 638], [1230, 394]], color: DARK, label: "", labelAt: [0, 0], anchor: "start" },
  { from: "joints", to: "planner", points: [[1230, 638], [1230, 480], [800, 480], [800, 394]], color: DARK, label: "joint angles", labelAt: [1010, 464], anchor: "middle" },
];

// The belt from above: a gray band with four bottles on it.
const BELT = { x: 590, y: 640, width: 420, height: 130 };
const BOTTLES: [number, number, number][] = [
  [640, 668, -20], [760, 720, 35], [850, 672, 80], [950, 716, -50],
];

export default class ArmDiagram extends Visual {
  protected build(figure: Figure): void {
    const withArrows = this.getAttribute("arrows") !== "none";
    figure.flatBox().innerHTML = svg(WIDTH, HEIGHT, drawing(withArrows));
    figure.caption(
      withArrows
        ? "Each box is a service and each solid arrow is an interface. " +
            "The dashed arrows are motion and light at the belt, which are not data."
        : "The arm's six services, without the arrows between them. " +
            "The gray band is the belt, seen from above, with four bottles on it.",
    );
  }
}

function drawing(withArrows: boolean): string {
  const parts: string[] = [
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="14" fill="${cssColor(palette.background)}"/>`,
    arrowHeads(),
    beltDrawing(),
  ];
  if (withArrows) parts.push(...ARROWS.map(arrowDrawing));
  parts.push(...Object.values(SERVICES).map(boxDrawing));
  return parts.join("");
}

function beltDrawing(): string {
  const bottles = BOTTLES.map(
    ([x, y, turn]) =>
      `<rect x="${x - 22}" y="${y - 9}" width="44" height="18" rx="8" fill="#fbfaf7" stroke="${MUTED}"` +
      ` stroke-width="2" transform="rotate(${turn} ${x} ${y})"/>`,
  );
  return (
    `<rect x="${BELT.x}" y="${BELT.y}" width="${BELT.width}" height="${BELT.height}" fill="#cfccc4"/>` +
    bottles.join("") +
    textAt(BELT.x + BELT.width / 2, BELT.y + BELT.height + 40, "the belt", { size: 28, fill: SMALL_TEXT })
  );
}
