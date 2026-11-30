# Task for a coding agent

You are working for someone who watched episode 1 of the vibe-handling channel. It was about how vibe coding changed which tools app developers pick, and it featured NSH (Native Shell), a UI framework from Longbridge, a Singapore brokerage. They want to see what NSH is like. They would rather you find out than them.

You decide the steps. This file gives the goal, the links, the boundaries, and what to report.

NSH was open-sourced in October 2026 and is at version 0.7. Expect rough edges. That's the point of the experiment.

## Goal

Build a small teleprompter app with NSH:

- One text area where the user pastes a script.
- A play button that scrolls the text smoothly from top to bottom. A speed control.
- Tap or click to pause, and to resume.
- Dark background, large text. Nothing else.

## Links

- NSH docs, as a plain-text index for agents: https://nsh.dev/llms.txt . Each page is available as Markdown by adding `.md`.
- NSH repository: https://github.com/longbridge/nsh
- Reference implementations, written before this episode: `ep01/teleprompter-web/` (plain HTML) and `ep01/teleprompter-nsh/` (NSH) in this repository. Look at them only after you have a first working version of your own. Then compare, and say what you would do differently.

## Rules

- Read the docs yourself and choose the steps. Stop to ask the user only if something is truly blocking.
- Work inside a new folder called `nsh-teleprompter`. Don't touch anything outside it.
- Install tooling only if it's missing, and say what you installed.
- Run the app on at least two targets: the web (`nsh run --target web`) and the desktop OS the user is on (`nsh run`). Try iOS (`nsh run --target ios`) if Xcode is already installed. Skip it if not.
- If the docs are wrong or missing something, note it and work around it.
- No features beyond the goal. No polishing.

## Report

When done, write `REPORT.md` in the project folder. Short and honest:

1. Tooling: what was installed, and how long it took.
2. Time to the first run, and time to a working app.
3. Every error you hit, and what fixed it.
4. What didn't work in the end.
5. The size of the output on each target.
6. One paragraph: how it compares with writing the same app for the browser.

Then tell the user to read the report.
