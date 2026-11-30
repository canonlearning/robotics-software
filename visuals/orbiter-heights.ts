// How close Mars Climate Orbiter came to Mars in 1999, against the plan.
// Made for a slide: it is a flat drawing with large type.
//
// The steps: the planned height, the lowest height the spacecraft could
// survive, the height it came in at, and the cause.
//
// The heights, 226 km, 80 km, and 57 km, and the factor of 4.45 are from
// the Mars Climate Orbiter Mishap Investigation Board Phase I Report
// (NASA, 1999).
//
//   ::visual{name="orbiter-heights"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const LAST_STEP = 3;

const SURFACE_Y = 590; // where the top of Mars is drawn
const UNITS_PER_KM = 2.2;

const CAPTIONS = [
  "The plan: pass 226 km above Mars.",
  "Below 80 km, the spacecraft would not survive.",
  "It came in at about 57 km.",
  "Every small push from its thrusters had counted as 4.45 times less than it was.",
];

// A height above Mars, shown from the step `from`.
const HEIGHTS = [
  { km: 226, words: "planned", color: ink.blue, from: 0 },
  { km: 80, words: "lowest it could survive", color: ink.text, from: 1 },
  { km: 57, words: "where it came in", color: ink.red, from: 2 },
];

export default class OrbiterHeights extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(LAST_STEP + 1, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}

function drawingAt(step: number): string {
  const parts: string[] = [
    // Mars: the top of a large disc.
    `<clipPath id="orbiter-ground"><rect x="0" y="0" width="${WIDTH}" height="690"/></clipPath>`,
    `<circle cx="${WIDTH / 2}" cy="${SURFACE_Y + 2600}" r="2600" fill="#e3c9b8" clip-path="url(#orbiter-ground)"/>`,
    textAt(WIDTH / 2, 660, "Mars", { size: 36, fill: ink.text }),
  ];

  for (const height of HEIGHTS) {
    if (step < height.from) continue;
    const y = SURFACE_Y - height.km * UNITS_PER_KM;
    const isNew = step === height.from;
    parts.push(
      `<line x1="120" y1="${y}" x2="1000" y2="${y}" stroke="${height.color}" stroke-width="5"` +
        ` stroke-dasharray="16 12"${isNew ? ' class="new"' : ""}/>`,
    );
    parts.push(textAt(1030, y + 14, `${height.km} km`, { size: 44, fill: height.color, anchor: "start", bold: true, isNew }));
    parts.push(textAt(1230, y + 12, height.words, { size: 34, fill: ink.muted, anchor: "start", isNew }));
  }

  if (step === LAST_STEP) {
    parts.push(textAt(560, 210, "written in pound-force seconds", { size: 40, isNew: true }));
    parts.push(textAt(560, 270, "read as newton-seconds", { size: 40, isNew: true }));
    parts.push(textAt(560, 335, "1 pound-force = 4.45 newtons", { size: 34, fill: ink.muted, isNew: true }));
  }

  parts.push(textAt(WIDTH / 2, HEIGHT - 35, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}
