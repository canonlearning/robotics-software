// Docker, shown one command at a time: our computer above, with its
// images, its containers, and one folder of ours, and the terminal below.
//
//   ::visual{name="docker"}
//
// What is printed has the form Docker 29 prints, and what happens to the
// file was checked with it. The lines of docker pull and docker build are
// shortened, and the container's number is made up.

import { Visual, type Figure } from "canon";
import { arrowHeads, BLUE, BRASS, DARK, MUTED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { showSteps, type Step } from "./parts/steps.ts";
import { command, note } from "./parts/terminal.ts";

const PAPER = "#fbfaf7";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';
const PICTURE_HEIGHT = 330;

// A container is a running, or stopped, copy of the image named in
// `from`. `holds` is a file or folder of note inside it, and `shares` is
// true when that is the folder of ours it was started with.
type Container = { name: string; from: string; state: "running" | "stopped"; holds?: string; shares?: boolean };
type Computer = { images: string[]; containers: Container[]; folder?: string };

const IMAGE_X = 70;
const CONTAINER_X = [400, 700];
const BOX_WIDTH = 250;

function computerDrawing(computer: Computer, earlier: Computer | undefined): string {
  const parts = [
    arrowHeads(),
    `<rect x="30" y="20" width="980" height="290" rx="16" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="6 5"/>`,
    `<text x="50" y="52" font-size="22" fill="${SMALL_TEXT}">our computer</text>`,
  ];
  const imageY = (name: string) => 80 + computer.images.indexOf(name) * 110;

  computer.images.forEach((name) => {
    const isNew = earlier !== undefined && !earlier.images.includes(name);
    parts.push(
      `<g${isNew ? ' class="new"' : ""}>` +
        `<rect x="${IMAGE_X}" y="${imageY(name)}" width="${BOX_WIDTH}" height="84" rx="12" fill="${PAPER}" stroke="${DARK}" stroke-width="3"/>` +
        `<text x="${IMAGE_X + BOX_WIDTH / 2}" y="${imageY(name) + 36}" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${name}</text>` +
        `<text x="${IMAGE_X + BOX_WIDTH / 2}" y="${imageY(name) + 66}" font-size="22" text-anchor="middle" fill="${SMALL_TEXT}">an image</text>` +
        `</g>`,
    );
  });

  computer.containers.forEach((container, index) => {
    const x = CONTAINER_X[index];
    const before = earlier?.containers.find((other) => other.name === container.name);
    const changed = earlier !== undefined && (before?.state !== container.state || before?.holds !== container.holds);
    const color = container.state === "running" ? TEAL : MUTED;
    parts.push(
      `<g${changed ? ' class="new"' : ""}>` +
        (index === 0
          ? `<line x1="${IMAGE_X + BOX_WIDTH + 8}" y1="${imageY(container.from) + 42}" x2="${x - 10}" y2="122" stroke="${MUTED}" stroke-width="3"` +
            ` marker-end="url(#head-${MUTED.slice(1)})"/>`
          : "") +
        `<rect x="${x}" y="80" width="${BOX_WIDTH}" height="118" rx="12" fill="${PAPER}" stroke="${color}" stroke-width="3"` +
        `${container.state === "stopped" ? ' stroke-dasharray="9 7"' : ""}/>` +
        `<text x="${x + BOX_WIDTH / 2}" y="114" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${container.name}</text>` +
        `<text x="${x + BOX_WIDTH / 2}" y="144" font-size="22" text-anchor="middle" fill="${color}" font-weight="600">a container, ${container.state}</text>` +
        (container.holds
          ? `<text x="${x + BOX_WIDTH / 2}" y="180" font-size="22" text-anchor="middle" fill="${container.shares ? BLUE : BRASS}" ${MONO}>${container.holds}</text>`
          : "") +
        `</g>`,
    );
    if (container.shares && computer.folder) {
      parts.push(
        `<line x1="${x + BOX_WIDTH / 2}" y1="200" x2="${x + BOX_WIDTH / 2}" y2="238" stroke="${BLUE}" stroke-width="3" class="new"/>`,
      );
    }
  });

  if (computer.folder) {
    const x = CONTAINER_X[0];
    const isNew = earlier !== undefined && earlier.folder === undefined;
    parts.push(
      `<g${isNew ? ' class="new"' : ""}>` +
        `<rect x="${x}" y="240" width="${BOX_WIDTH}" height="50" rx="10" fill="${PAPER}" stroke="${BLUE}" stroke-width="3"/>` +
        `<text x="${x + BOX_WIDTH / 2}" y="273" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${computer.folder}</text>` +
        `<text x="${x + BOX_WIDTH + 18}" y="273" font-size="22" fill="${SMALL_TEXT}">a folder on our disk</text>` +
        `</g>`,
    );
  }
  return parts.join("");
}

const INSIDE = "root@37cfeacb800a:/# ";
const INSIDE_SECOND = "root@1b6d02e4a9f1:/# ";
const INSIDE_PROJECT = "root@9c3e77a0b5d2:/# ";

const STEPS: Step<Computer>[] = [
  {
    lines: [command("docker pull ros:jazzy"), { text: "jazzy: Pulling from library/ros" }, { text: "Status: Downloaded newer image for ros:jazzy" }],
    picture: { images: ["ros:jazzy"], containers: [] },
    caption:
      "An image is a saved copy of a whole Linux system's files. This one is Ubuntu with ROS 2 already in <code>/opt/ros/jazzy</code>. Nothing is running yet.",
  },
  {
    lines: [command("docker run -it --name robot ros:jazzy"), command("which ros2", INSIDE), { text: "/opt/ros/jazzy/bin/ros2" }],
    picture: { images: ["ros:jazzy"], containers: [{ name: "robot", from: "ros:jazzy", state: "running" }] },
    caption:
      "A container is a running copy of an image: a second Linux computer inside ours, with its own tree of folders and its own processes. The prompt changed because this terminal is now inside it.",
  },
  {
    lines: [command('echo "MAX_SPEED = 0.5" > settings.py', INSIDE), command("exit", INSIDE), command("docker run -it ros:jazzy"), command("ls settings.py", INSIDE_SECOND), { text: "ls: cannot access 'settings.py': No such file or directory", kind: "error" }],
    picture: {
      images: ["ros:jazzy"],
      containers: [
        { name: "robot", from: "ros:jazzy", state: "stopped", holds: "settings.py" },
        { name: "a new one", from: "ros:jazzy", state: "running" },
      ],
    },
    caption:
      "<code>docker run</code> makes a new container every time, from the image, which never changes. Our file is in the first container, and it is deleted when that container is removed.",
  },
  {
    lines: [
      command("exit", INSIDE_SECOND),
      command("docker rm robot"),
      { text: "robot" },
      command("docker run -it --name robot -v ~/project:/project ros:jazzy"),
      command('echo "MAX_SPEED = 0.5" > /project/settings.py', INSIDE_PROJECT),
      command("exit", INSIDE_PROJECT),
      command("ls ~/project"),
      { text: "settings.py" },
    ],
    picture: {
      images: ["ros:jazzy"],
      containers: [{ name: "robot", from: "ros:jazzy", state: "stopped", holds: "/project", shares: true }],
      folder: "~/project",
    },
    caption:
      "We remove the old container and start one with <code>-v</code>, which shares a folder of ours with it. A file written there is on our disk, so it outlasts the container.",
  },
  {
    lines: [command("docker start robot"), note("a second terminal"), command("docker exec -it robot bash"), command("ls /project", INSIDE_PROJECT), { text: "settings.py" }],
    picture: {
      images: ["ros:jazzy"],
      containers: [{ name: "robot", from: "ros:jazzy", state: "running", holds: "/project", shares: true }],
      folder: "~/project",
    },
    caption:
      "<code>docker exec</code> opens another terminal in a running container. <code>docker run</code> would have made a second container, which shares nothing with the first. <code>docker ps</code> lists the running ones.",
  },
  {
    lines: [command("cat Dockerfile"), { text: "FROM ros:jazzy" }, { text: "RUN apt-get update && apt-get install -y python3-numpy" }, command("docker build -t my-robot ."), { text: " => naming to docker.io/library/my-robot" }],
    picture: {
      images: ["ros:jazzy", "my-robot"],
      containers: [{ name: "robot", from: "ros:jazzy", state: "running", holds: "/project", shares: true }],
      folder: "~/project",
    },
    caption:
      "Software installed inside a container is lost with it too. What has to stay goes in a Dockerfile: a list of steps that starts from one image and makes another. <code>docker build</code> runs the steps.",
  },
];

export default class Docker extends Visual {
  protected build(figure: Figure): void {
    showSteps(figure, STEPS, PICTURE_HEIGHT, computerDrawing);
  }
}
