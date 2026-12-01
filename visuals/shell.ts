// A situation at the command line, shown one command at a time: a picture
// above and the terminal below.
//
//   ::visual{name="shell" case="processes"}  a program that would not stop
//   ::visual{name="shell" case="pipes"}      joining small programs
//
// What the shell and ps print was copied from Ubuntu 24.04, with the name
// of the program changed afterward. The log and the two Python files of
// the pipes case are made up.

import { Visual, type Figure } from "canon";
import { arrowHeads, BRASS, DARK, MUTED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { chosenCase, showSteps, WIDTH, type Step } from "./parts/steps.ts";
import { command } from "./parts/terminal.ts";

const PAPER = "#fbfaf7";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';
const PICTURE_HEIGHT = 215;

// --- Processes -----------------------------------------------------------

type Process = { pid: number; name: string; state: "running" | "frozen" | "ended"; place?: string };

const STATE_COLOR = { running: TEAL, frozen: BRASS, ended: MUTED };
const BASH: Process = { pid: 1, name: "bash", state: "running", place: "our terminal" };
const SIM = { pid: 14, name: "python3 start_robot.py" };

function processesDrawing(processes: Process[], earlier: Process[] | undefined): string {
  return processes
    .map((process, index) => {
      const x = 140 + index * 420;
      const before = earlier?.find((other) => other.pid === process.pid);
      const changed = earlier !== undefined && before?.state !== process.state;
      const color = STATE_COLOR[process.state];
      return (
        `<g${changed ? ' class="new"' : ""}>` +
        `<rect x="${x}" y="40" width="340" height="140" rx="12" fill="${PAPER}" stroke="${color}" stroke-width="3"` +
        `${process.state === "ended" ? ' stroke-dasharray="9 7"' : ""}/>` +
        `<text x="${x + 170}" y="82" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${process.name}</text>` +
        `<text x="${x + 170}" y="118" font-size="22" text-anchor="middle" fill="${SMALL_TEXT}">PID ${process.pid}` +
        `${process.place ? `, ${process.place}` : ""}</text>` +
        `<text x="${x + 170}" y="156" font-size="24" text-anchor="middle" fill="${color}" font-weight="600">${process.state}</text>` +
        `</g>`
      );
    })
    .join("");
}

const PROCESSES: Step<Process[]>[] = [
  {
    lines: [command("python3 start_robot.py")],
    picture: [BASH, { ...SIM, state: "running", place: "in the foreground" }],
    caption:
      "A running program is a process, and each has a number, its PID. This one is in the foreground: it holds the terminal until it ends, and Ctrl-C ends it.",
  },
  {
    lines: [{ text: "^Z" }, { text: "[1]+  Stopped                 python3 start_robot.py" }],
    picture: [BASH, { ...SIM, state: "frozen" }],
    caption:
      "Ctrl-Z does not end the program. It freezes it: the process is still there and does nothing.",
  },
  {
    lines: [
      command("ps -o pid,stat,cmd"),
      { text: "    PID STAT CMD" },
      { text: "      1 Ss   bash" },
      { text: "     14 Tl   python3 start_robot.py" },
      { text: "     33 R    ps -o pid,stat,cmd" },
    ],
    picture: [BASH, { ...SIM, state: "frozen" }],
    caption:
      "<code>ps</code> lists the processes of this terminal, and <code>ps aux</code> lists every process on the computer. A <code>T</code> in the STAT column is a frozen one.",
  },
  {
    lines: [command("kill 14"), command("jobs"), { text: "[1]+  Stopped                 python3 start_robot.py" }],
    picture: [BASH, { ...SIM, state: "frozen" }],
    caption:
      "<code>kill</code> asks a process to end, by its PID. A frozen process cannot answer, so nothing happens.",
  },
  {
    lines: [command("kill -9 14"), { text: "[1]+  Killed                  python3 start_robot.py" }],
    picture: [BASH, { ...SIM, state: "ended" }],
    caption:
      "<code>kill -9</code> does not ask. The system ends the process whatever state it is in. It is the last thing to try, because the program gets no chance to close its files.",
  },
  {
    lines: [command("python3 start_robot.py &"), { text: "[1] 40" }],
    picture: [BASH, { pid: 40, name: SIM.name, state: "running", place: "in the background" }],
    caption:
      "An <code>&</code> at the end starts a program in the background, so the terminal stays free. <code>fg</code> brings it to the foreground, where Ctrl-C can end it.",
  },
];

// --- Pipes ---------------------------------------------------------------

// The programs of one command, left to right, and where the last one's
// lines end up. `sends` is how many lines a program passes on.
type Pipeline = { programs: { name: string; sends: string }[]; into: string };

function pipelineDrawing(pipeline: Pipeline): string {
  const boxes = [...pipeline.programs.map((program) => program.name), pipeline.into];
  const widths = boxes.map((name) => name.length * 13.4 + 36);
  const boxesWidth = widths.reduce((sum, width) => sum + width, 0);
  // The arrows are shorter when a long command has to fit.
  const GAP = Math.min(170, (WIDTH - 60 - boxesWidth) / (boxes.length - 1));
  const total = boxesWidth + GAP * (boxes.length - 1);
  const parts = [arrowHeads()];
  let x = (WIDTH - total) / 2;
  boxes.forEach((name, index) => {
    const isProgram = index < pipeline.programs.length;
    parts.push(
      `<rect x="${x}" y="80" width="${widths[index]}" height="56" rx="10" fill="${isProgram ? PAPER : "none"}"` +
        ` stroke="${isProgram ? DARK : MUTED}" stroke-width="${isProgram ? 3 : 2}"${isProgram ? "" : ' stroke-dasharray="6 5"'}/>` +
        `<text x="${x + widths[index] / 2}" y="116" font-size="22" text-anchor="middle" fill="${isProgram ? DARK : SMALL_TEXT}"` +
        ` ${isProgram ? MONO : ""}>${name}</text>`,
    );
    if (isProgram) {
      const from = x + widths[index];
      parts.push(
        `<line x1="${from + 8}" y1="108" x2="${from + GAP - 8}" y2="108" stroke="${MUTED}" stroke-width="3"` +
          ` marker-end="url(#head-${MUTED.slice(1)})"/>` +
          `<text x="${from + GAP / 2}" y="92" font-size="22" text-anchor="middle" fill="${SMALL_TEXT}">${pipeline.programs[index].sends}</text>`,
      );
    }
    x += widths[index] + GAP;
  });
  return parts.join("");
}

const LOG = [
  "[INFO]  10:02:01 Starting the robot",
  "[INFO]  10:02:02 Lidar connected",
  "[WARN]  10:02:05 Battery at 20%",
  "[INFO]  10:02:06 Driving to the goal",
  "[ERROR] 10:02:09 Lost the lidar",
  "[INFO]  10:02:09 Stopping",
  "[ERROR] 10:02:10 No scan for 1.0 s",
  "[INFO]  10:02:11 Stopped",
];

const PIPES: Step<Pipeline>[] = [
  {
    lines: [command("cat robot.log"), ...LOG.map((text) => ({ text }))],
    picture: { programs: [{ name: "cat robot.log", sends: "8 lines" }], into: "the screen" },
    caption: "A program prints lines of text, and they go to the screen. <code>cat</code> prints a file.",
  },
  {
    lines: [command("cat robot.log | grep ERROR"), { text: LOG[4] }, { text: LOG[6] }],
    picture: {
      programs: [
        { name: "cat robot.log", sends: "8 lines" },
        { name: "grep ERROR", sends: "2 lines" },
      ],
      into: "the screen",
    },
    caption:
      "A <code>|</code> sends what one program prints into the next one. <code>grep</code> passes on only the lines that have a word in them.",
  },
  {
    lines: [command("cat robot.log | grep ERROR | wc -l"), { text: "2" }],
    picture: {
      programs: [
        { name: "cat robot.log", sends: "8 lines" },
        { name: "grep ERROR", sends: "2 lines" },
        { name: "wc -l", sends: "1 line" },
      ],
      into: "the screen",
    },
    caption:
      "<code>wc -l</code> counts the lines it is given.",
  },
  {
    lines: [
      command('grep -rn "MAX_SPEED" .'),
      { text: "./start_robot.py:4:MAX_SPEED = 0.5" },
      { text: "./drive.py:12:    speed = min(speed, MAX_SPEED)" },
    ],
    picture: { programs: [{ name: 'grep -rn "MAX_SPEED" .', sends: "2 lines" }], into: "the screen" },
    caption:
      "<code>grep -rn</code> searches every file under a folder, and prints the file, the line number, and the line.",
  },
  {
    lines: [command("python3 start_robot.py > robot.log"), command("tail -n 2 robot.log"), { text: LOG[6] }, { text: LOG[7] }],
    picture: { programs: [{ name: "python3 start_robot.py", sends: "8 lines" }], into: "robot.log" },
    caption:
      "A <code>&gt;</code> sends the lines to a file and not the screen. <code>tail</code> shows the end of a file, <code>head</code> its start, and <code>tail -f</code> keeps showing lines as a running program adds them.",
  },
];

export default class Shell extends Visual {
  protected build(figure: Figure): void {
    if (this.getAttribute("case") === "processes") showSteps(figure, PROCESSES, PICTURE_HEIGHT, processesDrawing);
    else showSteps(figure, chosenCase(this, { pipes: PIPES }), PICTURE_HEIGHT, pipelineDrawing);
  }
}
