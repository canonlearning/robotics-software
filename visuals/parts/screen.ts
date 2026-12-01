// A terminal screen drawn as SVG, for showing an editor and tmux: the keys
// that were pressed in a row along the top, and under them a dark screen
// divided into panes, with an optional search box laid over it. It is in
// parts/ because it is not a visual by itself: visuals import it.
//
// In a line of text, «these marks» color the letters a search matched,
// and ‹x› draws the cursor on the letter x. Empty marks, ‹›, draw the
// thin cursor of insert mode.

import { DARK, SMALL_TEXT } from "./diagram.ts";
import { escapeText } from "./terminal.ts";

const WIDTH = 1040;
const KEYS_HEIGHT = 84;
const ROWS = 13;
const ROW_HEIGHT = 30;
const FONT_SIZE = 21;
const LETTER = 12.62; // the width of one letter at this size
const SCREEN = { left: 20, top: KEYS_HEIGHT, width: 1000, height: ROWS * ROW_HEIGHT + 34 };
export const SCREEN_HEIGHT = KEYS_HEIGHT + SCREEN.height + 20;

const PANEL = "#2e2e33";
const TEXT = "#d5d3cc";
const DIM = "#85858d";
const MATCH = "#ecc76a";
const FOCUS = "#7fd1c4";
const DIVIDER = "#55555d";
const PAPER = "#fbfaf7";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';

// A pane covers part of the screen: `left`, `right`, `top`, and `bottom`
// are fractions of it, from 0 to 1. `numbered` is the number of its first
// line, for a pane that shows a file. `status` is the line along its
// bottom, which in an editor names the mode and the file.
export type Pane = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  lines: string[];
  numbered?: number;
  status?: string;
  focused?: boolean;
};

// The box a search opens over the screen: what was typed, and the results
// under it, the first of which is the chosen one.
export type SearchBox = { title: string; typed: string; results: string[] };

// What one step shows. `keys` are the keys pressed to get here, and
// `typed` is text typed after them.
export type Screen = { keys?: string[]; typed?: string; panes: Pane[]; search?: SearchBox };

export function screenDrawing(screen: Screen): string {
  return (
    keysDrawing(screen.keys ?? [], screen.typed) +
    `<rect x="${SCREEN.left}" y="${SCREEN.top}" width="${SCREEN.width}" height="${SCREEN.height}" rx="12" fill="${PANEL}"/>` +
    screen.panes.map(paneDrawing).join("") +
    (screen.search ? searchDrawing(screen.search) : "")
  );
}

function keysDrawing(keys: string[], typed: string | undefined): string {
  const parts: string[] = [];
  let x = SCREEN.left + 8;
  for (const key of keys) {
    const width = Math.max(46, key.length * 13.4 + 24);
    parts.push(
      `<g class="new"><rect x="${x}" y="22" width="${width}" height="42" rx="8" fill="${PAPER}" stroke="${DARK}" stroke-width="2"/>` +
        `<text x="${x + width / 2}" y="51" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${escapeText(key)}</text></g>`,
    );
    x += width + 10;
  }
  if (typed) {
    parts.push(
      `<text x="${x + 8}" y="51" font-size="22" fill="${SMALL_TEXT}" class="new">${keys.length > 0 ? "then type" : "type"} ` +
        `<tspan ${MONO} fill="${DARK}">${escapeText(typed)}</tspan></text>`,
    );
  }
  return parts.join("");
}

function paneDrawing(pane: Pane): string {
  const left = SCREEN.left + pane.left * SCREEN.width;
  const right = SCREEN.left + pane.right * SCREEN.width;
  const top = SCREEN.top + pane.top * SCREEN.height;
  const bottom = SCREEN.top + pane.bottom * SCREEN.height;
  const parts: string[] = [];

  // A line between this pane and the one to its right or below it.
  if (pane.right < 1) parts.push(`<line x1="${right}" y1="${top + 6}" x2="${right}" y2="${bottom - 6}" stroke="${DIVIDER}" stroke-width="2"/>`);
  if (pane.bottom < 1) parts.push(`<line x1="${left + 6}" y1="${bottom}" x2="${right - 6}" y2="${bottom}" stroke="${DIVIDER}" stroke-width="2"/>`);
  if (pane.focused) {
    parts.push(
      `<rect x="${left + 5}" y="${top + 5}" width="${right - left - 10}" height="${bottom - top - 10}" rx="9" fill="none"` +
        ` stroke="${FOCUS}" stroke-width="2" class="new"/>`,
    );
  }

  pane.lines.forEach((line, index) => {
    const y = top + 38 + index * ROW_HEIGHT;
    let x = left + 22;
    if (pane.numbered !== undefined) {
      parts.push(`<text x="${x + 2 * LETTER}" y="${y}" font-size="${FONT_SIZE}" fill="${DIM}" text-anchor="end" ${MONO}>${pane.numbered + index}</text>`);
      x += 3.5 * LETTER;
    }
    parts.push(lineDrawing(line, x, y));
  });

  if (pane.status) {
    parts.push(lineDrawing(pane.status, left + 22, bottom - 16, DIM));
  }
  return parts.join("");
}

function searchDrawing(search: SearchBox): string {
  const width = 700;
  const height = (search.results.length + 1) * ROW_HEIGHT + 52;
  const left = SCREEN.left + (SCREEN.width - width) / 2;
  const top = SCREEN.top + (SCREEN.height - height) / 2;
  const parts = [
    `<g class="new"><rect x="${left}" y="${top}" width="${width}" height="${height}" rx="10" fill="#3b3b42" stroke="${DIM}" stroke-width="2"/>` +
      `<text x="${left + 22}" y="${top + 36}" font-size="${FONT_SIZE}" fill="${DIM}" ${MONO}>${search.title} &gt; ` +
      `<tspan fill="#ffffff">${escapeText(search.typed)}</tspan></text>` +
      `<line x1="${left + 12}" y1="${top + 50}" x2="${left + width - 12}" y2="${top + 50}" stroke="${DIVIDER}" stroke-width="2"/>` +
      `<rect x="${left + 10}" y="${top + 58}" width="${width - 20}" height="${ROW_HEIGHT}" rx="6" fill="#4a4a53"/>`,
  ];
  search.results.forEach((result, index) => {
    parts.push(lineDrawing(result, left + 22, top + 80 + index * ROW_HEIGHT));
  });
  parts.push("</g>");
  return parts.join("");
}

// One line of text starting at (x, y), with its marks drawn.
function lineDrawing(line: string, x: number, y: number, fill = TEXT): string {
  const parts: string[] = [];
  let column = 0;
  for (const [, matched, cursor, plain] of line.matchAll(/«([^»]*)»|‹([^›]*)›|([^«‹]+)/g)) {
    const at = x + column * LETTER;
    if (cursor !== undefined) {
      const width = cursor === "" ? 3 : LETTER;
      parts.push(`<rect x="${at}" y="${y - 21}" width="${width}" height="27" fill="${TEXT}"/>`);
      if (cursor !== "") parts.push(textDrawing(cursor, at, y, PANEL));
      column += cursor.length;
    } else if (matched !== undefined) {
      parts.push(textDrawing(matched, at, y, MATCH, true));
      column += matched.length;
    } else {
      parts.push(textDrawing(plain, at, y, fill));
      column += plain.length;
    }
  }
  return parts.join("");
}

function textDrawing(words: string, x: number, y: number, fill: string, bold = false): string {
  return (
    `<text x="${x}" y="${y}" font-size="${FONT_SIZE}" fill="${fill}" font-weight="${bold ? 600 : 400}"` +
    ` style="white-space: pre" ${MONO}>${escapeText(words)}</text>`
  );
}

export { WIDTH as SCREEN_WIDTH };
