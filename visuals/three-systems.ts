// The same four decisions as three systems made them, for a slide: LCM on
// MIT's car in 2007, DDS, and Zenoh, the two that ROS 2 runs on. One row is
// added at each step.
//
// LCM's column is from the LCM paper (Huang, Olson, and Moore, 2010). The
// other two are as the reading "Connecting the services" gives them.
//
//   ::visual{name="three-systems"}

import { ink, svg, textAt, Visual, type Figure } from "canon";

const WIDTH = 1600;
const HEIGHT = 780;
const COLUMNS = ["LCM, 2007", "DDS", "Zenoh"];
const ROWS: { question: string; answers: string[]; caption: string }[] = [
  {
    question: "Two sides, two definitions",
    answers: ["checked by a hash", "checked by its name", "not checked"],
    caption: "LCM and DDS check the definition. None of the three checks what a number means.",
  },
  {
    question: "Finding the sender",
    answers: ["send to everyone", "every pair, by itself", "through a router"],
    caption: "Sending to everyone works on one wired network. Pairs grow with the square of the programs.",
  },
  {
    question: "A lost message",
    answers: ["dropped", "set for each topic", "set for each topic"],
    caption: "The car's team chose once, for every message. ROS 2 asks for each topic.",
  },
  {
    question: "A program in the middle",
    answers: ["none", "none", "the router"],
    caption: "ROS 2 added Zenoh in 2023 for networks that block discovery. Its router has to stay up.",
  },
];
const LEFT = 540;
const COLUMN_WIDTH = 350;
const TOP = 200;
const ROW_HEIGHT = 128;

function drawingAt(step: number): string {
  const parts: string[] = [];
  COLUMNS.forEach((name, column) => {
    parts.push(textAt(LEFT + column * COLUMN_WIDTH + COLUMN_WIDTH / 2, 100, name, { size: 44, bold: true }));
  });
  parts.push(`<line x1="50" y1="140" x2="${WIDTH - 30}" y2="140" stroke="${ink.text}" stroke-width="3"/>`);
  ROWS.slice(0, step + 1).forEach((row, index) => {
    const y = TOP + index * ROW_HEIGHT + 30;
    const isNew = index === step;
    parts.push(textAt(50, y, row.question, { size: 36, fill: ink.muted, anchor: "start", isNew }));
    row.answers.forEach((answer, column) => {
      const differs = row.answers.some((other) => other !== answer);
      parts.push(
        textAt(LEFT + column * COLUMN_WIDTH + COLUMN_WIDTH / 2, y, answer, {
          size: 38,
          fill: differs && column === 0 ? ink.red : differs ? ink.blue : ink.text,
          isNew,
        }),
      );
    });
    parts.push(`<line x1="50" y1="${y + 56}" x2="${WIDTH - 30}" y2="${y + 56}" stroke="${ink.faint}" stroke-width="2"/>`);
  });
  parts.push(textAt(WIDTH / 2, HEIGHT - 28, ROWS[step].caption, { size: 38, isNew: true }));
  return parts.join("");
}

export default class ThreeSystems extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    figure.steps(ROWS.length, (step) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(step));
    });
  }
}
