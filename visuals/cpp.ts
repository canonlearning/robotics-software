// A first C++ program, shown one command at a time: a picture above and
// the terminal below. The picture is the build (each source file compiled
// and the pieces linked into a program) or the program's memory while it
// runs.
//
//   ::visual{name="cpp"}
//
// What is printed was copied from g++ 13.3 on Ubuntu 24.04, building the
// three files shown.

import { Visual, type Figure } from "canon";
import { arrowHeads, BLUE, BRASS, DARK, MUTED, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { showSteps, type Step } from "./parts/steps.ts";
import { command } from "./parts/terminal.ts";

const PAPER = "#fbfaf7";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';
const PICTURE_HEIGHT = 330;
const HEAD = `marker-end="url(#head-${MUTED.slice(1)})"`;

// --- The build -------------------------------------------------------------

// How far the build got. "missing" is a build that was not given
// drive.cpp, and "old" is a program built before drive.cpp was changed.
type Build = { build: "not built" | "missing" | "built" | "old" };

function box(x: number, y: number, width: number, height: number, name: string, color: string, options: { faint?: boolean; dashed?: boolean; under?: string } = {}): string {
  return (
    `<g opacity="${options.faint ? 0.3 : 1}">` +
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="10" fill="${PAPER}" stroke="${color}" stroke-width="3"` +
    `${options.dashed ? ' stroke-dasharray="9 7"' : ""}/>` +
    `<text x="${x + width / 2}" y="${y + height / 2 + 8}" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${name}</text>` +
    (options.under
      ? `<text x="${x + width / 2}" y="${y + height + 28}" font-size="20" text-anchor="middle" fill="${color === DARK ? SMALL_TEXT : color}">${options.under}</text>`
      : "") +
    `</g>`
  );
}

function arrow(fromX: number, fromY: number, toX: number, toY: number, label: string, faint: boolean): string {
  return (
    `<g opacity="${faint ? 0.3 : 1}">` +
    `<line x1="${fromX}" y1="${fromY}" x2="${toX}" y2="${toY}" stroke="${MUTED}" stroke-width="3" ${HEAD}/>` +
    `<text x="${(fromX + toX) / 2}" y="${Math.min(fromY, toY) - 12}" font-size="20" text-anchor="middle" fill="${SMALL_TEXT}">${label}</text>` +
    `</g>`
  );
}

function buildDrawing({ build }: Build): string {
  const nothingYet = build === "not built";
  const noDrive = nothingYet || build === "missing";
  const program =
    build === "missing"
      ? box(760, 122, 220, 70, "robot", RED, { dashed: true, under: "limit was not found" })
      : build === "old"
        ? box(760, 122, 220, 70, "robot", BRASS, { under: "built before the change" })
        : box(760, 122, 220, 70, "robot", nothingYet ? DARK : TEAL, { faint: nothingYet, under: nothingYet ? "" : "the program" });
  return (
    arrowHeads() +
    box(50, 60, 210, 56, "main.cpp", DARK, { under: "includes drive.h" }) +
    box(50, 196, 210, 56, "drive.cpp", build === "old" ? BRASS : DARK, {
      under: build === "missing" ? "not given to g++" : build === "old" ? "changed" : "includes drive.h",
    }) +
    arrow(268, 88, 412, 88, "compile", nothingYet) +
    arrow(268, 224, 412, 224, "compile", noDrive) +
    box(420, 60, 170, 56, "main.o", DARK, { faint: nothingYet }) +
    box(420, 196, 170, 56, "drive.o", DARK, { faint: noDrive }) +
    arrow(598, 96, 752, 140, "link", nothingYet) +
    arrow(598, 216, 752, 176, "", noDrive) +
    program
  );
}

// --- The memory of the running program -----------------------------------

// The variable speed in main, and what limit has: a copy with a value of
// its own, or a reference, which is another name for main's variable.
type Memory = { inMain: string; inLimit: string | "reference" };

function memoryDrawing(memory: Memory): string {
  const frame = (x: number, name: string) =>
    `<rect x="${x}" y="70" width="340" height="190" rx="14" fill="none" stroke="${MUTED}" stroke-width="2"/>` +
    `<text x="${x + 20}" y="104" font-size="22" fill="${SMALL_TEXT}">inside <tspan ${MONO} fill="${DARK}">${name}</tspan></text>`;
  const cell = (x: number, value: string, color: string) =>
    `<text x="${x}" y="172" font-size="22" fill="${DARK}" ${MONO}>speed</text>` +
    `<rect x="${x + 90}" y="138" width="130" height="56" rx="9" fill="${PAPER}" stroke="${color}" stroke-width="3"/>` +
    `<text x="${x + 155}" y="174" font-size="24" text-anchor="middle" fill="${DARK}" ${MONO}>${value}</text>`;

  const isReference = memory.inLimit === "reference";
  return (
    arrowHeads() +
    frame(110, "main") +
    cell(150, memory.inMain, isReference ? BLUE : DARK) +
    frame(590, "limit") +
    (isReference
      ? `<text x="800" y="172" font-size="22" fill="${DARK}" ${MONO}>speed</text>` +
        `<line x1="790" y1="165" x2="382" y2="165" stroke="${BLUE}" stroke-width="3" marker-end="url(#head-${BLUE.slice(1)})"/>` +
        `<text x="560" y="296" font-size="20" text-anchor="middle" fill="${BLUE}">another name for the same variable</text>`
      : cell(640, memory.inLimit, BRASS) +
        `<line x1="378" y1="165" x2="632" y2="165" stroke="${MUTED}" stroke-width="3" stroke-dasharray="9 7" ${HEAD}/>` +
        `<text x="505" y="150" font-size="20" text-anchor="middle" fill="${SMALL_TEXT}">0.5 copied in</text>` +
        `<text x="760" y="228" font-size="20" text-anchor="middle" fill="${BRASS}">a copy, thrown away at the end</text>`)
  );
}

const STEPS: Step<Build | Memory>[] = [
  {
    lines: [
      command("cat main.cpp"),
      { text: "#include <iostream>" },
      { text: '#include "drive.h"' },
      { text: "" },
      { text: "int main() {" },
      { text: "  double speed = 0.5;" },
      { text: "  limit(speed);" },
      { text: '  std::cout << speed << "\\n";' },
      { text: "}" },
    ],
    picture: { build: "not built" },
    caption:
      "C++ is not run from its text. Each <code>.cpp</code> file is compiled into machine code, and the pieces are linked into a program. <code>main.cpp</code> calls <code>limit</code>, which is written in <code>drive.cpp</code>. The header <code>drive.h</code> holds one line, <code>void limit(double speed);</code>, which says that <code>limit</code> exists and what it takes.",
  },
  {
    lines: [
      command("g++ main.cpp -o robot"),
      { text: "/usr/bin/ld: /tmp/ccfGctnF.o: in function `main':" },
      { text: "main.cpp:(.text+0x14): undefined reference to `limit(double)'", kind: "error" },
      { text: "collect2: error: ld returned 1 exit status" },
    ],
    picture: { build: "missing" },
    caption:
      "<code>main.cpp</code> compiled, because the header promised that <code>limit</code> exists. The linker, <code>ld</code>, then looked for its code and found none, because <code>drive.cpp</code> was not given. An “undefined reference” means that something was declared and the file that holds it was left out of the build.",
  },
  {
    lines: [command("g++ main.cpp drive.cpp -o robot"), command("./robot"), { text: "0.5" }],
    picture: { build: "built" },
    caption:
      "With both files it builds, and <code>./robot</code> runs the program. It prints 0.5. The limit is 0.3, so <code>limit</code> did nothing.",
  },
  {
    lines: [
      command("cat drive.cpp"),
      { text: '#include "drive.h"' },
      { text: "" },
      { text: "void limit(double speed) {" },
      { text: "  if (speed > 0.3) speed = 0.3;" },
      { text: "}" },
    ],
    picture: { inMain: "0.5", inLimit: "0.3" },
    caption:
      "A function is handed a copy of what it is given. <code>limit</code> lowered its own copy, and the variable in <code>main</code> was never touched. C++ does this with everything, large objects included.",
  },
  {
    lines: [command("nvim drive.cpp drive.h"), command("cat drive.h"), { text: "void limit(double& speed);" }, command("./robot"), { text: "0.5" }],
    picture: { build: "old" },
    caption:
      "An <code>&</code> after the type makes <code>speed</code> a reference: another name for the caller's variable and not a copy. We change both files, run it, and it still prints 0.5, because <code>./robot</code> is the program built before the change. A change does nothing until the program is built again.",
  },
  {
    lines: [command("g++ main.cpp drive.cpp -o robot"), command("./robot"), { text: "0.3" }],
    picture: { inMain: "0.3", inLimit: "reference" },
    caption:
      "Built again, <code>limit</code> works on the variable in <code>main</code>. A pointer, written with a <code>*</code>, is a third way: a variable that holds the place in memory where another one is.",
  },
];

export default class Cpp extends Visual {
  protected build(figure: Figure): void {
    showSteps(figure, STEPS, PICTURE_HEIGHT, (picture) => ("build" in picture ? buildDrawing(picture) : memoryDrawing(picture)));
  }
}
