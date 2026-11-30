// The teleprompter's user flows. Runs on a clock the test can turn, so "played for five seconds" does not take five real seconds.
import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

const FIRST = "This is a demo script.";
const TITLE = "Demo · How this teleprompter works";

// The size of an iPad in landscape. On phones and tablets the screen size is set by the device and a test cannot pass one, so the device's own is used.
const openWide = async (storage?: Record<string, string>): Promise<App> => {
  const options = { width: 1180, height: 820, clock: {}, storage };
  return open("./App.tsx", options).catch((error: unknown) => {
    if ((error as { code?: string })?.code === "ERR_NSH_TEST_UNSUPPORTED") return open("./App.tsx", { clock: {}, storage });
    throw error;
  });
};

// The test harness has a quirk: while an animation is running, every step (read-only queries included) turns the fake clock a little further.
// So "played for five seconds" can only be queried once, and the answer is only pinned down to somewhere between five and ten seconds. Once stopped there is no animation, and time is exact.

/** The seconds shown after "Left" in the info line. */
function remaining(app: App): number {
  return seconds(app, /Total \d+:\d\d · Left (\d+):(\d\d) · About \d+ (words|chars)$/);
}

/** The seconds shown after "Total" in the info line. */
function total(app: App): number {
  return seconds(app, /^Total (\d+):(\d\d) · Left \d+:\d\d · About \d+ (words|chars)$/);
}

function seconds(app: App, pattern: RegExp): number {
  const line = app.texts().find((text) => /^Total /.test(text));
  const hit = line && pattern.exec(line);
  if (!hit) throw new Error(`Info line not found; on screen: ${JSON.stringify(app.texts().slice(-6))}`);
  return Number(hit[1]) * 60 + Number(hit[2]);
}

function words(app: App): number {
  return Number(/About (\d+) /.exec(app.texts().find((text) => /^Total /.test(text)) ?? "")?.[1] ?? NaN);
}

/** A headless environment cannot draw, a real window can. Two tests can only run headless. */
async function headless(app: App): Promise<boolean> {
  try {
    await app.screenshot();
    return false;
  } catch {
    return true;
  }
}

test("opens on the demo script, with the first line sitting on the guide line", async () => {
  const app = await openWide();
  expect(app.texts()).toContain(FIRST);
  expect(words(app)).toBe(81);
  expect(app.texts()).toContain(TITLE);
  const first = app.layout(`text:/^\\(\\(A line wrapped/`);
  const stage = app.layout("id:stage");
  expect(first).not.toBeNull();
  expect(stage).not.toBeNull();
  // The guide line sits 35% of the way down the stage; the cue line also carries its own 44pt top margin
  const guide = stage!.height * 0.35;
  expect(first!.y).toBeGreaterThanOrEqual(guide);
  expect(first!.y).toBeLessThan(guide + 80);
  expect(app.shows("label:Play")).toBe(true);
});

test("tap the screen: counts down three seconds and starts scrolling; tap again and it stops", async () => {
  const app = await openWide();
  await app.press("id:stage");
  expect(app.texts()).toContain("3");
  await app.clock!.runFor(1000);
  expect(app.texts()).toContain("2");
  await app.clock!.runFor(2000);
  expect(app.shows("label:Pause")).toBe(true);

  const before = remaining(app);
  await app.clock!.runFor(5000);
  const elapsed = before - remaining(app);
  expect(elapsed).toBeGreaterThanOrEqual(5); // at the default speed, five seconds covers at least five seconds' worth
  expect(elapsed).toBeLessThan(10);
  expect(app.shows("id:countdown")).toBe(false);
  expect(app.viewStyle("id:toolbar")).toMatchObject({ opacity: 0 }); // the toolbar hides once playing

  await app.press("id:stage");
  expect(app.shows("label:Play")).toBe(true);
  const stopped = remaining(app);
  await app.clock!.runFor(4000);
  expect(remaining(app)).toBe(stopped);
  expect(app.viewStyle("id:toolbar")).toMatchObject({ opacity: 1 });
});

test("drag up or down while paused to look around; it does not start playing by itself after the drag", async () => {
  const app = await openWide();
  const before = remaining(app);
  await app.drag("id:stage", { x: 0, y: -160 });
  expect(before - remaining(app)).toBe(5); // 160 points, 32 points per second
  expect(app.shows("label:Play")).toBe(true);
  await app.press("id:top");
  expect(remaining(app)).toBe(before);
});

test("speed and text size", async () => {
  const app = await openWide();
  const total = remaining(app);
  await app.press("id:speed-up");
  expect(app.texts()).toContain("33");
  // One step faster and the total is shorter by exactly that step: at 33 instead of 32 the time scales by 32/33
  expect(Math.abs(remaining(app) - total * (32 / 33))).toBeLessThan(1);
  await app.press("id:speed-down");
  await app.press("id:speed-down");
  expect(app.texts()).toContain("31");

  await app.press("id:font-up");
  expect(app.spanStyle(`text:${FIRST}`)).toMatchObject({ fontSize: 44 });
  // The text size changed but the reading time barely did: the script got longer by the same factor the speed got faster
  expect(Math.abs(remaining(app) - total)).toBeLessThan(total * 0.05);
});

test("invert colors", async () => {
  const app = await openWide();
  expect(app.viewStyle("id:root")).toMatchObject({ backgroundColor: "#000000ff" });
  await app.press("id:theme");
  expect(app.viewStyle("id:root")).toMatchObject({ backgroundColor: "#f4f4f4ff" });
});

test("keyboard shortcuts on a computer: space, up and down, left and right", async () => {
  const app = await openWide();
  await app.keyboard.press("up");
  expect(app.texts()).toContain("33");
  await app.keyboard.press("down");
  expect(app.texts()).toContain("32");
  const before = remaining(app);
  await app.keyboard.press("right");
  expect(before - remaining(app)).toBeGreaterThan(15); // pages forward by 80% of a screen
  await app.keyboard.press("left");
  expect(remaining(app)).toBe(before);
  await app.keyboard.press("space");
  expect(app.texts()).toContain("3");
});

test("edit, save, and restore the original", async () => {
  const app = await openWide();
  await app.press("id:edit");
  expect(app.shows("id:editor")).toBe(true);
  expect(app.value("id:draft")?.startsWith("((A line wrapped")).toBe(true);
  await app.clear("id:draft");
  await app.type("id:draft", "Line one.\nLine two.");
  await app.press("id:save");
  expect(app.shows("id:editor")).toBe(false);
  expect(app.texts()).toContain("Line one.");
  expect(words(app)).toBe(4);
  expect(app.texts()).toContain(`${TITLE} ✎`);
  expect(JSON.parse(app.storage().scripts).demo).toBe("Line one.\nLine two.");

  await app.press("id:edit");
  await app.press("id:restore");
  expect(words(app)).toBe(81);
  expect(app.texts()).toContain(TITLE);
  expect(app.texts()).not.toContain(`${TITLE} ✎`);
  expect(app.storage().scripts).toBe("{}");
});

test("import a file: it goes into Custom and does not overwrite the built-in script", async () => {
  const app = await openWide();
  if (!(await headless(app))) return; // a real window opens the system's own file picker, which a test cannot feed a file
  app.onPick(() => [{ name: "notes.md", type: "text/markdown", data: new TextEncoder().encode("Imported line.") }]);
  await app.press("id:edit");
  await app.press("id:import");
  expect(app.value("id:draft")).toBe("Imported line.");
  await app.press("id:save");
  expect(app.texts()).toContain("Imported line.");
  expect(app.texts()).toContain("Custom ✎");
  expect(words(app)).toBe(2);
});

test("settings and edited scripts are saved and still there next time", async () => {
  const app = await openWide();
  await app.press("id:speed-up");
  await app.press("id:theme");
  await app.press("id:font-up");
  expect(JSON.parse(app.storage().settings)).toMatchObject({ speed: 33, font: 44, theme: "light", key: "demo" });

  const again = await openWide({ settings: app.storage().settings });
  expect(again.texts()).toContain("33");
  expect(again.viewStyle("id:root")).toMatchObject({ backgroundColor: "#f4f4f4ff" });
  expect(again.spanStyle(`text:${FIRST}`)).toMatchObject({ fontSize: 44 });
});

test("switching to another app stops playback", async () => {
  const app = await openWide();
  if (!(await headless(app))) return; // in a real window the test tools cannot yet play "switched to the background"
  await app.press("id:stage");
  await app.clock!.runFor(3000);
  expect(app.shows("label:Pause")).toBe(true);
  await app.setLifecycle("background");
  expect(app.shows("label:Play")).toBe(true);
  const stopped = remaining(app);
  await app.clock!.runFor(4000);
  expect(remaining(app)).toBe(stopped);
});

test("Custom is empty: it points you to the editor, and pressing play does nothing", async () => {
  const app = await openWide({ settings: '{"key":"custom","speed":32,"font":40,"countdown":3,"theme":"dark"}' });
  expect(app.shows("id:empty")).toBe(true);
  expect(app.texts()).toContain("((Nothing here yet. Tap Edit below and paste in your script.))");
  await app.press("id:stage");
  await app.press("id:play");
  expect(app.shows("id:countdown")).toBe(false);
  expect(app.shows("label:Pause")).toBe(false);
  expect(app.viewStyle("id:toolbar")).toMatchObject({ opacity: 1 });
});

test("it stops by itself at the end; tap again to start over", async () => {
  const app = await openWide({
    settings: '{"key":"custom","speed":32,"font":40,"countdown":0,"theme":"dark"}',
    scripts: '{"custom":"One short line."}',
  });
  expect(words(app)).toBe(3);
  const total = remaining(app);
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThan(10);
  await app.press("id:stage");
  expect(app.shows("label:Pause")).toBe(true);
  await app.clock!.runFor(10_000);
  expect(app.shows("label:Play")).toBe(true);
  expect(remaining(app)).toBe(0);
  expect(app.viewStyle("id:toolbar")).toMatchObject({ opacity: 1 });

  await app.press("id:stage");
  expect(app.shows("label:Pause")).toBe(true);
  expect(remaining(app)).toBeGreaterThan(0); // running again from the start, already moving
  expect(remaining(app)).toBeLessThanOrEqual(total);
});

test("after the window narrows and the script gets longer, the reading position stays at the same proportion", async () => {
  const app = await openWide();
  const totalBefore = total(app);
  await app.drag("id:stage", { x: 0, y: -320 }); // 320 points, ten seconds' worth
  expect(totalBefore - remaining(app)).toBe(10);
  try {
    await app.setViewport(600, 900);
  } catch (error) {
    // Phone and tablet simulators keep the device's screen size, which a test cannot change
    if (/keeps its device's size/.test(String((error as Error)?.message))) return;
    throw error;
  }
  expect(app.layout("id:stage")?.width).toBe(600);
  const totalAfter = total(app);
  expect(totalAfter).toBeGreaterThan(totalBefore); // more line wrapping, so the script is longer
  expect(Math.abs(remaining(app) - totalAfter * (1 - 10 / totalBefore))).toBeLessThan(2);
});

test("while the editor is open, space and the arrow keys do nothing, and Escape closes it", async () => {
  const app = await openWide();
  await app.press("id:edit");
  await app.keyboard.press("space");
  await app.keyboard.press("up");
  await app.keyboard.press("right");
  expect(app.shows("id:countdown")).toBe(false);
  expect(app.shows("label:Pause")).toBe(false);
  expect(app.texts()).toContain("32");
  await app.keyboard.press("escape");
  expect(app.shows("id:editor")).toBe(false);
});
