// Teleprompter: tap the screen to start scrolling, tap again to pause. While paused, drag up or down to look around.
import { effect, keymap, lifecycle, mount, signal, Text, token, View } from "nsh";
import { currentLines, currentSettings, load, setSpeed } from "./store";
import { GUIDE, SPEED, type Line } from "./script";
import { createPlayer } from "./player";
import { Countdown, Toolbar } from "./Toolbar";
import { Editor } from "./Editor";

function App() {
  const settings = currentSettings;
  const player = createPlayer({ speed: () => settings().speed, font: () => settings().font, countdown: () => settings().countdown });
  const { playing, counting, toolsHidden, pos, stageHeight, y, reach } = player;
  const editing = signal(false);
  const font = () => settings().font;
  const canDrag = () => !playing() && !counting() && !editing();

  const progress = y.mul(-1).div(reach);

  function changeSpeed(value: number) {
    setSpeed(value);
    player.speedChanged();
  }

  /** Scrolls forward or back by 80% of a screen. */
  function page(direction: number) {
    player.halt();
    player.seek(pos() + direction * stageHeight() * 0.8);
  }

  function openEditor() {
    player.halt();
    editing.set(true);
  }

  /** Plays or pauses. Does nothing on an empty script: the hint line is not meant to be read aloud. */
  function toggle() {
    if (currentLines().length > 0) player.toggle();
  }

  // Stop when switching to another app, so coming back does not jump far ahead
  effect(() => {
    if (lifecycle() === "background") player.halt();
  });

  // Keyboard shortcuts on a computer: space plays and pauses, up and down change the speed, left and right page.
  // While the editor is open nothing responds except Escape, so the script cannot start playing behind the editor; keys are not taken away while typing either.
  const reading = (action: () => void) => () => {
    if (!editing()) action();
  };
  keymap.bind({
    space: reading(toggle),
    left: reading(() => page(-1)),
    right: reading(() => page(1)),
    escape: () => editing.set(false),
  });
  keymap.bind(
    {
      up: reading(() => changeSpeed(settings().speed + SPEED.step)),
      down: reading(() => changeSpeed(settings().speed - SPEED.step)),
    },
    { repeat: true },
  );

  return (
    <View testID="root" style={{ flex: 1, backgroundColor: token("background") }}>
      {/* Stage: blank space above and below, so the first line lands right on the guide line */}
      <View
        style={{ flex: 1, overflow: "hidden", cursor: "pointer" }}
        onLayout={({ bounds }) => player.setStageHeight(bounds.size.height)}
        onPress={toggle}
        pan={canDrag() ? { y } : undefined}
        onPanEnd={player.panEnd}
        role="button"
        accessibilityLabel={playing() ? "Pause" : "Play"}
        testID="stage"
      >
        <View
          style={{
            paddingTop: stageHeight() * GUIDE,
            paddingBottom: stageHeight() * (1 - GUIDE),
            alignItems: "center",
            translate: [0, y],
          }}
          onLayout={({ bounds }) => player.setContentHeight(bounds.size.height)}
        >
          <View style={{ width: "100%", maxWidth: 17.5 * font(), paddingHorizontal: 0.6 * font() }}>
            <If when={currentLines().length === 0}>
              <Text
                testID="empty"
                style={{
                  marginTop: 1.1 * font(),
                  marginBottom: 0.9 * font(),
                  fontSize: 0.62 * font(),
                  lineHeight: 1.35 * 0.62 * font(),
                  fontWeight: "700",
                  color: token("cue"),
                }}
              >
                ((Nothing here yet. Tap Edit below and paste in your script.))
              </Text>
            </If>
            {/* Each line is a new object, so switching scripts rebuilds whole lines and nothing stored in a line carries over */}
            <Each of={currentLines()}>{(line) => <ScriptLine line={line()} font={font()} />}</Each>
          </View>
        </View>
      </View>

      {/* Guide line */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${GUIDE * 100}%`,
          height: 0.5,
          backgroundColor: token("foreground"),
          opacity: 0.14,
          pointerEvents: "none",
        }}
      />

      {/* Progress bar along the top */}
      <View style={{ position: "absolute", left: 0, top: 0, right: 0, height: 3, pointerEvents: "none" }}>
        <View
          testID="progress"
          style={{
            width: "100%",
            height: 3,
            backgroundColor: token("progress"),
            transformOrigin: "left center",
            transform: [{ scaleX: progress }],
          }}
        />
      </View>

      <Toolbar player={player} hidden={toolsHidden()} onToggle={toggle} onEdit={openEditor} />
      <Countdown player={player} />

      <If when={editing()}>
        <Editor
          onSave={() => {
            player.reset();
            editing.set(false);
          }}
          onCancel={() => editing.set(false)}
        />
      </If>
    </View>
  );
}

/** One line of the script. Its content never changes once the line is built; only the text size does. */
function ScriptLine(props: { line: Line; font: number }) {
  const line = props.line;
  const font = () => props.font;
  if (line.kind === "gap") return <View style={{ height: 0.5 * font() }} />;
  if (line.kind === "cue")
    return (
      <Text
        style={{
          marginTop: 1.1 * font(),
          marginBottom: 0.9 * font(),
          fontSize: 0.62 * font(),
          lineHeight: 1.35 * 0.62 * font(),
          fontWeight: "700",
          color: token("cue"),
        }}
      >
        {line.text}
      </Text>
    );
  return (
    <Text style={{ marginBottom: 0.55 * font(), fontSize: font(), lineHeight: 1.45 * font(), fontWeight: "500", color: token("foreground") }}>
      {line.segments.map((seg) =>
        seg.placeholder ? (
          <Text testID="placeholder" style={{ color: token("placeholder"), fontWeight: "800" }}>
            {seg.text}
          </Text>
        ) : (
          <Text>{seg.text}</Text>
        ),
      )}
    </Text>
  );
}

load();
mount(App);
