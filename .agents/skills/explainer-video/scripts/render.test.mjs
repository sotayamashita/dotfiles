#!/usr/bin/env node
// Run: node render.test.mjs. Checks that --voice sends nothing until --send names the exact text. Never reaches ElevenLabs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "explainer-test-"));
const page = join(dir, "video.html");
const write = (text) => writeFileSync(page, `<!doctype html><html lang="en"><body data-voice="test-voice"><section data-caption="${text}"></section>`);
const render = (...flags) => spawnSync(process.execPath, [join(import.meta.dirname, "render.mjs"), page, "--voice", ...flags],
  { encoding: "utf8", env: { ...process.env, PATH: `${join(dir, "bin")}:${process.env.PATH}` } });
// A stand-in `op` that refuses, so the test never reads the real key.
mkdirSync(join(dir, "bin"));
writeFileSync(join(dir, "bin", "op"), "#!/bin/sh\necho 'stub: authorization denied' >&2\nexit 1\n", { mode: 0o755 });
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

  // The right approval gets as far as asking 1Password; when that is refused, nothing is sent or saved.
  const approved = render(`--send=${hash(stale)}`);
  assert.equal(approved.status, 1);
  assert.match(approved.stderr, /1Password did not give .*authorization denied/);
  assert.equal(existsSync(join(dir, "audio")), false);
  console.log("ok");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
