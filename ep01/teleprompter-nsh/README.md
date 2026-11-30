# Teleprompter

A teleprompter written in [NSH](https://nsh.dev)'s TSX. The same code runs in a native Mac window, on iPad/iOS, and in a browser.

## Requirements

- The `nsh` CLI. See <https://nsh.dev> for installation.
- For iOS, a Mac with Xcode.

## Run it

```sh
nsh run                 # native Mac window
nsh run --target web    # in a browser
nsh run --target ios    # in the iOS simulator
```

Edits hot-update: save a file and the running app reloads.

## Check and test

```sh
nsh check                                   # type check
nsh test                                    # 20 tests, headless
nsh test shots.test.tsx --target macos      # screenshots into shots/
```

## Package it

```sh
nsh package --target macos    # a .app in .nsh/out
nsh package --target web      # a static site in .nsh/out/Teleprompter
```

## iPad over the LAN

1. Double-click `start-lan-server.command`. It packages the web build and starts a small server (`python3 serve.py`, port 8000).
2. On the iPad, open the address it prints in Safari. Both devices must be on the same Wi-Fi.
3. Tap Share, then Add to Home Screen. From the home screen it opens without Safari's address bar.
4. Set Settings > Display & Brightness > Auto-Lock to Never. NSH has no keep-awake, so the iPad would otherwise lock mid-take.

Another port: `python3 serve.py 9000`.

## Controls

- Tap the screen: play or pause. If a countdown is set, playback starts when it reaches zero.
- While paused, drag up or down to look around.
- Keyboard on a computer: `Space` plays and pauses, `Up` and `Down` change the speed, `Left` and `Right` page by 80% of a screen. While the editor is open only `Esc` works, and it closes the editor.
- The toolbar: script picker, play/pause, back to top, speed (5 to 80, default 32), text size (26 to 72, default 40), countdown (off, 3, 5 or 10 seconds, default 3), Edit, and a light/dark switch. Under it: total time, time left, and the word count.
- The toolbar hides 2.5 seconds after playback starts. Tap the screen to pause and bring it back.
- Switching to another app stops playback. At the end of the script it stops by itself; tap again to start over.

## Script format

One sentence per line.

- A whole line wrapped in `(( ))` is a stage cue. It shows in a different color, is not counted, and is not read aloud.
- `[LIKE THIS]` inside a line is a placeholder. It shows highlighted (yellow on the dark theme).
- A blank line leaves a gap between paragraphs. Several blank lines count as one, and blank lines at the start and end are ignored.
- English is counted by word, Chinese by character.

## Your own script

Tap Edit, paste or type, then Save. What you save stays on that device and is never written back to the file. Import file reads a `.txt` or `.md` file (up to 1 MB) into Custom, so it never overwrites a built-in script. Restore original drops the edit of a built-in script.

To change the built-in script, edit `BUILTIN` in `scripts.ts`, and put the key of any new script into `ORDER`.

## What it does not have

Next to a teleprompter that is a plain web page:

- No keep-awake and no fullscreen on web or iOS: NSH does not have those APIs. Use Add to Home Screen and set Auto-Lock to Never.
- No mirror mode.
- No Bluetooth remote panel. Control it by tapping the screen or with a keyboard.

## Directory layout

- `App.tsx`: the screen. Stage, guide line, progress bar, keyboard shortcuts.
- `Toolbar.tsx`: the toolbar and the countdown overlay.
- `Editor.tsx`: the edit, import and restore layer.
- `player.ts`: scrolling. Position, play, pause, drag, countdown.
- `store.ts`: settings, edited scripts, and saving them to the device.
- `script.ts`: parsing, word count, speed and time math. No UI.
- `scripts.ts`: the built-in scripts.
- `App.test.tsx`, `script.test.ts`: the tests. `shots.test.tsx` takes screenshots.
- `nsh.json`: app metadata and the two color themes.
- `serve.py`, `start-lan-server.command`: the LAN server for iPad.
- `tsconfig.json`: extends the config NSH generates in `.nsh/`.
- `.nsh/`: build output from the `nsh` commands. Not source; keep it out of git.
