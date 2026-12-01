// A terminal drawn as SVG: a dark panel with the last few lines that were
// typed and printed. It is in parts/ because it is not a visual by
// itself: visuals import it.

const ROWS = 10; // how many rows the panel shows
const COLUMNS = 66; // how many characters fit in a row
const LINE_HEIGHT = 34;
const FONT_SIZE = 23;
const PADDING = 28;
export const TERMINAL_HEIGHT = ROWS * LINE_HEIGHT + 40;

const PANEL = "#2e2e33";
const PROMPT = "#9a9aa2";
const COLORS = {
  command: "#ffffff",
  plain: "#d5d3cc",
  error: "#f0958a",
  added: "#7fd1c4",
  removed: "#f0958a",
  note: PROMPT,
};

// A command is what the person typed, and is drawn after its prompt,
// which is "$ " unless another is given. A note is not part of the
// terminal: it says what happened outside it ("a new terminal"). The
// other kinds are what a program printed.
export type Line = { text: string; kind?: keyof typeof COLORS; prompt?: string };

export function command(text: string, prompt = "$ "): Line {
  return { text, kind: "command", prompt };
}

export function note(text: string): Line {
  return { text: `# ${text}`, kind: "note" };
}

// The panel at (left, top). The lines from `firstNew` on are the ones the
// current step added: they fade in, and the older ones are dimmed. A line
// too long for the panel goes on to the next row, and when there are more
// rows than fit, the oldest are left out, as in a real terminal.
export function terminalDrawing(left: number, top: number, width: number, lines: Line[], firstNew: number): string {
  const rows = lines.flatMap((line, index) => {
    const kind = line.kind ?? "plain";
    const prompt = kind === "command" ? (line.prompt ?? "$ ") : "";
    const text = prompt + line.text;
    const pieces = text.match(new RegExp(`.{1,${COLUMNS}}`, "g")) ?? [""];
    return pieces.map((piece, pieceIndex) => ({
      piece,
      kind,
      isNew: index >= firstNew,
      prompt: pieceIndex === 0 ? prompt : "",
    }));
  });

  const parts = [`<rect x="${left}" y="${top}" width="${width}" height="${TERMINAL_HEIGHT}" rx="12" fill="${PANEL}"/>`];
  rows.slice(-ROWS).forEach((row, rowNumber) => {
    const words = `<tspan fill="${PROMPT}">${escapeText(row.prompt)}</tspan>${escapeText(row.piece.slice(row.prompt.length))}`;
    parts.push(
      `<text x="${left + PADDING}" y="${top + 46 + rowNumber * LINE_HEIGHT}" font-size="${FONT_SIZE}"` +
        ` font-family="ui-monospace, Menlo, Consolas, monospace" style="white-space: pre"` +
        ` fill="${COLORS[row.kind]}" opacity="${row.isNew ? 1 : 0.45}"${row.isNew ? ' class="new"' : ""}>${words}</text>`,
    );
  });
  return parts.join("");
}

export function escapeText(words: string): string {
  return words.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}
