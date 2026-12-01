// A git history drawn as SVG: a box for each commit, a line from each
// commit to the one before it, and a pill for each branch name on the
// commit it points at. It is in parts/ because it is not a visual by
// itself: visuals import it.

import { DARK, MUTED } from "./diagram.ts";

const COLUMN_WIDTH = 300;
const FIRST_COLUMN = 220;
const ROW_Y = [160, 250];
const BOX_WIDTH = 132;
const BOX_HEIGHT = 46;
const PILL_HEIGHT = 34;
const PAPER = "#fbfaf7";
const MONO = 'font-family="ui-monospace, Menlo, Consolas, monospace"';

// How tall the drawing is with one row of commits, and with two.
export const ONE_ROW_HEIGHT = 215;
export const TWO_ROW_HEIGHT = 375;

// A commit sits at a column, counted from the left, and in row 0 or 1.
// `before` names the commits it comes after. A dashed commit is one that
// is not in our history yet, and `id` is then a few words about it.
export type Commit = { id: string; column: number; row: 0 | 1; color: string; before?: string[]; dashed?: boolean };

// A branch name and the commit it points at. `current` is the branch we
// are on, and `server` is a name such as origin/main.
export type Name = { name: string; at: string; current?: boolean; server?: boolean };

// `moved` lists the commits and names that the current step added or
// moved, which fade in.
export function commitsDrawing(commits: Commit[], names: Name[], moved: string[]): string {
  const byId = new Map(commits.map((commit) => [commit.id, commit]));
  const center = (commit: Commit): [number, number] => [FIRST_COLUMN + commit.column * COLUMN_WIDTH, ROW_Y[commit.row]];
  const fade = (key: string) => (moved.includes(key) ? ' class="new"' : "");
  const parts: string[] = [];

  for (const commit of commits) {
    const [x, y] = center(commit);
    for (const earlierId of commit.before ?? []) {
      const [earlierX, earlierY] = center(byId.get(earlierId)!);
      parts.push(
        `<line x1="${earlierX + BOX_WIDTH / 2}" y1="${earlierY}" x2="${x - BOX_WIDTH / 2}" y2="${y}"` +
          ` stroke="${MUTED}" stroke-width="3"${commit.dashed ? ' stroke-dasharray="9 7"' : ""}${fade(commit.id)}/>`,
      );
    }
  }

  for (const commit of commits) {
    const [x, y] = center(commit);
    parts.push(
      `<g${fade(commit.id)}>` +
        `<rect x="${x - BOX_WIDTH / 2}" y="${y - BOX_HEIGHT / 2}" width="${BOX_WIDTH}" height="${BOX_HEIGHT}" rx="10"` +
        ` fill="${PAPER}" stroke="${commit.color}" stroke-width="3"${commit.dashed ? ' stroke-dasharray="9 7"' : ""}/>` +
        `<text x="${x}" y="${y + 8}" font-size="22" text-anchor="middle" fill="${DARK}" ${MONO}>${commit.id}</text>` +
        `</g>`,
    );
  }

  // The names on a commit are stacked away from the other row: above a
  // commit in row 0, and below one in row 1.
  const placed = new Map<string, number>();
  for (const name of names) {
    const commit = byId.get(name.at)!;
    const [x, y] = center(commit);
    const place = placed.get(name.at) ?? 0;
    placed.set(name.at, place + 1);
    const away = commit.row === 0 ? -1 : 1;
    const pillY = y + away * (BOX_HEIGHT / 2 + 14 + PILL_HEIGHT / 2 + place * (PILL_HEIGHT + 6));
    const width = name.name.length * 13.4 + 30;
    const fill = name.current ? DARK : PAPER;
    const stroke = name.server ? MUTED : DARK;
    const textFill = name.current ? "#ffffff" : name.server ? "#6b675f" : DARK;
    parts.push(
      `<g${fade(name.name)}>` +
        (place === 0
          ? `<line x1="${x}" y1="${y + (away * BOX_HEIGHT) / 2}" x2="${x}" y2="${pillY - (away * PILL_HEIGHT) / 2}" stroke="${stroke}" stroke-width="2"/>`
          : "") +
        `<rect x="${x - width / 2}" y="${pillY - PILL_HEIGHT / 2}" width="${width}" height="${PILL_HEIGHT}" rx="${PILL_HEIGHT / 2}"` +
        ` fill="${fill}" stroke="${stroke}" stroke-width="2"${name.server ? ' stroke-dasharray="6 5"' : ""}/>` +
        `<text x="${x}" y="${pillY + 7}" font-size="22" text-anchor="middle" fill="${textFill}" ${MONO}>${name.name}</text>` +
        `</g>`,
    );
  }
  return parts.join("");
}
