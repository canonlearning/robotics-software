// A situation at a terminal, shown one step at a time: a picture above and
// the terminal below. Each step adds the commands that were typed and what
// was printed, and draws the picture as things now stand. The visuals for
// git, Linux, and the command line are all built on this.

import { cssColor, palette, svg, type Figure } from "canon";
import { TERMINAL_HEIGHT, terminalDrawing, type Line } from "./terminal.ts";

export const WIDTH = 1040;
const MARGIN = 20;

// One step: the lines it adds to the terminal, what the picture shows
// after it, and what happened, in a sentence or two.
export type Step<Picture> = { lines: Line[]; picture: Picture; caption: string };

// `draw` returns the picture as SVG, `pictureHeight` units tall. It is
// also given the picture of the step before, so that it can mark what
// changed.
export function showSteps<Picture>(
  figure: Figure,
  steps: Step<Picture>[],
  pictureHeight: number,
  draw: (picture: Picture, earlier: Picture | undefined) => string,
): void {
  const height = pictureHeight + TERMINAL_HEIGHT + MARGIN;
  const box = figure.flatBox();
  figure.steps(steps.length, (stepNumber) => {
    const step = steps[stepNumber];
    const earlierLines = steps.slice(0, stepNumber).flatMap((earlier) => earlier.lines);
    box.innerHTML = svg(
      WIDTH,
      height,
      `<rect width="${WIDTH}" height="${height}" rx="10" fill="${cssColor(palette.background)}"/>` +
        draw(step.picture, steps[stepNumber - 1]?.picture) +
        terminalDrawing(MARGIN, pictureHeight, WIDTH - 2 * MARGIN, [...earlierLines, ...step.lines], earlierLines.length),
    );
    figure.caption(step.caption);
  });
}

// The case named on the visual's ::visual line, out of `cases`.
export function chosenCase<Case>(visual: HTMLElement, cases: Record<string, Case>): Case {
  const name = visual.getAttribute("case") ?? "";
  if (!(name in cases)) throw new Error(`This visual has no case named "${name}".`);
  return cases[name];
}
