// The software of Ingenuity, NASA's Mars helicopter, drawn one job at a
// time: its sensors and rotors first, and then the services between them.
// Made for a slide: it is a flat drawing with large type.
//
// The steps: the sensors and the rotors, the sensors' rates, navigation,
// guidance, control, the mode commander, and the loop through Mars.
//
// The services, their names, and their rates are from Grip et al., "Flight
// Control System for NASA's Mars Helicopter" (AIAA 2019).
//
//   ::visual{name="heli-services"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const LAST_STEP = 6;

const CAPTIONS = [
  "Sensors on one side and rotors on the other. The software goes between them.",
  "Sense: three sensors, each at its own rate.",
  "Estimate: navigation works out where the helicopter is and how it is moving.",
  "Plan: guidance turns the waypoints into a path to follow.",
  "Control: 500 commands to the rotors each second.",
  "Decide: the mode commander says when to take off, fly, and land.",
  "The rotors move the helicopter, so the sensors read something new.",
];

// A box appears at the step `from`. `job` is the small word above it.
type Box = { title: string; detail: string; job: string; x: number; y: number; width: number; height: number; from: number };

const SENSORS: Box[] = [
  { title: "Motion sensor", detail: "500 a second", job: "sense", x: 40, y: 80, width: 320, height: 100, from: 0 },
  { title: "Laser", detail: "height, 50 a second", job: "", x: 40, y: 210, width: 320, height: 100, from: 0 },
  { title: "Camera", detail: "30 pictures a second", job: "", x: 40, y: 340, width: 320, height: 100, from: 0 },
];
const NAVIGATION: Box = { title: "Navigation", detail: "where it is", job: "estimate", x: 450, y: 200, width: 320, height: 120, from: 2 };
const GUIDANCE: Box = { title: "Guidance", detail: "the path to follow", job: "plan", x: 860, y: 200, width: 320, height: 120, from: 3 };
const CONTROL: Box = { title: "Control", detail: "500 a second", job: "control", x: 1270, y: 200, width: 290, height: 120, from: 4 };
const COMMANDER: Box = { title: "Mode commander", detail: "take off, fly, land", job: "decide", x: 860, y: 50, width: 320, height: 100, from: 5 };
const ROTORS: Box = { title: "Rotors", detail: "", job: "", x: 1270, y: 540, width: 290, height: 100, from: 0 };

// An arrow through `points`, with its words at `labelAt`.
type Arrow = { points: [number, number][]; label: string; labelAt: [number, number]; from: number; dashed?: boolean };

const ARROWS: Arrow[] = [
  { points: [[360, 130], [405, 130], [405, 235], [446, 235]], label: "", labelAt: [0, 0], from: 2 },
  { points: [[360, 260], [446, 260]], label: "", labelAt: [0, 0], from: 2 },
  { points: [[360, 390], [405, 390], [405, 285], [446, 285]], label: "", labelAt: [0, 0], from: 2 },
  { points: [[770, 260], [856, 260]], label: "", labelAt: [0, 0], from: 3 },
  { points: [[1180, 260], [1266, 260]], label: "", labelAt: [0, 0], from: 4 },
  { points: [[610, 320], [610, 440], [1340, 440], [1340, 324]], label: "where it is and how it is moving", labelAt: [975, 425], from: 4 },
  { points: [[1490, 320], [1490, 536]], label: "commands", labelAt: [1474, 500], from: 4 },
  { points: [[1020, 150], [1020, 196]], label: "", labelAt: [0, 0], from: 5 },
  { points: [[1266, 590], [1184, 590]], label: "", labelAt: [0, 0], from: 6, dashed: true },
  { points: [[446, 590], [200, 590], [200, 444]], label: "", labelAt: [0, 0], from: 6, dashed: true },
];

export default class HeliServices extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(LAST_STEP + 1, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}

function drawingAt(step: number): string {
  const parts: string[] = [arrowHeads()];

  for (const arrow of ARROWS) {
    if (step >= arrow.from) parts.push(arrowDrawing(arrow, step === arrow.from));
  }
  for (const box of [...SENSORS, NAVIGATION, GUIDANCE, CONTROL, COMMANDER, ROTORS]) {
    if (step >= box.from) parts.push(boxDrawing(box, step));
  }

  // Until the first service is drawn, a question mark stands in for all
  // of them.
  if (step <= 1) parts.push(textAt(815, 330, "?", { size: 220, fill: ink.faint, bold: true }));

  // Mars is the part of the loop that is not software.
  if (step === LAST_STEP) {
    parts.push(`<rect class="new" x="450" y="550" width="730" height="80" rx="12" fill="${ink.wash}" stroke="${ink.faint}" stroke-width="3"/>`);
    parts.push(textAt(815, 602, "Mars: the air and the ground", { size: 34, fill: ink.text, isNew: true }));
  }

  parts.push(textAt(WIDTH / 2, HEIGHT - 35, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}

// A box is blue at the step that adds it. A sensor's rate is added at
// step 1, so the sensors are blue then.
function boxDrawing(box: Box, step: number): string {
  const isSensor = SENSORS.includes(box);
  const isNew = step === box.from && step > 0;
  const color = isNew || (isSensor && step === 1) ? ink.blue : ink.text;
  const showDetail = box.detail !== "" && (!isSensor || step >= 1);
  const middle = box.x + box.width / 2;
  const titleY = box.y + (showDetail ? box.height / 2 - 6 : box.height / 2 + 13);
  return (
    `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="14" fill="white"` +
    ` stroke="${color}" stroke-width="4"${isNew ? ' class="new"' : ""}/>` +
    textAt(middle, titleY, box.title, { size: 36, bold: true, isNew }) +
    (showDetail
      ? textAt(middle, titleY + 38, box.detail, { size: 30, fill: ink.muted, isNew: isNew || (isSensor && step === 1) })
      : "") +
    (box.job !== "" && step >= Math.max(box.from, 1)
      ? textAt(box.x, box.y - 14, box.job, { size: 30, fill: color, anchor: "start", isNew: isNew || (isSensor && step === 1) })
      : "")
  );
}

function arrowDrawing(arrow: Arrow, isNew: boolean): string {
  const path = "M" + arrow.points.map(([x, y]) => `${x},${y}`).join(" L");
  const color = isNew ? ink.blue : ink.text;
  return (
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="4"` +
    (arrow.dashed ? ' stroke-dasharray="14 10"' : "") +
    ` marker-end="url(#heli-head-${isNew ? "new" : "old"})"${isNew ? ' class="new"' : ""}/>` +
    (arrow.label !== ""
      ? textAt(arrow.labelAt[0], arrow.labelAt[1], arrow.label, {
          size: 30, fill: ink.muted, anchor: arrow.labelAt[0] > 1400 ? "end" : "middle", isNew,
        })
      : "")
  );
}

function arrowHeads(): string {
  const head = (name: string, color: string) =>
    `<marker id="heli-head-${name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5"` +
    ` orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
  return `<defs>${head("old", ink.text)}${head("new", ink.blue)}</defs>`;
}
