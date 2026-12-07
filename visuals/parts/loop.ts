// Plays a drawing that is a function of the time. On a lesson page it runs
// by itself and starts again when it reaches `lastTime`. On a slide it
// waits at the end of each step for the teacher and does not start again.
// It is in parts/ because it is not a visual by itself: visuals import it.

import type { Figure } from "canon";

export function playLoop(
  host: HTMLElement,
  figure: Figure,
  stepStartTimes: number[],
  lastTime: number,
  draw: (time: number) => void,
): void {
  const isOnSlide = host.hasAttribute("stepped");
  const timeline = figure.timeline(stepStartTimes);
  let lastTick: number | undefined;
  let frameRequest = 0;
  const tick = (now: number) => {
    const seconds = lastTick === undefined ? 0 : Math.min((now - lastTick) / 1000, 0.1);
    lastTick = now;
    let time = timeline.advance(seconds);
    if (time >= lastTime && !isOnSlide) {
      timeline.restart();
      time = 0;
    }
    draw(time);
    frameRequest = requestAnimationFrame(tick);
  };
  frameRequest = requestAnimationFrame(tick);
  figure.onPrint(() => {
    cancelAnimationFrame(frameRequest);
    draw(lastTime);
  });
  figure.onDispose(() => cancelAnimationFrame(frameRequest));
}
