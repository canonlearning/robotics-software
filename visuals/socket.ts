// Scans sent through a socket, and what each read returns for two
// receivers: one that reads as soon as bytes arrive, and one that is busy
// for 0.25 s between reads. The picture is the stream of bytes. It plays
// by itself and starts again.
//
//   ::visual{name="socket"}
//
// The sizes of the reads were copied from code/connecting/socket_send.py
// and socket_receive.py, run in the course container.

import { cssColor, palette, svg, Visual, type Figure } from "canon";
import { DARK, MUTED, RED, SMALL_TEXT, TEAL } from "./parts/diagram.ts";
import { playLoop } from "./parts/loop.ts";

const WIDTH = 1040;
const HEIGHT = 400;
const SCAN_BYTES = 1440;
const UNITS_PER_SCAN = 72;
const LEFT = 52;
const PAPER = "#fbfaf7";

const SECONDS_BETWEEN_SCANS = 0.1;
const SECONDS_BETWEEN_BUSY_READS = 0.25;
const BUSY_READS = [1440, 2880, 2880, 4096, 3104, 4096]; // bytes, as measured
const SCANS = 13;
const RUN_SECONDS = 1.4; // the part of the run that is shown
const SLOWED = 6; // seconds on the page for each second of the run
const REST_SECONDS = 4; // the finished picture stays this long

const across = (bytes: number) => LEFT + (bytes / SCAN_BYTES) * UNITS_PER_SCAN;

function readBar(start: number, size: number, top: number): string {
  // A read that starts where a scan starts is unpacked correctly.
  const color = start % SCAN_BYTES === 0 ? TEAL : RED;
  const shown = Math.min(size, SCANS * SCAN_BYTES - start); // the last read runs past the picture
  return (
    `<rect x="${across(start) + 2}" y="${top}" width="${across(shown) - LEFT - 4}" height="44" rx="6" fill="${color}"/>` +
    `<text x="${across(start + shown / 2)}" y="${top + 30}" font-size="20" text-anchor="middle" fill="#ffffff">${size}</text>`
  );
}

// The picture `runTime` seconds after the sender starts.
function drawingAt(runTime: number): string {
  const parts = [
    `<rect width="${WIDTH}" height="${HEIGHT}" rx="10" fill="${cssColor(palette.background)}"/>`,
    `<text x="${LEFT}" y="44" font-size="22" fill="${SMALL_TEXT}">what the sender wrote: one scan is 1,440 bytes, 10 scans a second</text>`,
    `<text x="${LEFT}" y="148" font-size="22" fill="${SMALL_TEXT}">a receiver that reads as soon as bytes arrive</text>`,
    `<text x="${LEFT}" y="268" font-size="22" fill="${SMALL_TEXT}">a receiver that is busy for 0.25 s between reads</text>`,
  ];

  const sent = Math.min(SCANS, Math.floor(runTime / SECONDS_BETWEEN_SCANS) + 1);
  for (let scan = 0; scan < sent; scan++) {
    parts.push(
      `<rect x="${across(scan * SCAN_BYTES) + 2}" y="60" width="${UNITS_PER_SCAN - 4}" height="44" rx="6" fill="${PAPER}"` +
        ` stroke="${DARK}" stroke-width="2"/>` +
        `<text x="${across((scan + 0.5) * SCAN_BYTES)}" y="90" font-size="22" text-anchor="middle" fill="${DARK}">${scan + 1}</text>` +
        readBar(scan * SCAN_BYTES, SCAN_BYTES, 162),
    );
  }

  let start = 0;
  BUSY_READS.forEach((size, read) => {
    if (runTime >= read * SECONDS_BETWEEN_BUSY_READS) {
      parts.push(readBar(start, size, 282));
      const end = Math.min(start + size, SCANS * SCAN_BYTES);
      parts.push(`<line x1="${across(end)}" y1="56" x2="${across(end)}" y2="330" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
      if (start % SCAN_BYTES !== 0) {
        parts.push(
          `<text x="${across(SCANS * SCAN_BYTES)}" y="364" font-size="22" text-anchor="end" fill="${RED}">this read starts inside scan 8: its first distance is 0.726 m, not 1.877 m</text>`,
        );
      }
    }
    start += size;
  });
  return parts.join("");
}

export default class Socket extends Visual {
  protected build(figure: Figure): void {
    const box = figure.flatBox();
    const playSeconds = RUN_SECONDS * SLOWED;
    playLoop(this, figure, [0], playSeconds + REST_SECONDS, (time) => {
      box.innerHTML = svg(WIDTH, HEIGHT, drawingAt(Math.min(time, playSeconds) / SLOWED));
    });
    figure.caption(
      "Each bar is one read, with the bytes it returned. A read returns whatever has arrived, up to the 4,096 bytes it asked for. " +
        "The busy receiver's fourth read ends inside scan 8, so its fifth starts there. No byte was lost and no error was printed.",
    );
  }
}
