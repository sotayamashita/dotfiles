# Follow the code

The viewer is about to read or review this code. One example goes in at the start and comes out at the end, and the viewer watches every stage change it. The voice says what each stage does; the screen shows the example changing and names where the stage lives.

15 to 30 seconds, always narrated. Template: [../assets/code.html](../assets/code.html).

## 1. Facts

Read the code from its entry point and list the stages in the order they run. Choose one small input on which every stage changes something a viewer can see.

Run the code on that input and keep the value after each stage. Where a stage cannot be run alone, work its output out from the code and tell the user which stages you did not run.

Done when every stage has, from the code: its name, the file it lives in, what it does in five words, and the example before and after it.

## 2. Script

One narration sentence per scene, in this order:

1. **Name.** The repository or module, alone on screen.
2. **Promise.** The input beside the final output, before any stage. The viewer now knows where the example is going.
3. **Stages**, in the order they run. Each sentence says what the stage changes in the example. A stage that changes nothing visible shares the sentence of the stage beside it.

Keep each sentence to one breath, about 25 Japanese characters, which the voice says in three to four seconds. Put the word the picture reacts to where the change should happen. Name a stage the way the code names it, so the viewer can search for it.

Done when the scene order matches the order the code calls the stages, and every sentence points to a line of code.

## 3. Pictures

- **One example, changed in place.** Each scene opens on the frame the last one ended on, in the same position and size, and changes only what the stage changes.
- **Mark the change.** Box the tokens a stage added or replaced, and nothing else.
- **Label each stage** beside the example: its name, its real file path, and its five words.
- **List every stage** along the bottom from the first stage scene on, with the finished and current ones marked.
- **One background per form of the data.** Change it only when the data changes form, such as text to tree. Give the last form the colour the output had in the Promise.
- **Draw each form as itself.** Text as text in a monospace font, a tree as nodes and edges, a table as rows.

With `--voice` the template hides the caption, since the voice says it. Silent renders keep it, so stills and the first reader can still check every sentence.

## 4. First reader

The first reader passes when they can say, stage by stage, what happened to the example, and which file to open for a stage you name.
