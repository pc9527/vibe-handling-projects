// Script format, counting, and conversions. No UI here, so it can be tested on its own.

/** One run of text inside a line. A placeholder is an inline [ ]. */
export type Segment = { text: string; placeholder: boolean };

/** One line of a script. cue is a whole line wrapped in (( )); gap is the paragraph space left by a blank line. */
export type Line = { kind: "text"; segments: Segment[] } | { kind: "cue"; text: string } | { kind: "gap" };

export type Count = { cjk: number; words: number; total: number; unit: "chars" | "words" };

/** One sentence per line. A whole line wrapped in (( )) is a stage cue; an inline [ ] is a placeholder. A run of blank lines counts as one gap. */
export function parseScript(source: string): Line[] {
  const lines: Line[] = [];
  let gap = true;
  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) {
      if (!gap) lines.push({ kind: "gap" });
      gap = true;
      continue;
    }
    gap = false;
    if (/^\(\(.*\)\)$/.test(line)) {
      lines.push({ kind: "cue", text: line });
      continue;
    }
    const segments: Segment[] = [];
    let at = 0;
    for (const hit of line.matchAll(/\[([^\]]+)\]/g)) {
      if (hit.index > at) segments.push({ text: line.slice(at, hit.index), placeholder: false });
      segments.push({ text: hit[0], placeholder: true });
      at = hit.index + hit[0].length;
    }
    if (at < line.length) segments.push({ text: line.slice(at), placeholder: false });
    lines.push({ kind: "text", segments });
  }
  // Blank lines at the end leave no gap, or the scroll would end on a strip of white space
  while (lines.length > 0 && lines[lines.length - 1].kind === "gap") lines.pop();
  return lines;
}

/** Counts what gets read aloud: Chinese by character, English by word. Cue lines are excluded. */
export function countWords(lines: Line[]): Count {
  const body = lines
    .filter((line) => line.kind === "text")
    .map((line) => (line.kind === "text" ? line.segments.map((s) => s.text).join("") : ""))
    .join("\n");
  const cjk = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const words = (body.replace(/[\u3400-\u9fff]/g, " ").match(/[A-Za-z0-9'’\-]+/g) ?? []).length;
  const total = cjk + words;
  return { cjk, words, total, unit: cjk > total * 0.3 ? "chars" : "words" };
}

/** Seconds written as m:ss. */
export function formatTime(seconds: number): string {
  const sec = Math.max(0, Math.round(seconds));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

/** Scroll speed in points per second. Change the text size and the reading pace stays the same. */
export function pointsPerSecond(speed: number, font: number): number {
  return (speed * font) / 40;
}

/** How many seconds it takes to scroll the whole distance. */
export function durationSeconds(distance: number, speed: number, font: number): number {
  return distance / pointsPerSecond(speed, font);
}

export const SPEED = { min: 5, max: 80, step: 1, default: 32 } as const;
export const FONT = { min: 26, max: 72, step: 4, default: 40 } as const;
export const COUNTDOWN = [0, 3, 5, 10] as const;
export const GUIDE = 0.35; // how far down the screen the guide line sits

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
