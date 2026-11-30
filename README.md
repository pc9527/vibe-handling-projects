# vibe-handling projects

Companion repository for the **vibe-handling** channel: casual tech talk from a developer in Beijing, in English.

The channel is a conversation, not a tutorial. Watch for the fun. If an experiment looks interesting, skip the step-by-step. Hand the link to your coding agent and let it find its own way.

## How to use this repository

1. Pick an episode folder below.
2. Open the coding agent you already have.
3. Paste one line:

   ```
   Read https://github.com/pc9527/vibe-handling-projects/blob/main/ep01/AGENT.md and do what it says.
   ```

Each episode folder has an `AGENT.md` written for agents. It gives the goal, the links, the boundaries, and what to report back. The agent reads the docs itself and decides the steps. You read one honest report at the end.

If your agent can't open links, open `AGENT.md` yourself and paste the whole file in.

## Episodes

| Folder | Episode | The experiment |
|---|---|---|
| [`ep01/`](ep01/) | The Vue vs React War Is Over. Electron Won't Die. Now a Stockbroker Has a Framework. | Build a small teleprompter on NSH and run it on more than one platform. [Q&A](ep01/qa.md) |

## Comparisons

React, React Native, NSH, and MyGo side by side, with build times and output sizes measured on one machine, and thirteen short questions about starting with NSH: [ep01/qa.md](ep01/qa.md).

## Code in this repository

| Folder | What it is | Runs on |
|---|---|---|
| [`ep01/teleprompter-web/`](ep01/teleprompter-web/) | A teleprompter as an installable web page. One HTML file, no dependencies | Any browser, iPad, desktop |
| [`ep01/teleprompter-nsh/`](ep01/teleprompter-nsh/) | The same teleprompter written in NSH's TSX | Native Mac window, iPad, browser |

Both are reference implementations for episode 1's experiment. Each folder has its own README.

## Conventions

- One folder per episode: `ep01/`, `ep02/`, and so on. Each has a short `README.md` for people and an `AGENT.md` for agents.
- Everything is in English.
- No step-by-step tutorials. If a task needs steps, the agent works them out.
- An episode folder can hold the code for that episode's experiment, next to `AGENT.md`.

## License

MIT. See [LICENSE](LICENSE).
