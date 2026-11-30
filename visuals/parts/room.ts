// The course's room, drawn from above as SVG. The sizes are the ones in
// code/robot/room.xml: the room is 5 m by 4 m, with one inner wall, a
// crate, and two pillars. It is in parts/ because it is not a visual by itself: visuals import it.

import { cssColor, palette } from "canon";

export const ROOM_WIDTH = 5; // meters
export const ROOM_HEIGHT = 4; // meters
export const ROBOT_RADIUS = 0.105; // meters
export const START: [number, number] = [0.6, 0.6];
export const GOAL: [number, number] = [4.4, 0.6];

const OBSTACLE = "#cfccc4";
const FLOOR = "#fbfaf7";

// Where a point of the room is on the drawing. The room's corner (0, 0) is
// at the lower left, and `scale` is the drawing's units per meter.
export type RoomPlace = { left: number; top: number; scale: number };

export function inRoom(place: RoomPlace, x: number, y: number): [number, number] {
  return [place.left + x * place.scale, place.top + (ROOM_HEIGHT - y) * place.scale];
}

// The floor, the walls, and the obstacles.
export function roomDrawing(place: RoomPlace): string {
  const { scale } = place;
  const box = (centerX: number, centerY: number, halfX: number, halfY: number) => {
    const [x, y] = inRoom(place, centerX - halfX, centerY + halfY);
    return `<rect x="${x}" y="${y}" width="${2 * halfX * scale}" height="${2 * halfY * scale}" fill="${OBSTACLE}"/>`;
  };
  const pillar = (centerX: number, centerY: number) => {
    const [x, y] = inRoom(place, centerX, centerY);
    return `<circle cx="${x}" cy="${y}" r="${0.15 * scale}" fill="${OBSTACLE}"/>`;
  };
  return (
    `<rect x="${place.left}" y="${place.top}" width="${ROOM_WIDTH * scale}" height="${ROOM_HEIGHT * scale}"` +
    ` fill="${FLOOR}" stroke="${cssColor(palette.muted)}" stroke-width="${scale * 0.03}"/>` +
    box(2.5, 1.4, 0.05, 1.4) + // the inner wall
    box(1.2, 2.6, 0.3, 0.2) + // the crate
    pillar(3.6, 2.9) +
    pillar(3.9, 1.3)
  );
}

// The robot: a disc with a line toward its front. It is dark unless a
// `color` is given.
export function robotDrawing(
  place: RoomPlace, x: number, y: number, heading: number, color: string = cssColor(palette.dark),
): string {
  const [centerX, centerY] = inRoom(place, x, y);
  const [noseX, noseY] = inRoom(place, x + 0.22 * Math.cos(heading), y + 0.22 * Math.sin(heading));
  return (
    `<circle cx="${centerX}" cy="${centerY}" r="${ROBOT_RADIUS * place.scale}" fill="${color}"/>` +
    `<line x1="${centerX}" y1="${centerY}" x2="${noseX}" y2="${noseY}" stroke="${color}" stroke-width="${place.scale * 0.03}"/>`
  );
}

// The goal: a teal ring.
export function goalDrawing(place: RoomPlace): string {
  const [x, y] = inRoom(place, GOAL[0], GOAL[1]);
  return (
    `<circle cx="${x}" cy="${y}" r="${0.07 * place.scale}" fill="none"` +
    ` stroke="${cssColor(palette.teal)}" stroke-width="${place.scale * 0.03}"/>`
  );
}
