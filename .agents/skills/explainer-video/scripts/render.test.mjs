#!/usr/bin/env node
// Run: node render.test.mjs. Checks that --voice sends nothing until --send names the exact text. Never reaches ElevenLabs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "explainer-test-"));
const page = join(dir, "video.html");
const write = (text) => writeFileSync(page, `<!doctype html><html lang="en"><body data-voice="test-voice"><section data-caption="${text}"></section>`);
const render = (...flags) => spawnSync(process.execPath, [join(import.meta.dirname, "render.mjs"), page, "--voice", ...flags],
  { encoding: "utf8", env: { ...process.env, ELEVENLABS_API_KEY: "" } });
const hash = (r) => r.stdout.match(/--send=(\w+)/)?.[1];

try {
  write("First sentence.");
  const first = render();
  assert.equal(first.status, 3, first.stderr);
  assert.match(first.stdout, /First sentence\./);
  assert.match(first.stdout, /Nothing was sent/);

  // An approval for other text does not carry over.
  write("Second sentence.");
  const stale = render(`--send=${hash(first)}`);
  assert.equal(stale.status, 3, stale.stderr);
  assert.notEqual(hash(stale), hash(first));

  // The right approval gets as far as the missing key, and still sends and saves nothing.
  const approved = render(`--send=${hash(stale)}`);
  assert.equal(approved.status, 1);
  assert.match(approved.stderr, /ELEVENLABS_API_KEY is not set/);
  assert.equal(existsSync(join(dir, "audio")), false);
  console.log("ok");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
