---
name: explainer-video
description: Make a short explainer video (MP4). Use when the user wants a video that tells a first-time viewer what a product, tool or idea is, or one that walks a reader through how a piece of code turns its input into its output.
---

# Explainer video

Pick the job by what the viewer should be able to do afterwards. The job file gives the facts to gather, the script and the pictures; Build, Narration and Check below are the same for every job.

| Job | The viewer afterwards | Follow |
|---|---|---|
| **Say what it is** | Has never heard of X, and can now say what it is and where it stops | [jobs/what-it-is.md](jobs/what-it-is.md) |
| **Follow the code** | Is about to read or review the code, and can now trace one input through every stage to the output | [jobs/code.md](jobs/code.md) |

## Build

Copy the job's template to the user's project and replace its scenes and theme. Each `<section>` is one scene:

| Attribute | Effect |
|---|---|
| `data-caption` | The sentence. `&#10;` forces a line break |
| `data-at="word"` | On any element: its animations start when that caption word appears |
| `data-hold="4"` | Minimum scene length in seconds |
| `data-say` | Narration only: a spelling the voice pronounces correctly |

Rules the templates follow:

- `data-at` matches the first place its text occurs in the caption and cannot span a line break. After any caption edit, recheck the text and order of every `data-at` in that scene.
- Put `data-at` on a `<g>` and the motion class on its children. `.draw` paths need `pathLength="1"`.
- Put `.pop` on a `<g>` around a `<use x y>`, never on the `<use>` itself, or it slides in from the side.
- Break long captions yourself with `&#10;` at a phrase boundary.
- Give a scene `data-hold` when its picture also has text to read.
- Animate with CSS animations only. The renderer seeks them frame by frame, so JavaScript timers and transitions will not appear.

## Narration

The voice is ElevenLabs, reached through its MCP server. ElevenLabs stores every sentence it receives and may train on it, so judge the text before any of it leaves:

1. Run the renderer with `--voice`. It lists each sentence that has no clip yet, with the name to save its clip under. The renderer itself sends nothing.
2. Judge every listed sentence by where its facts come from.
   - **Public** (a published page, an open-source repository): send.
   - **Private** (names, paths or design of a private repository, a person, a customer, an unreleased plan): rewrite the sentence in general words. If it then stops explaining, show the user the exact sentences and send on their yes.
   - **Secret** (a key, a token, a password, an internal host): cut it. A secret is never sent.
3. For each sentence that passed, call `creative_generate_speech` with the listed text as `prompt`, `model_id` `eleven_v4`, `generations_count` 1 and the voice. Pass the first call's `flow_id` to the rest. Then read the clips' links with `creative_get_generations`, four ids a call, and download each `preview_url` to `audio/<listed name>.mp3` beside the page.
   The voice is `gI1IZrq6XIXhWc3xZ4zn` unless the user names another. Each call spends the user's credits, so send a sentence once.
4. Run with `--voice` again. Scene lengths now come from the clips. A sentence edited after this is listed again; return to step 2 for it.

A clip belongs to its sentence, so unchanged sentences are never sent twice. To change the voice, delete `audio/` and start from step 1.

When no ElevenLabs tool is available, ask the user to install the ElevenLabs plugin and sign in to its MCP server themselves.

## Check

```bash
node <skill>/scripts/render.mjs video.html stills.png --stills   # two stills per scene, seconds
node <skill>/scripts/render.mjs video.html video.mp4             # under half a minute
ffmpeg -y -i video.mp4 -vf "fps=2,scale=480:-1,tile=10x15" -frames:v 1 motion.png
```

1. **Stills.** Fix every `FIX` line, then broken line wraps, empty or crowded frames, and pictures that do not carry their sentence.
2. **First reader.** Give a fresh subagent only `stills.png`, the captions as text, and the first-read brief from the Draft section of the `editor` skill. Leave out questions about the content: they tell the reader what to look for and hide the sentences that trip a real viewer. The brief always yields stumbles, so sort them: fix what the reader still had wrong at the end, and what an earlier reader also quoted; leave the rest. After a fix, ask a new reader. Stop when the reader passes as the job file defines and nothing is left to fix, or after three readers, and report what remains.
3. **Motion.** Render the MP4, with `--voice` when the video is narrated, and look at `motion.png`, one frame every half second: each object arrives with its word, in order, in place.

With narration, transcribe the MP4's audio if a speech-to-text tool is available: a word it mishears is one a listener may mishear, so respell or replace it. Name the voice used, list the sentences sent to ElevenLabs, and say that you could not judge by ear how natural it sounds.

Done when all three checks pass on the final version.

Deliver the MP4 with the stumbles that remain.
