// Bottom toolbar: switch script, play, speed, text size, countdown, edit, invert colors, with a line underneath showing the time and word count.
import { Text, View } from "nsh";
import { token } from "nsh";
import { Button, Select, Slider } from "nsh/base";
import { currentCount, currentSettings, isEdited, scriptKeys, scriptName, setCountdown, setFont, setScript, setSpeed, toggleTheme } from "./store";
import { COUNTDOWN, FONT, SPEED, durationSeconds, formatTime } from "./script";
import type { Player } from "./player";

const BUTTON = "min-h-10 flex-row items-center justify-center gap-1 rounded-[10px] border border-border bg-secondary px-3 active:opacity-60";
const LABEL = "text-[15px] text-foreground";
const POPUP = "rounded-[10px] border border-border bg-popover p-1 shadow-lg";
const ITEM = "rounded-md px-3 py-2 text-[15px] text-popover-foreground focus:bg-accent";
const MUTED = "text-foreground opacity-75";

/** The script's name. A script edited in the editor gets a pencil after the name. */
const scriptTitle = (key: string) => scriptName(key) + (isEdited(key) ? " ✎" : "");

export function Toolbar(props: { player: Player; hidden: boolean; onToggle: () => void; onEdit: () => void }) {
  const player = props.player;
  const settings = currentSettings;
  const speed = () => settings().speed;
  const font = () => settings().font;

  const scriptItems = () => scriptKeys().map((key) => ({ value: key, title: scriptTitle(key) }));
  const countdownItems = COUNTDOWN.map((seconds) => ({ value: String(seconds), title: seconds ? `Countdown ${seconds}s` : "Countdown off" }));
  const countdownTitle = () => countdownItems.find((item) => item.value === String(settings().countdown))?.title ?? "";

  const info = () => {
    const count = currentCount();
    return `Total ${formatTime(durationSeconds(player.max(), speed(), font()))} · Left ${formatTime(
      durationSeconds(player.max() - player.pos(), speed(), font()),
    )} · About ${count.total} ${count.unit}`;
  };

  function changeSpeed(value: number) {
    setSpeed(value);
    player.speedChanged();
  }

  return (
    <View
      class="absolute bottom-0 left-0 right-0 items-center px-3 pt-[18px] pb-[calc(env(safe-area-inset-bottom)+10px)] transition-opacity duration-250"
      style={{
        backgroundImage: `linear-gradient(to bottom, ${token("background").slice(0, 7)}00, ${token("background")} 40%)`,
        opacity: props.hidden ? 0 : 1,
        pointerEvents: props.hidden ? "none" : "auto",
      }}
      testID="toolbar"
    >
      <View class="w-full max-w-[1100px] flex-row flex-wrap items-center justify-center gap-2">
        <Select
          items={scriptItems()}
          value={settings().key}
          onChange={({ value }) => {
            if (!value) return;
            player.reset();
            setScript(value);
          }}
          accessibilityLabel="Switch script"
          offset={4}
          popupClass={POPUP}
          backdropClass="bg-black/40"
          itemClass={ITEM}
          trigger={
            <View class={`${BUTTON} max-w-[260px]`} role="button" accessibilityLabel="Switch script" testID="script-select">
              <Text class={LABEL} style={{ numberOfLines: 1 }}>
                {scriptTitle(settings().key)}
              </Text>
              <Text class={LABEL}>▾</Text>
            </View>
          }
        />

        <Button onPress={props.onToggle} accessibilityLabel={player.playing() ? "Pause" : "Play"} testID="play" class={`${BUTTON} min-w-16`}>
          <Text class="text-[20px] text-foreground">{player.playing() ? "❚❚" : "▶"}</Text>
        </Button>
        <Button onPress={player.reset} accessibilityLabel="Back to top" testID="top" class={`${BUTTON} min-w-16`}>
          <Text class="text-[20px] text-foreground">⤒</Text>
        </Button>

        <View class="flex-row items-center gap-1.5">
          <Text class={`text-[14px] ${MUTED}`}>Speed</Text>
          <Button onPress={() => changeSpeed(speed() - SPEED.step)} accessibilityLabel="Slower" testID="speed-down" class={BUTTON}>
            <Text class={LABEL}>−</Text>
          </Button>
          <Slider
            value={speed()}
            onChange={({ value }) => changeSpeed(value as number)}
            min={SPEED.min}
            max={SPEED.max}
            step={SPEED.step}
            accessibilityLabel="Speed"
            class="w-[130px]"
            trackClass="h-1.5 rounded-full bg-foreground/25"
            indicatorClass="h-full"
            rangeClass="rounded-full bg-progress"
            thumbClass="h-4 w-4 rounded-full bg-progress"
          />
          <Button onPress={() => changeSpeed(speed() + SPEED.step)} accessibilityLabel="Faster" testID="speed-up" class={BUTTON}>
            <Text class={LABEL}>+</Text>
          </Button>
          <Text testID="speed-value" class="w-9 text-center text-[15px] tabular-nums text-foreground">
            {speed()}
          </Text>
        </View>

        <View class="flex-row items-center gap-1.5">
          <Text class={`text-[14px] ${MUTED}`}>Text size</Text>
          <Button onPress={() => setFont(font() - FONT.step)} accessibilityLabel="Smaller text" testID="font-down" class={BUTTON}>
            <Text class={LABEL}>A−</Text>
          </Button>
          <Button onPress={() => setFont(font() + FONT.step)} accessibilityLabel="Larger text" testID="font-up" class={BUTTON}>
            <Text class={LABEL}>A+</Text>
          </Button>
        </View>

        <Select
          items={countdownItems}
          value={String(settings().countdown)}
          onChange={({ value }) => setCountdown(Number(value))}
          accessibilityLabel="Countdown"
          offset={4}
          popupClass={POPUP}
          backdropClass="bg-black/40"
          itemClass={ITEM}
          trigger={
            <View class={BUTTON} role="button" accessibilityLabel="Countdown" testID="countdown-select">
              <Text class={LABEL}>{countdownTitle()}</Text>
              <Text class={LABEL}>▾</Text>
            </View>
          }
        />
        <Button onPress={props.onEdit} accessibilityLabel="Edit" testID="edit" class={BUTTON}>
          <Text class={LABEL}>Edit</Text>
        </Button>
        <Button onPress={toggleTheme} accessibilityLabel="Invert colors" testID="theme" class={BUTTON}>
          <Text class="text-[18px] text-foreground">◐</Text>
        </Button>
      </View>

      <Text testID="info" class={`mt-2 text-[13px] tabular-nums ${MUTED}`}>
        {info()}
      </Text>
      <Text class={`text-[13px] ${MUTED}`}>Tap the screen to play or pause. While paused, drag up or down to look around.</Text>
    </View>
  );
}

/** The countdown's big digits, covering the whole screen. */
export function Countdown(props: { player: Player }) {
  const player = props.player;
  return (
    <If when={player.counting()}>
      <View
        class="absolute left-0 right-0 top-0 bottom-0 items-center justify-center bg-black/25"
        style={{ pointerEvents: "none" }}
        testID="countdown"
      >
        <Text style={{ fontSize: player.stageHeight() * 0.3, fontWeight: "800", color: token("foreground") }}>{player.countLeft()}</Text>
      </View>
    </If>
  );
}
