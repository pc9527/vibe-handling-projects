// Settings, edited scripts, and the current script. The signals stay in this file; everything outside reads and writes through these functions.
import { computed, setColorScheme, signal } from "nsh";
import { Storage } from "nsh";
import { countWords, parseScript, type Count, type Line } from "./script";
import { BUILTIN, ORDER } from "./scripts";

export type Settings = {
  key: string; // which script is open
  speed: number; // 5 to 80, default 32
  font: number; // text size, 26 to 72
  countdown: number; // seconds to count down before playing, 0 is off
  theme: "dark" | "light";
};

const DEFAULTS: Settings = { key: ORDER[0], speed: 32, font: 40, countdown: 3, theme: "dark" };

const settings = signal<Settings>(DEFAULTS);
/** Scripts edited in the editor: key is the script's key, value is the full text. Scripts never edited are not in here. */
const edits = signal<Record<string, string>>({});

export const currentSettings = () => settings();
export const isEdited = (key: string) => key in edits();
export const scriptName = (key: string) => BUILTIN[key].name;
export const scriptKeys = () => ORDER;

/** Full text of the current script. custom only uses the edited copy. */
export const currentText = computed(() => {
  const { key } = settings();
  const edited = edits()[key];
  if (key === "custom") return edited ?? "";
  return edited ?? BUILTIN[key].text;
});

export const currentLines = computed(() => parseScript(currentText()));
export const currentCount = computed<Count>(() => countWords(currentLines()));

/** Reads back the settings and scripts stored on this device. Until it finishes, the UI runs on defaults. */
export async function load(): Promise<void> {
  try {
    const [savedSettings, savedEdits] = await Promise.all([Storage.getItem("settings"), Storage.getItem("scripts")]);
    if (savedSettings) settings.set(tidy({ ...DEFAULTS, ...JSON.parse(savedSettings) }));
    if (savedEdits) edits.set(JSON.parse(savedEdits) ?? {});
  } catch (error) {
    console.warn("Could not read saved data, using defaults", error);
  }
  setColorScheme(settings().theme);
}

/** A stored value was not necessarily written by this code: hand-edited, from an older version, from another device. */
function tidy(value: Settings): Settings {
  return {
    key: ORDER.includes(value.key) ? value.key : DEFAULTS.key,
    speed: clamp(value.speed, 5, 80, 32),
    font: clamp(value.font, 26, 72, 40),
    countdown: [0, 3, 5, 10].includes(value.countdown) ? value.countdown : 3,
    theme: value.theme === "light" ? "light" : "dark",
  };
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function commit() {
  Storage.setItem("settings", JSON.stringify(settings())).catch(() => {});
  Storage.setItem("scripts", JSON.stringify(edits())).catch(() => {});
}

function update(patch: Partial<Settings>) {
  settings.update((s) => ({ ...s, ...patch }));
  commit();
}

export const setSpeed = (speed: number) => update({ speed: clamp(Math.round(speed), 5, 80, 32) });
export const setFont = (font: number) => update({ font: clamp(Math.round(font), 26, 72, 40) });
export const setCountdown = (countdown: number) => update({ countdown });
export const setScript = (key: string) => {
  if (ORDER.includes(key)) update({ key });
};

export function toggleTheme() {
  const theme = settings().theme === "dark" ? "light" : "dark";
  setColorScheme(theme);
  update({ theme });
}

export function saveEdit(key: string, text: string) {
  edits.update((all) => ({ ...all, [key]: text }));
  commit();
}

/** Goes back to the built-in version in the file. */
export function resetEdit(key: string) {
  edits.update((all) => {
    const rest = { ...all };
    delete rest[key];
    return rest;
  });
  commit();
}
