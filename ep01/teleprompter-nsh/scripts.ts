// Scripts live here. To add one, add an entry to BUILTIN, then put its key in ORDER.
// One sentence per line. A whole line in (( )) is a stage cue and is not read. [ ] marks a placeholder.
// custom ships with no built-in text; its content comes from the editor.

export type Script = { name: string; text: string };

export const BUILTIN: Record<string, Script> = {
  demo: {
    name: `Demo · How this teleprompter works`,
    text: `((A line wrapped in double parentheses is a stage cue. It is not read aloud. Tap the screen to start.))

This is a demo script.
Tap anywhere to start scrolling. Tap again to pause.
While it is paused, drag up or down to look around.
((The toolbar hides itself about two and a half seconds after you press play. Tap once to pause and bring it back.))
Use the toolbar to change the speed, the text size, and the countdown.
Words in square brackets, like [YOUR NAME], are placeholders. They show in yellow.
To load your own script, open the editor and paste it in, or import a text file.
One sentence per line reads best.
That is everything. Have a good take.`,
  },

  custom: {
    name: `Custom`,
    text: ``,
  },
};

export const ORDER: string[] = ["demo", "custom"];
