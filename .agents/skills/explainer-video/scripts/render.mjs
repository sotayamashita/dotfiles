#!/usr/bin/env node
// Usage: render.mjs <video.html> [out.mp4] [--stills] [--voice]
// Times each <section data-caption> to its reading time, or to its narration with --voice, captures frames in Chrome, writes an MP4.
import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const run = promisify(execFile);
const FPS = 30, LEAD = 0.25, TAIL = 0.45, WORKERS = 5;
const args = process.argv.slice(2);
const stills = args.includes("--stills"), voiced = args.includes("--voice");
const [input, output] = args.filter((a) => !a.startsWith("--"));
if (!input || !existsSync(input)) {
  console.error("usage: render.mjs <video.html> [out.mp4] [--stills] [--voice]");
  process.exit(2);
}
const html = resolve(input);
const out = resolve(output ?? html.replace(/\.html$/, stills ? ".png" : ".mp4"));
const chromePath = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "explainer-"));
let chrome;
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {
  chrome?.kill("SIGKILL");
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  process.exit(130);
});

async function openTab(port) {
  const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0;
  const pending = new Map(), waiting = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.no(new Error(m.error.message)) : p.ok(m.result);
    } else waiting.get(m.method)?.();
  };
  ws.onclose = () => pending.forEach((p) => p.no(new Error("Chrome closed the tab")));
  const send = (method, params = {}) => new Promise((ok, no) => {
    pending.set(++id, { ok, no });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Page.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }); // background tabs stop painting without it
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  const loaded = new Promise((ok) => waiting.set("Page.loadEventFired", ok));
  await send("Page.navigate", { url: pathToFileURL(html).href });
  await loaded;
  await evaluate("document.fonts.ready.then(() => 0)");
  return { send, evaluate };
}

// Runs in the page. Builds captions, then pauses every animation so seek(t) is deterministic.
function install(timing) {
  const problems = [];
  const scenes = [...document.querySelectorAll("section")].map((el, i) => {
    const { start, end, voiceStart, voiceEnd } = timing[i];
    const say = el.dataset.caption ?? "";
    const words = [...new Intl.Segmenter(document.documentElement.lang, { granularity: "word" }).segment(say)]
      .reduce((all, s) => {
        if (s.isWordLike || !all.length) all.push(s.segment);
        else all[all.length - 1] += s.segment;
        return all;
      }, []);
    // shortcut: word times are proportional to text length, use a TTS that returns word timestamps if captions drift
    const at = [];
    let chars = 0;
    for (const w of words) { at.push(voiceStart + (voiceEnd - voiceStart) * chars / say.length); chars += w.length; }
    let spans = [];
    if (say) {
      const p = document.createElement("p");
      p.className = "caption";
      spans = words.map((w) => { const s = document.createElement("span"); s.textContent = w; p.append(s); return s; });
      el.append(p);
      const lines = new Set(spans.map((s) => s.offsetTop)).size;
      if (lines > 2) problems.push(`scene ${i + 1}: caption takes ${lines} lines, split the sentence`);
    }
    for (const t of el.querySelectorAll("[data-at]")) {
      const pos = say.indexOf(t.dataset.at);
      if (pos < 0) { problems.push(`scene ${i + 1}: data-at="${t.dataset.at}" is not in its caption`); continue; }
      t.style.setProperty("--at", `${(voiceStart + (voiceEnd - voiceStart) * pos / say.length - start).toFixed(3)}s`);
    }
    for (const t of el.querySelectorAll("*")) {
      const r = t.getBoundingClientRect();
      if (t.childElementCount === 0 && t.textContent.trim() && r.width && (r.left < 0 || r.top < 0 || r.right > 1920 || r.bottom > 1080))
        problems.push(`scene ${i + 1}: "${t.textContent.trim().slice(0, 30)}" is outside the frame`);
    }
    const animations = el.getAnimations({ subtree: true });
    animations.forEach((a) => a.pause());
    return { el, start, end, at, spans, animations };
  });
  window.seek = (t) => {
    for (const s of scenes) {
      const on = t >= s.start && t < s.end;
      s.el.style.visibility = on ? "visible" : "hidden";
      if (!on) continue;
      s.animations.forEach((a) => { a.currentTime = (t - s.start) * 1000; });
      s.spans.forEach((w, i) => { w.style.opacity = Math.min(1, Math.max(0, (t - s.at[i] + 0.15) / 0.2)); });
    }
  };
  return problems;
}

try {
  chrome = spawn(chromePath, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(tmp, "chrome")}`,
    "--hide-scrollbars", "--no-first-run", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((ok, no) => {
    let log = "";
    chrome.stderr.on("data", (d) => { log += d; const m = log.match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]); });
    chrome.on("error", no);
    chrome.on("exit", () => no(new Error(`Chrome did not start: ${log}`)));
  });

  const first = await openTab(port);
  const { lang, voice, rate, scenes } = await first.evaluate(`({
    lang: document.documentElement.lang, voice: document.body.dataset.voice, rate: document.body.dataset.rate,
    scenes: [...document.querySelectorAll("section")].map((s) => ({ caption: s.dataset.caption ?? "", say: s.dataset.say ?? s.dataset.caption ?? "", hold: Number(s.dataset.hold ?? 0) }))
  })`);
  if (!lang || !scenes.length) throw new Error("the page needs <html lang> and at least one <section>");

  // audio/<scene number>.wav beside the page replaces the macOS voice.
  const audio = await Promise.all(scenes.map(async ({ say }, i) => {
    if (!voiced || !say) return null;
    const own = join(dirname(html), "audio", `${i + 1}.wav`);
    const file = existsSync(own) ? own : join(tmp, `${i + 1}.aiff`);
    if (file !== own) {
      const text = join(tmp, `${i + 1}.txt`);
      writeFileSync(text, say);
      await run("say", ["-v", voice ?? (lang.startsWith("ja") ? "Kyoko" : "Samantha"), ...(rate ? ["-r", rate] : []), "-o", file, "-f", text]);
    }
    const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
    return { file, duration: Number(stdout) };
  }));

  let clock = 0;
  const perSecond = /^(ja|zh|ko)/.test(lang) ? 7 : 15; // characters read comfortably beside a moving picture
  const timing = scenes.map(({ caption, hold }, i) => {
    const start = clock, voiceStart = start + LEAD, reading = caption.length / perSecond;
    // Silent captions finish appearing early, so the full sentence stays up to be read.
    const voiceEnd = voiceStart + (audio[i]?.duration ?? reading * 0.6);
    clock = Math.ceil(Math.max(audio[i] ? voiceEnd + TAIL : start + reading + 1.2, start + hold) * FPS) / FPS;
    return { start, voiceStart, voiceEnd, end: clock };
  });
  const setup = `(${install})(${JSON.stringify(timing)})`;
  const problems = await first.evaluate(setup);
  timing.forEach((t, i) => {
    const s = t.end - t.start;
    if (s > 8) problems.push(`scene ${i + 1}: ${s.toFixed(1)}s, over 8s; shorten the caption`);
    console.log(`${String(i + 1).padStart(2)}  ${t.start.toFixed(1).padStart(5)}s  +${s.toFixed(1)}s  ${scenes[i].caption || "(no caption)"}`);
  });
  console.log(`total ${clock.toFixed(1)}s`);
  if (clock > 75) problems.push(`total ${clock.toFixed(1)}s, over 75s; shorten captions or cut a scene`);
  problems.forEach((p) => console.log(`FIX  ${p}`));

  const frames = join(tmp, "frames");
  mkdirSync(frames);
  const total = Math.round(clock * FPS);
  // Stills: one mid-sentence and one finished frame per scene.
  const jobs = stills
    ? timing.flatMap((t) => [t.start + (t.end - t.start) * 0.45, t.end - 1.5 / FPS])
    : Array.from({ length: total }, (_, f) => (f + 0.5) / FPS);
  let next = 0;
  const work = async (tab) => {
    while (next < jobs.length) {
      const f = next++;
      await tab.evaluate(`seek(${jobs[f]})`);
      const { data } = await tab.send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
      writeFileSync(join(frames, `${String(f).padStart(5, "0")}.jpg`), data, "base64");
    }
  };
  const tabs = [first, ...await Promise.all(Array.from({ length: WORKERS - 1 }, async () => {
    const tab = await openTab(port);
    await tab.evaluate(setup);
    return tab;
  }))];
  await Promise.all(tabs.map(work));

  const pictures = ["-v", "error", "-y", "-framerate", String(FPS), "-i", join(frames, "%05d.jpg")];
  mkdirSync(dirname(out), { recursive: true });
  if (stills) {
    await run("ffmpeg", [...pictures, "-vf", `scale=640:-1,tile=4x${Math.ceil(jobs.length / 4)}`, "-frames:v", "1", out]);
  } else {
    const clips = audio.flatMap((a, i) => a ? [{ file: a.file, ms: Math.round(timing[i].voiceStart * 1000) }] : []);
    const delays = clips.map((c, i) => `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${c.ms}:all=1[a${i}]`);
    const mix = `${delays.join(";")};${clips.map((_, i) => `[a${i}]`).join("")}amix=inputs=${clips.length}:normalize=0,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[a]`;
    await run("ffmpeg", [...pictures, ...clips.flatMap((c) => ["-i", c.file]),
      ...(clips.length ? ["-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"] : []),
      "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-t", String(clock), "-movflags", "+faststart", out]);
  }
  console.log(out);
  if (problems.length) process.exitCode = 1;
} finally {
  if (chrome?.exitCode === null) { const gone = new Promise((ok) => chrome.once("exit", ok)); chrome.kill("SIGKILL"); await gone; }
  chrome?.stderr.destroy(); // a Chrome helper can outlive it and hold this pipe, which keeps Node running
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
