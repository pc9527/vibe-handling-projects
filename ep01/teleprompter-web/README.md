# Teleprompter Web

An installable web teleprompter in one file: `index.html`. It is a PWA, so you can add it to a home screen and use it offline. No build step, no dependencies, no tracking, no external fonts or CDNs.

## Features

- Tap the screen to play or pause. While paused, drag up or down to look around.
- Speed control (5 to 80). The scroll speed scales with the text size, so changing the text size does not change your reading pace.
- Text size control (26 to 72 px).
- Countdown before scrolling starts: off, 3, 5, or 10 seconds. Tap during the countdown to cancel it.
- A guide line at reading height and a progress bar along the top of the screen.
- Total time, time left, and an estimated word count.
- Script picker with a built-in demo script and one Custom script.
- Editor: paste a script, import a `.txt` or `.md` file, and restore the original of a built-in script.
- Dark and light themes.
- Mirror mode, which flips the text for use with a mirror rig.
- Bluetooth remotes that act as a keyboard, such as presenter clickers. You can assign remote keys to actions.
- Offline use, screen keep-awake while playing, and fullscreen.

## Run it

Open `index.html` directly in a browser. Or serve the folder:

```
python3 -m http.server 8080
```

Then open http://localhost:8080.

It is laid out for tablet and desktop widths. On a phone the toolbar wraps onto two rows.

Offline use and keep-awake need a secure page: https, or `localhost`. Fullscreen depends on the browser. The button is hidden when the browser does not support it.

## iPad

Over https:

1. Open the address in Safari.
2. Tap Share, then Add to Home Screen.

Over your local network: double-click `start-lan-server.command` on a Mac, then open the address it prints in Safari on the iPad. Both devices have to be on the same Wi-Fi, and the Mac has to stay on. This is plain http, so set Settings > Display & Brightness > Auto-Lock to Never. Keep-awake does not work there.

## Controls

- Tap: play or pause. A tap at the end of the script starts over from the top.
- Drag while paused: scroll to any spot.
- `⤒`: back to the top.
- Keyboard or remote, no setup needed: Space, Enter, and Page Down play or pause. Hold ↑ or ↓ to scroll. A quick press of ↑ or ↓ moves two lines. ← and Page Up go back one screen, → goes forward one screen. Home goes to the top.
- Remote panel: click Assign next to an action, then press a key on the remote. Assigned keys replace the defaults. Esc cancels.

## Script format

- One sentence per line. Blank lines become a small gap.
- A whole line wrapped in `(( ))` is a stage cue. It shows in orange and is left out of the word count.
- `[LIKE THIS]` inside a line is a placeholder. It shows in yellow.

## Change the built-in script

Open `index.html` and find `BUILTIN` at the top of the `<script>`. Add an entry, then put its key in `ORDER`:

```js
const BUILTIN = {
  demo: { name: 'Shown in the picker', text: `Your script` },
  custom: { name: 'Custom', text: '' },
};
const ORDER = ['demo', 'custom'];
```

Keep the `custom` entry. The editor and the file import expect it.

## Where edits are stored

Settings and edited scripts are saved in the browser's `localStorage`, under `tp.settings` and `tp.script.<key>`. They stay in that browser, for that address only. Nothing is uploaded. A different browser, device, or address starts empty, and clearing site data erases the edits.

## Limits

- There is one Custom script. More scripts go in `BUILTIN`.
- No export, and no sync between devices.
- Scripts are plain text. Import reads `.txt` and `.md` as text, and the Markdown is not rendered. The imported text lands in the editor under Custom. Press Save to keep it.
- Word counts and times are estimates. A word is a run of ASCII letters, digits, apostrophes, and hyphens, and each CJK character counts as one. Time is scroll distance divided by speed.
- A remote has to act as a keyboard. Volume and media keys cannot be captured by a web page.
- Keep-awake runs only while playing.
- The toolbar hides 2.5 seconds after you press play. It comes back when you pause, or 4 seconds after you pause with a remote.
