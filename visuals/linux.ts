// A situation on a Linux computer, shown one command at a time: a picture
// above and the terminal below.
//
//   ::visual{name="linux" case="tree"}    where things are kept, how a
//                                         command is found there, and a
//                                         script that may not be run
//   ::visual{name="linux" case="device"}  a lidar that may not be read
//
// What is printed was copied from Ubuntu 24.04 with ROS 2 Jazzy, running
// in a container, and the output of ls is laid out as a terminal of this
// width lays it out. A container has no USB devices and one user, so the
// lines about /dev/ttyUSB0 and the user "student" are what Ubuntu prints
// on a robot's computer, written by hand.

import { Visual, type Figure } from "canon";
import { BLUE, DARK, MUTED, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { chosenCase, showSteps, WIDTH, type Step } from "./parts/steps.ts";
import { command, escapeText, note } from "./parts/terminal.ts";

const PAPER = "#fbfaf7";
const BLUE_TINT = "#dfe9f6";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';

// --- The tree of folders -------------------------------------------------

// A folder in the drawing. `under` is the folder it is inside.
type Folder = { path: string; label: string; x: number; y: number; under?: string };

const FOLDERS: Folder[] = [
  { path: "/", label: "/", x: 520, y: 50 },
  { path: "/home", label: "home", x: 100, y: 140, under: "/" },
  { path: "/root", label: "root", x: 240, y: 140, under: "/" },
  { path: "/opt", label: "opt", x: 380, y: 140, under: "/" },
  { path: "/usr", label: "usr", x: 520, y: 140, under: "/" },
  { path: "/etc", label: "etc", x: 660, y: 140, under: "/" },
  { path: "/var", label: "var", x: 800, y: 140, under: "/" },
  { path: "/dev", label: "dev", x: 940, y: 140, under: "/" },
  { path: "/home/student", label: "student", x: 100, y: 230, under: "/home" },
  { path: "/opt/ros/jazzy", label: "ros/jazzy", x: 380, y: 230, under: "/opt" },
  { path: "/usr/bin", label: "bin", x: 520, y: 230, under: "/usr" },
  { path: "/var/log", label: "log", x: 800, y: 230, under: "/var" },
  { path: "/dev/ttyUSB0", label: "ttyUSB0", x: 940, y: 230, under: "/dev" },
];
const FOLDER_HEIGHT = 40;

// `lit` holds the paths of the folders the step is about.
function treeDrawing(lit: string[]): string {
  const parts: string[] = [];
  for (const folder of FOLDERS) {
    const parent = FOLDERS.find((other) => other.path === folder.under);
    if (!parent) continue;
    parts.push(
      `<line x1="${parent.x}" y1="${parent.y + FOLDER_HEIGHT / 2}" x2="${folder.x}" y2="${folder.y - FOLDER_HEIGHT / 2}"` +
        ` stroke="${MUTED}" stroke-width="2"/>`,
    );
  }
  for (const folder of FOLDERS) {
    const isLit = lit.includes(folder.path);
    const width = folder.label.length * 13.4 + 30;
    parts.push(
      `<rect x="${folder.x - width / 2}" y="${folder.y - FOLDER_HEIGHT / 2}" width="${width}" height="${FOLDER_HEIGHT}" rx="9"` +
        ` fill="${isLit ? BLUE_TINT : PAPER}" stroke="${isLit ? BLUE : MUTED}" stroke-width="${isLit ? 3 : 2}"/>` +
        `<text x="${folder.x}" y="${folder.y + 8}" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${folder.label}</text>`,
    );
  }
  return parts.join("");
}

// The walk through the tree. It ends at the folder of ROS 2's programs,
// and the steps of WHERE below go on from there.
const TREE: Step<string[]>[] = [
  {
    lines: [
      command("cd /"),
      command("ls"),
      { text: "bin   dev  home  media  opt   root  sbin  sys  usr" },
      { text: "boot  etc  lib   mnt    proc  run   srv   tmp  var" },
    ],
    picture: ["/"],
    caption:
      "Linux has one tree of folders, and its top is <code>/</code>. There are no drive letters: a second disk or a USB stick shows up as a folder in the same tree. The drawing has the folders that come up most.",
  },
  {
    lines: [command("cd ~"), command("pwd"), { text: "/root" }],
    picture: ["/root", "/home", "/home/student"],
    caption:
      "<code>~</code> is short for our home folder, where our own files and settings are. For a user named student it is <code>/home/student</code>. Here we are the user root, whose home is <code>/root</code>.",
  },
  {
    lines: [command("ls -l /dev/ttyUSB0"), { text: "crw-rw---- 1 root dialout 188, 0 Dec  1 09:57 /dev/ttyUSB0" }],
    picture: ["/etc", "/var", "/var/log", "/dev", "/dev/ttyUSB0"],
    caption:
      "Settings for the whole computer are text files in <code>/etc</code>, and the system's logs are in <code>/var/log</code>. Hardware shows up as files in <code>/dev</code>: a lidar on a USB cable is usually <code>/dev/ttyUSB0</code>, and a program reads it as it would read a file.",
  },
  {
    lines: [command("which python3"), { text: "/usr/bin/python3" }, command("ls /usr/bin | wc -l"), { text: "812" }],
    picture: ["/usr", "/usr/bin"],
    caption:
      "A command is a program, which is a file. The ones that came with the system, or were installed with <code>apt</code>, are in <code>/usr/bin</code>. <code>which</code> says which file a command runs.",
  },
  {
    lines: [command("ls /opt/ros"), { text: "jazzy" }, command("ls /opt/ros/jazzy/bin | wc -l"), { text: "26" }],
    picture: ["/opt", "/opt/ros/jazzy"],
    caption:
      "Software that is not part of the system goes in <code>/opt</code>. ROS 2 is in <code>/opt/ros/jazzy</code>, with a <code>bin</code> folder for its own programs.",
  },
];

// --- Looking for a command along PATH ------------------------------------

// The folders of PATH in order, and whether each holds the command.
type Search = { folders: [path: string, hasCommand: boolean][] };

const SEARCH_HEIGHT = 330; // every picture of this visual is drawn at this height
const SYSTEM_FOLDERS: Search["folders"] = [
  ["/usr/local/sbin", false],
  ["/usr/local/bin", false],
  ["/usr/sbin", false],
  ["/usr/bin", false],
  ["/sbin", false],
  ["/bin", false],
];
const WITHOUT_ROS: Search = { folders: SYSTEM_FOLDERS };
const WITH_ROS: Search = { folders: [["/opt/ros/jazzy/bin", true], ...SYSTEM_FOLDERS] };

function searchDrawing(search: Search, earlier: Search | undefined): string {
  const foundAt = search.folders.findIndex(([, hasCommand]) => hasCommand);
  const parts = [
    `<text x="60" y="52" font-size="24" fill="${SMALL_TEXT}">The shell looks for <tspan ${MONO} fill="${DARK}">ros2</tspan>` +
      ` in the folders of <tspan ${MONO} fill="${DARK}">PATH</tspan>, in this order:</text>`,
  ];
  search.folders.forEach(([path, hasCommand], index) => {
    const y = 98 + index * 34;
    const isNew = earlier !== undefined && !earlier.folders.some(([other]) => other === path);
    const notReached = foundAt !== -1 && index > foundAt;
    const result = hasCommand ? "ros2 is here" : notReached ? "not looked at" : "not here";
    parts.push(
      `<g opacity="${notReached ? 0.4 : 1}"${isNew ? ' class="new"' : ""}>` +
        `<text x="80" y="${y}" font-size="22" fill="${MUTED}" text-anchor="end">${index + 1}</text>` +
        `<text x="100" y="${y}" font-size="22" fill="${DARK}" ${MONO}>${path}</text>` +
        `<text x="420" y="${y}" font-size="22" fill="${hasCommand ? TEAL : SMALL_TEXT}" font-weight="${hasCommand ? 600 : 400}">${result}</text>` +
        `</g>`,
    );
  });
  if (foundAt === -1) {
    parts.push(
      `<text x="640" y="${98 + 2.5 * 34}" font-size="24" fill="${RED}" font-weight="600">command not found</text>`,
    );
  }
  return parts.join("");
}

const WHERE: Step<Search>[] = [
  {
    lines: [
      command("ros2 topic list"),
      { text: "bash: ros2: command not found", kind: "error" },
      command("echo $PATH"),
      { text: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" },
    ],
    picture: WITHOUT_ROS,
    caption:
      "The shell looks for a command only in the folders listed in <code>PATH</code>. ROS 2 is installed, but its folder is not on the list. A <code>$</code> in front of a variable's name gives its value.",
  },
  {
    lines: [command("source /opt/ros/jazzy/setup.bash"), command("which ros2"), { text: "/opt/ros/jazzy/bin/ros2" }],
    picture: WITH_ROS,
    caption:
      "ROS 2 comes with a setup file that puts its folder at the front of <code>PATH</code>. <code>source</code> runs the lines of a file in this terminal, so the change stays here.",
  },
  {
    lines: [
      note("a new terminal"),
      command("ros2 topic list"),
      { text: "bash: ros2: command not found", kind: "error" },
      command('echo "source /opt/ros/jazzy/setup.bash" >> ~/.bashrc'),
      note("a new terminal"),
      command("which ros2"),
      { text: "/opt/ros/jazzy/bin/ros2" },
    ],
    picture: WITH_ROS,
    caption:
      "Every terminal has its own environment variables, so a new one starts without the change. The file <code>.bashrc</code> in our home folder runs each time a terminal starts, so a line added there fixes every new terminal.",
  },
];

// --- Who may read, write, and run a file ---------------------------------

// `letters` is the nine letters that ls -l prints for a file, three for
// each set of people. `ours` is which set we are in (0 the owner, 1 the
// group, 2 everyone else), and `needed` is the letter we need there.
type Permission = { file: string; owner: string; group: string; letters: string; us: string; ours: 0 | 1 | 2; needed: string };


function permissionDrawing(permission: Permission, earlier: Permission | undefined): string {
  const sets = [`owner: ${permission.owner}`, `group: ${permission.group}`, "everyone else"];
  const parts = [
    `<text x="${WIDTH / 2}" y="52" font-size="24" text-anchor="middle" fill="${SMALL_TEXT}">Who may read (r), write (w), and run (x)` +
      ` <tspan ${MONO} fill="${DARK}">${permission.file}</tspan></text>`,
  ];
  sets.forEach((label, set) => {
    const middle = 220 + set * 300;
    const isOurs = set === permission.ours;
    parts.push(
      `<text x="${middle}" y="104" font-size="22" text-anchor="middle" fill="${isOurs ? TEAL : SMALL_TEXT}"` +
        ` font-weight="${isOurs ? 600 : 400}">${label}</text>`,
    );
    for (let place = 0; place < 3; place++) {
      const letter = "rwx"[place];
      const index = set * 3 + place;
      const allowed = permission.letters[index] !== "-";
      const changed = earlier !== undefined && earlier.file === permission.file && earlier.letters[index] !== permission.letters[index];
      const missing = isOurs && letter === permission.needed && !allowed;
      const x = middle - 96 + place * 66;
      parts.push(
        `<g${changed ? ' class="new"' : ""}>` +
          `<rect x="${x}" y="122" width="60" height="60" rx="9" fill="${allowed ? PAPER : "none"}"` +
          ` stroke="${missing ? RED : allowed ? DARK : MUTED}" stroke-width="${missing ? 3 : 2}"${allowed ? "" : ' stroke-dasharray="6 5"'}/>` +
          `<text x="${x + 30}" y="162" font-size="28" text-anchor="middle" fill="${missing ? RED : allowed ? DARK : MUTED}"` +
          ` opacity="${allowed || missing ? 1 : 0.55}" ${MONO}>${letter}</text>` +
          `</g>`,
      );
    }
    if (isOurs) {
      parts.push(
        `<line x1="${middle - 96}" y1="196" x2="${middle + 96}" y2="196" stroke="${TEAL}" stroke-width="3"/>` +
          `<text x="${middle}" y="226" font-size="22" text-anchor="middle" fill="${TEAL}">this set is ours</text>`,
      );
    }
  });
  parts.push(
    `<text x="${WIDTH / 2}" y="266" font-size="22" text-anchor="middle" fill="${SMALL_TEXT}">${escapeText(permission.us)}</text>`,
  );
  return parts.join("");
}

const SCRIPT = { file: "start_robot.sh", owner: "root", group: "root", us: "We are the user root.", ours: 0, needed: "x" } as const;
const LIDAR = { file: "/dev/ttyUSB0", owner: "root", group: "dialout", letters: "rw-rw----", needed: "r" } as const;

const PERMISSION: Step<Permission>[] = [
  {
    lines: [
      command("./start_robot.sh"),
      { text: "bash: ./start_robot.sh: Permission denied", kind: "error" },
      command("ls -l start_robot.sh"),
      { text: "-rw-r--r-- 1 root root 36 Dec  1 09:57 start_robot.sh" },
    ],
    picture: { ...SCRIPT, letters: "rw-r--r--" },
    caption:
      "A script we wrote will not run. Each file records who may read it, write it, and run it, for three sets of people: its owner, its group, and everyone else. <code>ls -l</code> prints the record as nine letters. A new file may be run by nobody.",
  },
  {
    lines: [
      command("chmod +x start_robot.sh"),
      command("ls -l start_robot.sh"),
      { text: "-rwxr-xr-x 1 root root 36 Dec  1 09:57 start_robot.sh" },
      command("./start_robot.sh"),
      { text: "Starting the robot" },
    ],
    picture: { ...SCRIPT, letters: "rwxr-xr-x" },
    caption: "<code>chmod +x</code> lets all three sets run it. Each new script needs this once.",
  },
];

const DEVICE: Step<Permission>[] = [
  {
    lines: [
      command("python3 lidar.py"),
      { text: "PermissionError: [Errno 13] Permission denied: '/dev/ttyUSB0'", kind: "error" },
      command("ls -l /dev/ttyUSB0"),
      { text: "crw-rw---- 1 root dialout 188, 0 Dec  1 09:57 /dev/ttyUSB0" },
    ],
    picture: { ...LIDAR, us: "We are the user student, in the groups student and sudo.", ours: 2 },
    caption:
      "The lidar's file may be read by root and by the group dialout. We are neither, so we are in the third set, which may do nothing.",
  },
  {
    lines: [command("sudo usermod -aG dialout student"), note("log out, and back in"), command("groups"), { text: "student sudo dialout" }],
    picture: { ...LIDAR, us: "We are the user student, in the groups student, sudo, and dialout.", ours: 1 },
    caption:
      "We join the group, then log out and in, because a user's groups are read at login. Running the program with <code>sudo</code> also gets past the error, and is the wrong fix: every file it then writes belongs to root.",
  },
];

type Picture = string[] | Search | Permission;

export default class Linux extends Visual {
  protected build(figure: Figure): void {
    const steps: Step<Picture>[] = chosenCase(this, { tree: [...TREE, ...WHERE, ...PERMISSION], device: DEVICE });
    showSteps(figure, steps, SEARCH_HEIGHT, (picture, earlier) => {
      if (Array.isArray(picture)) return treeDrawing(picture);
      if ("folders" in picture) return searchDrawing(picture, earlier && "folders" in earlier ? earlier : undefined);
      return permissionDrawing(picture, earlier && "letters" in earlier ? earlier : undefined);
    });
  }
}
