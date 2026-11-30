// Screenshots for the record. A headless test cannot draw, so this only works with a real window:
//   nsh test shots.test.tsx --target macos
//   nsh test shots.test.tsx --target ios --device "iPad Pro (11-inch)"
import { open, test } from "nsh/test";
import type { App } from "nsh/test";

test("one screenshot of each state", async () => {
  const app = await open("./App.tsx", { width: 1180, height: 820, clock: {} }).catch((error: unknown) => {
    if ((error as { code?: string })?.code === "ERR_NSH_TEST_UNSUPPORTED") return open("./App.tsx", { clock: {} });
    throw error;
  });
  if (!(await shot(app, "shots/1-start.png"))) return;
  await app.press("id:stage");
  await app.clock!.runFor(1000);
  await shot(app, "shots/2-countdown.png");
  await app.clock!.runFor(12_000);
  await shot(app, "shots/3-playing.png");
  await app.press("id:stage");
  await app.press("id:theme");
  await shot(app, "shots/4-light-paused.png");
  await app.press("id:edit");
  await shot(app, "shots/5-editor.png");
  await app.press("id:cancel");
  await app.press("id:script-select");
  await shot(app, "shots/6-script-picker.png");
});

/** Returns false when it cannot draw. */
async function shot(app: App, path: string): Promise<boolean> {
  try {
    await app.screenshot(path);
    return true;
  } catch (error) {
    console.log(`Cannot take a screenshot in this environment (${path}): ${String((error as Error)?.message ?? error).slice(0, 120)}`);
    return false;
  }
}
