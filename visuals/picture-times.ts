// What went wrong on Ingenuity's sixth flight, as six pictures from its
// camera. Made for a slide: it is a flat drawing with large type.
//
// The steps: six pictures with their times, navigation's check of each
// one, the lost picture, the wrong times after it, the errors navigation
// then sees, and what the helicopter did.
//
// The account is from the post by the helicopter's chief pilot, "Surviving
// an In-Flight Anomaly: What Happened on Ingenuity's Sixth Flight" (NASA,
// 2021). It does not say how wrong the times were, so the drawing does not
// show a number for them.
//
//   ::visual{name="picture-times"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const LAST_STEP = 5;

const CAPTIONS = [
  "The camera sends 30 pictures a second, each with the time it was taken.",
  "Navigation checks each picture against where the helicopter was at that time.",
  "54 seconds into flight 6, one picture is lost.",
  "Every picture after it arrives with the wrong time.",
  "Each of them now looks like an error, and navigation corrects for it.",
  "The helicopter tilts more than 20 degrees, back and forth.",
];

const PICTURES = 6;
const LOST = 2; // the third picture is the one that is lost
const FRAME = { width: 190, height: 150, top: 70, left: 95, gap: 240 };
// The rocks in a picture, as places in the frame. The ground moves left by
// SHIFT from each picture to the next, because the helicopter flies on.
const ROCKS: [number, number, number][] = [[60, 50, 13], [150, 100, 9], [230, 40, 11], [310, 110, 14], [400, 60, 9]];
const SHIFT = 42;

export default class PictureTimes extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(LAST_STEP + 1, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}

function drawingAt(step: number): string {
  const parts: string[] = [];
  parts.push(textAt(FRAME.left, 48, "pictures from the camera", { size: 30, fill: ink.muted, anchor: "start" }));
  if (step >= 1) {
    parts.push(textAt(FRAME.left, 348, "navigation's check", { size: 30, fill: ink.muted, anchor: "start", isNew: step === 1 }));
  }

  for (let index = 0; index < PICTURES; index++) {
    const x = FRAME.left + index * FRAME.gap;
    const middle = x + FRAME.width / 2;
    const isLost = step >= 2 && index === LOST;
    const isLate = step >= 3 && index > LOST;

    parts.push(pictureDrawing(x, index, isLost));
    if (isLost) {
      parts.push(textAt(middle, 262, "lost", { size: 34, fill: ink.red, bold: true, isNew: step === 2 }));
      continue;
    }
    parts.push(
      isLate
        ? textAt(middle, 262, "wrong time", { size: 34, fill: ink.red, bold: true, isNew: step === 3 })
        : textAt(middle, 262, `time ${index + 1}`, { size: 34 }),
    );

    if (step >= 1) {
      const isOff = step >= 4 && index > LOST;
      // Until step 4 the check of a late picture is not yet shown as failed.
      if (isLate && !isOff) continue;
      parts.push(
        isOff
          ? textAt(middle, 410, "does not fit", { size: 34, fill: ink.red, bold: true, isNew: step === 4 })
          : textAt(middle, 410, "fits", { size: 34, fill: ink.blue, bold: true, isNew: step === 1 }),
      );
    }
  }

  if (step === LAST_STEP) parts.push(swingDrawing());
  parts.push(textAt(WIDTH / 2, HEIGHT - 35, CAPTIONS[step], { size: 38, isNew: true }));
  return parts.join("");
}

// One picture: a frame with the rocks that are in view. A lost picture is
// faint, with a red line through it.
function pictureDrawing(x: number, index: number, isLost: boolean): string {
  const { width, height, top } = FRAME;
  const rocks = ROCKS.map(([rockX, rockY, size]) => {
    const inFrame = rockX - index * SHIFT;
    if (inFrame < size || inFrame > width - size) return "";
    return `<circle cx="${x + inFrame}" cy="${top + rockY}" r="${size}" fill="${isLost ? ink.faint : ink.muted}"/>`;
  });
  return (
    `<rect x="${x}" y="${top}" width="${width}" height="${height}" rx="8" fill="${ink.wash}"` +
    ` stroke="${isLost ? ink.faint : ink.text}" stroke-width="4"/>` +
    rocks.join("") +
    (isLost
      ? `<line class="new" x1="${x}" y1="${top + height}" x2="${x + width}" y2="${top}" stroke="${ink.red}" stroke-width="6"/>`
      : "")
  );
}

// The helicopter seen from the side, tilted one way, level, and the other
// way: a body, two legs, and a rotor.
function swingDrawing(): string {
  const helicopter = (x: number, tilt: number, color: string) =>
    `<g class="new" transform="rotate(${tilt} ${x} 560)" stroke="${color}" stroke-width="6" stroke-linecap="round" fill="none">` +
    `<line x1="${x - 95}" y1="500" x2="${x + 95}" y2="500"/>` +
    `<line x1="${x}" y1="500" x2="${x}" y2="535"/>` +
    `<rect x="${x - 28}" y="535" width="56" height="46" rx="8" fill="white"/>` +
    `<line x1="${x - 20}" y1="581" x2="${x - 44}" y2="625"/>` +
    `<line x1="${x + 20}" y1="581" x2="${x + 44}" y2="625"/>` +
    `</g>`;
  return (
    helicopter(520, -22, ink.red) +
    helicopter(800, 0, ink.faint) +
    helicopter(1080, 22, ink.red) +
    textAt(520, 690, "20°", { size: 34, fill: ink.red, bold: true, isNew: true }) +
    textAt(1080, 690, "20°", { size: 34, fill: ink.red, bold: true, isNew: true })
  );
}
