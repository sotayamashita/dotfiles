---
name: explainer-video
description: Makes short explainer videos (MP4) from an HTML page of scenes, captioned or narrated with an ElevenLabs voice. Use when the user wants a video that tells a first-time viewer what a product, tool or idea is, or a walkthrough video of how a piece of code turns its input into its output.
---

# Explainer video

Pick the job by what the viewer should be able to do afterwards. The job file gives the facts to gather, the script and the pictures; everything below is the same for every job.

| Job | The viewer afterwards | Follow | Template |
|---|---|---|---|
| **Say what it is** | Has never heard of X, and can now say what it is and where it stops | [jobs/what-it-is.md](jobs/what-it-is.md) | [assets/what-it-is.html](assets/what-it-is.html) |
| **Follow the code** | Is about to read or review the code, and can now trace one input through every stage to the output | [jobs/code.md](jobs/code.md) | [assets/code.html](assets/code.html) |

Requires Node 22 or later, Google Chrome (or its path in `CHROME`), `ffmpeg` and `ffprobe`. Narration also requires the ElevenLabs MCP server.

Copy this checklist and check each step off as it is done:

```
- [ ] 1. Facts, script and pictures, as the job file says
- [ ] 2. Build video.html from the job's template
- [ ] 3. Stills pass
- [ ] 4. First reader passes
- [ ] 5. Narration clips saved (narrated videos only)
- [ ] 6. Motion passes on the final MP4
- [ ] 7. Deliver
```

Narration comes after the first reader because each clip costs the user credits and a rewritten sentence needs a new one.

## Build

Copy the job's template to the user's project as `video.html` and replace its scenes and theme. Each `<section>` is one scene:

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

## Stills

```bash
node <skill>/scripts/render.mjs video.html stills.png --stills   # two stills per scene, seconds
```

Fix every `FIX` line it prints, then broken line wraps, empty or crowded frames, and pictures that do not carry their sentence. Run it again until none is left.

## First reader

Give a fresh subagent only `stills.png`, the captions as text, and the first-read brief from the Draft section of the `editor` skill. Leave out questions about the content: they tell the reader what to look for and hide the sentences that trip a real viewer.

The brief always yields stumbles, so sort them: fix what the reader still had wrong at the end, and what an earlier reader also quoted; leave the rest. After a fix, render the stills again and ask a new reader. Stop when the reader passes as the job file defines and nothing is left to fix, or after three readers, and report what remains.

## Narration

The voice is ElevenLabs. It stores every sentence it receives and may train on it, so judge the text before any of it leaves:

1. List the sentences that have no clip yet. The renderer prints each with the name to save its clip under, and sends nothing itself.
   ```bash
   node <skill>/scripts/render.mjs video.html --voice
   ```
2. Judge every listed sentence by where its facts come from.
   - **Public** (a published page, an open-source repository): send.
   - **Private** (names, paths or design of a private repository, a person, a customer, an unreleased plan): rewrite the sentence in general words. If it then stops explaining, show the user the exact sentences and send on their yes.
   - **Secret** (a key, a token, a password, an internal host): cut it. A secret is never sent.
3. For each sentence that passed, call `mcp__plugin_elevenlabs_elevenlabs__creative_generate_speech` with the listed text as `prompt`, `model_id` `eleven_v4`, `generations_count` 1 and `voice_id` `gI1IZrq6XIXhWc3xZ4zn`, or the voice the user names. Pass the first call's `flow_id` to the rest. Each call spends the user's credits, so send a sentence once.
4. Read the clips' links with `mcp__plugin_elevenlabs_elevenlabs__creative_get_generations`, four ids a call, and download each `preview_url` to `audio/<listed name>.mp3` beside the page.
5. Run step 1 again. With every clip in place it renders `video.mp4` and prints each scene's length, now taken from its clip. A sentence edited later is listed again; return to step 2 for it.

A clip belongs to its sentence, so unchanged sentences are never sent twice. To change the voice, delete `audio/` and start from step 1.

When these tools are missing, ask the user to install the ElevenLabs plugin and sign in to its MCP server themselves.

## Motion

```bash
node <skill>/scripts/render.mjs video.html video.mp4            # add --voice when the video is narrated
ffmpeg -y -i video.mp4 -vf "fps=2,scale=480:-1,tile=10x15" -frames:v 1 motion.png
```

Look at `motion.png`, one frame every half second: each object arrives with its word, in order, in place. Fix the page and render again until it does.

With narration, transcribe the MP4's audio if a speech-to-text tool is available: a word it mishears is one a listener may mishear, so respell it in `data-say` or replace it.

## Deliver

Deliver the MP4 with the stumbles that remain. With narration, name the voice, list the sentences sent to ElevenLabs, and say that you could not judge by ear how natural it sounds.
