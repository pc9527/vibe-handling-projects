// The scrolling logic, with no UI in it. The position lives in an animated value y: how far the script has moved up, 0 at the start.
// Scrolling is left to the UI thread at a constant speed; this code only steps in on play, pause, and speed changes.
import { computed, createAnimatedValue, effect, signal } from "nsh";
import type { AnimatedValue, PanEvent } from "nsh";
import { clamp, durationSeconds, pointsPerSecond } from "./script";

const HIDE_TOOLS_AFTER = 2500; // how long after play starts before the toolbar hides
const TICK = 500; // how often the position readout refreshes
const WATCHDOG_TICK = 100; // how often the position is checked
const WATCHDOG_LAG = 0.4; // behind by more than this many seconds of travel counts as a stalled picture
const EDGE = 0.5; // this close to the end counts as the end

export function createPlayer(options: { speed: () => number; font: () => number; countdown: () => number }) {
  const playing = signal(false);
  const counting = signal(false);
  const countLeft = signal(0);
  const toolsHidden = signal(false);
  const stageHeight = signal(0);
  const contentHeight = signal(0);
  /** Points scrolled so far. Exact while stopped; while playing it updates every TICK ms. */
  const pos = signal(0);

  /** How many points there are to scroll from start to end: the first line starts on the guide line, and the last line stops on it. */
  const max = computed(() => Math.max(0, contentHeight() - stageHeight()));
  const y = createAnimatedValue(0);
  /** A second copy of max, for the progress bar on the UI thread. At least 1, so there is no division by zero. */
  const reach = createAnimatedValue(1);

  let at = 0; // the calculated position
  let run = 0; // a new number for every play, pause, and drag, so a late result from an old one is ignored
  let startedAt = 0; // when this play started
  let startedFrom = 0;
  let startedSpeed = 0; // points per second for this play, so a speed change along the way does not mess up the math
  let countTimer: ReturnType<typeof setInterval> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  const velocity = () => pointsPerSecond(options.speed(), options.font());

  /** While playing, works out the current position from the clock instead of waiting for the UI thread to answer. */
  const estimate = () => clamp(startedFrom + (startedSpeed * (Date.now() - startedAt)) / 1000, 0, max());

  /** Stops at a given position. */
  function seek(point: number) {
    run++;
    at = clamp(point, 0, max());
    y.set(-at);
    pos.set(at);
  }

  async function play() {
    const total = max();
    if (total <= 0) return;
    if (at >= total - EDGE) seek(0); // tapped again at the end: start over
    playing.set(true);
    run++;
    y.set(-at); // set off from the calculated position, not from wherever the animated value may have fallen behind to
    startedFrom = at;
    startedSpeed = velocity();
    startedAt = Date.now();
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (playing()) toolsHidden.set(true);
    }, HIDE_TOOLS_AFTER);
    const { finished } = await y.timing(-total, {
      duration: durationSeconds(total - at, options.speed(), options.font()) * 1000,
      easing: "linear",
    });
    if (!finished) return; // paused, or taken over by a newer play
    finish();
  }

  function finish() {
    run++;
    clearTimeout(hideTimer);
    at = max();
    y.set(-at);
    pos.set(at);
    playing.set(false);
    toolsHidden.set(false);
  }

  function pause() {
    if (!playing()) return;
    run++;
    playing.set(false);
    at = estimate();
    pos.set(at);
    toolsHidden.set(false);
    clearTimeout(hideTimer);
    const id = run;
    y.stop().then(({ value }) => {
      // The UI thread reports back where it really stopped, which is more accurate than the clock-based estimate
      if (id === run) {
        at = clamp(-value, 0, max());
        pos.set(at);
      }
    });
  }

  function stopCount() {
    clearInterval(countTimer);
    countTimer = undefined;
    counting.set(false);
    countLeft.set(0);
  }

  function startCountdown() {
    const seconds = options.countdown();
    if (!seconds) {
      play();
      return;
    }
    counting.set(true);
    toolsHidden.set(true);
    let left = seconds;
    countLeft.set(left);
    countTimer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        countLeft.set(left);
        return;
      }
      stopCount();
      play();
    }, 1000);
  }

  function cancelCount() {
    stopCount();
    toolsHidden.set(false);
  }

  function toggle() {
    if (counting()) {
      cancelCount();
    } else if (playing()) {
      pause();
    } else {
      startCountdown();
    }
  }

  /** Stops everything: cancels the countdown too, and leaves the position where it is. */
  function halt() {
    cancelCount();
    pause();
  }

  /** Speed change while playing: carries on from the current position at the new speed, without a jump. */
  function speedChanged() {
    if (!playing()) return;
    run++;
    at = estimate();
    play();
  }

  /** Drag released: stops where it was dropped; anything dragged past the edge bounces back. */
  function panEnd(e: PanEvent) {
    const dropped = -(e.value?.y ?? -at);
    seek(dropped);
    if (Math.abs(at - dropped) > EDGE) y.timing(-at, { duration: 160, easing: "easeOut" });
  }

  /** Switching scripts: stop and go back to the start. */
  function reset() {
    halt();
    seek(0);
  }

  // The layout changed (text size, orientation, script switch): keep the same relative position
  let knownMax = 0;
  effect(() => {
    const total = max();
    reach.set(Math.max(1, total));
    const previous = knownMax;
    knownMax = total;
    if (previous > 0 && Math.abs(previous - total) > EDGE) {
      seek((at / previous) * total);
      if (playing()) play();
    }
  });

  // While playing, check the position every 100 ms. One, to feed the time left and the progress bar. Two, as a safety net:
  // the animation follows screen refreshes, and when the window is covered or the browser saves power, the screen stops refreshing and the script stops moving.
  // When the animated value is behind where the clock says it should be, nudge it there and carry on.
  let shownAt = 0;
  effect(() => {
    if (!playing()) return;
    let busy = false;
    const timer = setInterval(() => {
      if (busy) return;
      busy = true;
      y.getValue().then((value) => {
        busy = false;
        if (!playing()) return;
        const here = clamp(-value, 0, max());
        const expected = estimate();
        if (Math.abs(here - expected) > WATCHDOG_LAG * startedSpeed) {
          seek(expected);
          if (at >= max() - EDGE) finish();
          else play();
        } else if (Date.now() - shownAt >= TICK) {
          shownAt = Date.now();
          pos.set(here);
        }
      });
    }, WATCHDOG_TICK);
    return () => clearInterval(timer);
  });

  return {
    playing,
    counting,
    countLeft,
    toolsHidden,
    pos,
    max,
    stageHeight,
    y,
    reach,
    toggle,
    play,
    pause,
    halt,
    seek,
    reset,
    speedChanged,
    panEnd,
    setStageHeight: stageHeight.set,
    setContentHeight: contentHeight.set,
  };
}

export type Player = ReturnType<typeof createPlayer>;
