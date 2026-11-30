// The editor layer: edit the full text of the current script. What you save lives only on this device and is never written back to the file.
import { signal, Text, View } from "nsh";
import { Picker } from "nsh";
import { Button, Input } from "nsh/base";
import { currentSettings, currentText, resetEdit, saveEdit, scriptName, setScript } from "./store";

const BUTTON = "min-h-10 flex-row items-center justify-center rounded-[10px] border border-border bg-secondary px-3 active:opacity-60";
const LABEL = "text-[15px] text-foreground";

export function Editor(props: { onSave: () => void; onCancel: () => void }) {
  // On open, copy the current script's full text; edits go into this draft
  const key = signal(currentSettings().key);
  const draft = signal(currentText());

  async function importFile() {
    try {
      const [picked] = await Picker.pickFiles({ filters: [{ name: "Text", extensions: ["txt", "md"] }], maxSize: 1024 * 1024 });
      if (!picked?.file) return; // canceled, or the file was too large
      // An imported script does not overwrite the built-in one: switch to "custom" first, then drop it in
      if (key() !== "custom") key.set("custom");
      draft.set(await picked.file.text());
    } catch (error) {
      console.warn("Failed to import the file", error);
    }
  }

  const save = () => {
    saveEdit(key(), draft());
    setScript(key());
    props.onSave();
  };
  const restore = () => {
    resetEdit(key());
    props.onCancel();
  };

  return (
    <View
      class="absolute left-0 right-0 top-0 bottom-0 gap-2.5 bg-card px-3 pt-[calc(12px+env(safe-area-inset-top))] pb-[calc(12px+env(safe-area-inset-bottom))]"
      testID="editor"
    >
      <Text class="text-center text-[17px] font-semibold text-foreground">{scriptName(key())}</Text>
      <Text class="text-center text-[13px] text-foreground opacity-75">One sentence per line. A whole line in (( )) is a cue, not read aloud. [ ] is a placeholder: swap in the real content before you record.</Text>
      <Input
        multiline
        value={draft()}
        onChange={({ value }) => draft.set(value)}
        autoCorrect={false}
        accessibilityLabel="Script text"
        testID="draft"
        class="min-h-0 flex-1 rounded-[10px] border border-border bg-background p-3 text-[16px] leading-6 text-foreground"
      />
      <View class="flex-row flex-wrap items-center justify-center gap-2">
        <Button onPress={save} accessibilityLabel="Save" testID="save" class={`${BUTTON} min-w-16`}>
          <Text class="text-[20px] text-foreground">Save</Text>
        </Button>
        <Button onPress={importFile} accessibilityLabel="Import file" testID="import" class={BUTTON}>
          <Text class={LABEL}>Import file</Text>
        </Button>
        <If when={key() !== "custom"}>
          <Button onPress={restore} accessibilityLabel="Restore original" testID="restore" class={BUTTON}>
            <Text class={LABEL}>Restore original</Text>
          </Button>
        </If>
        <Button onPress={props.onCancel} accessibilityLabel="Cancel" testID="cancel" class={BUTTON}>
          <Text class={LABEL}>Cancel</Text>
        </Button>
      </View>
    </View>
  );
}
