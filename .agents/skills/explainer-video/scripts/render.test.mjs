#!/usr/bin/env node
// Run: node render.test.mjs. Checks that --voice lists sentences without a clip, uses saved clips, and asks again after an edit.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "explainer-test-"));
const page = join(dir, "video.html");
const write = (text) => writeFileSync(page, `<!doctype html><html lang="en"><body><section data-caption="${text}"></section>`);
const render = () => spawnSync(process.execPath, [join(import.meta.dirname, "render.mjs"), page, "--voice"], { encoding: "utf8" });

try {
  write("First sentence.");
  const asked = render();
  assert.equal(asked.status, 3, asked.stderr);
  const [, name] = asked.stdout.match(/^ 1 {2}(\w{12}) {2}First sentence\.$/m) ?? [];
  assert.ok(name, asked.stdout);

  mkdirSync(join(dir, "audio"));
  const clip = spawnSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=duration=1", join(dir, "audio", `${name}.mp3`)]);
  assert.equal(clip.status, 0, String(clip.stderr));
  const made = render();
  assert.equal(made.status, 0, made.stdout + made.stderr);
  const streams = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", join(dir, "video.mp4")], { encoding: "utf8" });
  assert.match(streams.stdout, /audio/);

  // The old clip does not speak for an edited sentence.
  write("Second sentence.");
  const again = render();
  assert.equal(again.status, 3, again.stderr);
  assert.match(again.stdout, /Second sentence\./);
  console.log("ok");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
