# Say what it is

A demo shows what a thing **can do**. An explainer says what it **is**, starting from what the viewer already knows. Viewers may be reading in a second language, so every sentence reaches them twice at once: as a short caption and as a picture that means the same thing. Missing one still leaves the other.

About a minute, captioned, silent unless the user asks for narration. Template: [../assets/example.html](../assets/example.html).

## 1. Facts

Read the primary source. Settle the viewer, the language and the one thing they should be able to say afterwards. Default to the user's language and a viewer who has never heard of the subject.

Done when you can list, each with its source: what it is, the situation it changes, one concrete example, the limit most likely to hurt this viewer, and a first step. Leave out whatever the source does not give.

## 2. Script

One idea per scene, 9 to 11 scenes, 60 to 75 seconds, in this order:

1. **Known situation.** Something the viewer already does or uses, shown as one concrete example.
2. **Gap.** What goes wrong in that example, and what it costs.
3. **Definition.** What X does about it, then its name, starting by about 20 seconds.
4. **Same example, solved.** Replay the opening example with X, spending the time on what differs. A second example makes the viewer start over.
5. **Limit and first step.** The catch, stated plainly, and what the viewer can do.
6. **Close.** The idea in a few words, the name, the source.

The renderer enforces reading time, so write to it. A scene lasts its characters ÷ 7 + 1.2 seconds in Japanese, Chinese and Korean (÷ 15 in other languages), up to 8 seconds; the whole video stays under 75. In Japanese, average about 35 characters and never pass 47. A caption holds one sentence, or two short ones on separate lines. In the template each line holds about 27 Japanese characters.

Draft it, then rewrite it with the `prose` skill. Each caption is gone in seconds, so it must be understood in one reading: name the actual thing ("error counts for every service") where a draft says a category ("tools", "results", "data"), and say who does what. Name a technical term only when the viewer will meet it again, and say what it does in the same sentence.

Done when every claim in every caption points to a line in the source. Check hardest the sentences you added to connect two others, and the ones that turn a single case into "some" or "most".

## 3. Pictures

Give the subject and each recurring idea one simple **motif** (a scribbled ball for the AI, a key for a permission) and keep it identical in every scene. Then plan each scene:

- The picture shows the sentence's meaning on its own, including everything the caption names.
- Each object appears with its word in the caption.
- One idea fills the frame. Clear it before the next; change the background when the topic turns.
- UI is simplified to the part being talked about, with real words only there.
- When the story jumps in time or place, label it on screen ("yesterday, at home").

Take the look from the subject or the user's request. The example's palette and line style are one option, not the house style.

## 4. Close and first reader

On the last scene, credit the source and say that the explainer is unofficial and its screens are illustrative.

The first reader passes when their account of what it is, why it matters and the catch is right.
