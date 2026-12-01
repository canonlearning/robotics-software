// tmux and Neovim, shown one key press at a time: the keys along the top
// and the screen under them. tmux divides a terminal into panes, and then
// a search and an edit are made in Neovim and the program is run again.
//
//   ::visual{name="editor"}
//
// The keys are those of the setup BaseNvim: Space starts a search in
// Neovim, and tmux's prefix is Ctrl-s. The screen is a drawing of that
// setup and leaves out its colors and its line of open files. The project
// on the screen is made up.

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import { SCREEN_HEIGHT, SCREEN_WIDTH, screenDrawing, type Pane, type Screen } from "./parts/screen.ts";

type Step = { screen: Screen; caption: string };

const WHOLE = { left: 0, right: 1, top: 0, bottom: 1 };

// The file on the screen. A step changes a line by replacing it.
const START_ROBOT = [
  "from drive import Drive",
  "from lidar import Lidar",
  "",
  "MAX_SPEED = 0.5",
  'PORT = "/dev/ttyUSB0"',
  "",
  "lidar = Lidar(PORT)",
  "Drive(lidar, MAX_SPEED).run()",
];
// START_ROBOT with line `number` replaced, counting from 1.
function withLine(number: number, line: string): string[] {
  return START_ROBOT.map((old, index) => (index === number - 1 ? line : old));
}

function editorPane(lines: string[], file: string, mode = "NORMAL", place = WHOLE): Pane {
  return { ...place, lines, numbered: 1, status: `${mode}  ${file}` };
}

const LEFT = { left: 0, right: 0.5, top: 0, bottom: 1 };
const TOP_RIGHT = { left: 0.5, right: 1, top: 0, bottom: 0.52 };
const BOTTOM_RIGHT = { left: 0.5, right: 1, top: 0.52, bottom: 1 };
const LOG = ["$ python3 start_robot.py", "[INFO]  Starting the robot", "[ERROR] No lidar on /dev/ttyUSB0", "$"];
const GIT = ["$ git status", "On branch main", "nothing to commit", "$ ‹ ›"];
const GIT_IDLE = [...GIT.slice(0, 3), "$"];
const EDITED = [...START_ROBOT.slice(0, 4), 'PORT = "/dev/ttyUSB1"', ...START_ROBOT.slice(5)];

function threePanes(editor: Pane, log = LOG, git = GIT_IDLE): Pane[] {
  return [editor, { ...TOP_RIGHT, lines: log }, { ...BOTTOM_RIGHT, lines: git }];
}

const STEPS: Step[] = [
  {
    screen: { keys: [], typed: "tmux", panes: [{ ...WHOLE, lines: ["$ ‹ ›"], focused: true }] },
    caption:
      "tmux runs inside a terminal and divides it into panes. Its commands start with a prefix key. In this setup the prefix is Ctrl-s, and tmux's own default is Ctrl-b.",
  },
  {
    screen: {
      keys: ["Ctrl-s", "%", "Ctrl-s", '"'],
      panes: [
        { ...LEFT, lines: ["$"] },
        { ...TOP_RIGHT, lines: ["$"] },
        { ...BOTTOM_RIGHT, lines: ["$ ‹ ›"], focused: true },
      ],
    },
    caption:
      "The prefix and then <code>%</code> splits a pane into a left and a right one, and the prefix and then <code>\"</code> into a top and a bottom. Each pane is a terminal of its own.",
  },
  {
    screen: {
      keys: ["Ctrl-k", "Ctrl-h"],
      panes: threePanes({ ...editorPane(withLine(1, "‹f›rom drive import Drive"), "start_robot.py", "NORMAL", LEFT), focused: true }),
    },
    caption:
      "The code, the running program, and git are now on one screen. Ctrl with <code>h</code>, <code>j</code>, <code>k</code>, or <code>l</code> moves left, down, up, or right between them. The same four keys move the cursor in Neovim.",
  },
  {
    screen: {
      keys: ["Space", "f", "w"],
      typed: "ttyUSB",
      panes: threePanes(editorPane(START_ROBOT, "start_robot.py", "NORMAL", LEFT)),
      search: {
        title: "Grep",
        typed: "ttyUSB",
        results: ['start_robot.py:5      PORT = "/dev/«ttyUSB»0"', "drivers/lidar.py:14    # usually /dev/«ttyUSB»0", "README.md:31          ls -l /dev/«ttyUSB»*"],
      },
    },
    caption:
      "The program could not find its lidar. Space, f, w searches the text of every file in the project while we type, and Enter jumps to the line. Space, f, f does the same for the names of files.",
  },
  {
    screen: {
      keys: ["Enter", "c", "i", '"'],
      typed: "/dev/ttyUSB1",
      panes: threePanes({ ...editorPane([...START_ROBOT.slice(0, 4), 'PORT = "/dev/ttyUSB1‹›"', ...START_ROBOT.slice(5)], "start_robot.py", "INSERT", LEFT), focused: true }),
    },
    caption:
      "In Neovim's normal mode a key is a command and not a letter, and a command is a verb and then what to do it to. <code>c</code> is change, and <code>i\"</code> is what is inside the quotes. The old text is gone, and we are in insert mode, where keys type text.",
  },
  {
    screen: {
      keys: ["Esc", ":", "w", "Enter", "Ctrl-l"],
      typed: "python3 start_robot.py",
      panes: [
        editorPane(EDITED, "start_robot.py", "NORMAL", LEFT),
        { ...TOP_RIGHT, lines: ["$ python3 start_robot.py", "[INFO]  Starting the robot", "[INFO]  Lidar connected", "[INFO]  Driving to the goal"], focused: true },
        { ...BOTTOM_RIGHT, lines: GIT_IDLE },
      ],
    },
    caption:
      "Esc goes back to normal mode, <code>:w</code> saves, and Ctrl-l moves to the terminal, where we run the program again.",
  },
];

export default class Editor extends Visual {
  protected build(figure: Figure): void {
    const steps = STEPS;
    const box = figure.flatBox();
    figure.steps(steps.length, (stepNumber) => {
      box.innerHTML = svg(
        SCREEN_WIDTH,
        SCREEN_HEIGHT,
        `<rect width="${SCREEN_WIDTH}" height="${SCREEN_HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>` +
          screenDrawing(steps[stepNumber].screen),
      );
      figure.caption(steps[stepNumber].caption);
    });
  }
}
