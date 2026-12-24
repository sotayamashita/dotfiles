---
name: explainer-video
description: Make a captioned explainer video (MP4, about a minute, silent unless narration is requested) that tells a first-time viewer what a product, tool or idea is. Use when the user wants an explainer video, or a clearer video than an official demo.
---

# Explainer video

A demo shows what a thing **can do**. An explainer says what it **is**, starting from what the viewer already knows. Viewers may be reading in a second language, so every sentence reaches them twice at once: as a short caption and as a picture that means the same thing. Missing one still leaves the other.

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

The renderer enforces reading time, so write to it. A scene lasts its characters ÷ 7 + 1.2 seconds in Japanese, Chinese and Korean (÷ 15 in other languages), up to 8 seconds; the whole video stays under 75. In Japanese, average about 35 characters and never pass 47. A caption holds one sentence, or two short ones on separate lines.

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

## 4. Build

Copy [assets/example.html](assets/example.html) to the user's project and replace its scenes and theme. Each `<section>` is one scene:

| Attribute | Effect |
|---|---|
| `data-caption` | The sentence. `&#10;` forces a line break |
| `data-at="word"` | On any element: its animations start when that caption word appears |
| `data-hold="4"` | Minimum scene length in seconds |
| `data-say` | Narration only: a spelling the voice pronounces correctly |

Rules the example follows:

- `data-at` matches the first place its text occurs in the caption and cannot span a line break. After any caption edit, recheck the text and order of every `data-at` in that scene.
- Put `data-at` on a `<g>` and the motion class on its children. `.draw` paths need `pathLength="1"`.
- Put `.pop` on a `<g>` around a `<use x y>`, never on the `<use>` itself, or it slides in from the side.
- Break long captions yourself with `&#10;` at a phrase boundary; each line holds about 27 Japanese characters.
- Give a scene `data-hold` when its picture also has text to read.
- Animate with CSS animations only. The renderer seeks them frame by frame, so JavaScript timers and transitions will not appear.

### Narration

Add `--voice`. Scene lengths then come from the voice. The voice is ElevenLabs, which stores every sentence it receives and may train on it, so the renderer holds the text until you have judged it:

1. Run with `--voice`. It prints each sentence it would send, sends nothing, and ends with a `--send=<hash>`.
2. Judge every printed sentence by where its facts come from.
   - **Public** (a published page, an open-source repository): send.
   - **Private** (names, paths or design of a private repository, a person, a customer, an unreleased plan): rewrite the sentence in general words. If it then stops explaining, show the user the exact sentences and send on their yes.
   - **Secret** (a key, a token, a password, an internal host): cut it. A secret is never sent.
3. Rerun with the printed `--send=<hash>`. An edited sentence changes the hash, so judge the new list from step 1.

Sent sentences are kept in `audio/cache/` beside the page, so later renders resend only what changed.

| On `<body>` | Effect |
|---|---|
| `data-voice` | ElevenLabs voice id. Required; ask the user for theirs |
| `data-model` | ElevenLabs model id. Omit for the API default |
| `data-rate` | Speed, where 1 is normal |

The key is read from `ELEVENLABS_API_KEY`. When it is missing, ask the user to export it in their shell. For the user's own recording, put `audio/<scene number>.wav` beside the page; that scene is then not sent.

## 5. Check

```bash
node <skill>/scripts/render.mjs video.html stills.png --stills   # two stills per scene, seconds
node <skill>/scripts/render.mjs video.html video.mp4             # under half a minute
ffmpeg -y -i video.mp4 -vf "fps=2,scale=480:-1,tile=10x15" -frames:v 1 motion.png
```

1. **Stills.** Fix every `FIX` line, then broken line wraps, empty or crowded frames, and pictures that do not carry their sentence.
2. **First reader.** Give a fresh subagent only `stills.png`, the captions as text, and the first-read brief from the Draft section of the `editor` skill. Leave out questions about the content: they tell the reader what to look for and hide the sentences that trip a real viewer. The brief always yields stumbles, so sort them: fix what the reader still had wrong at the end, and what an earlier reader also quoted; leave the rest. After a fix, ask a new reader. Stop when the reader's account of what it is, why it matters and the catch is right and nothing is left to fix, or after three readers, and report what remains.
3. **Motion.** Render the MP4 and look at `motion.png`, one frame every half second: each object arrives with its word, in order, in place.

With narration, transcribe the MP4's audio if a speech-to-text tool is available: a word it mishears is one a listener may mishear, so respell or replace it. Name the voice used, list the sentences sent to ElevenLabs, and say that you could not judge by ear how natural it sounds.

Done when all three checks pass on the final version. On the last scene, credit the source and say that the explainer is unofficial and its screens are illustrative.

Deliver the MP4 with the stumbles that remain.
