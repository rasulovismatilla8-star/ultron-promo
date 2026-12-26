// Рендер ролика кадр за кадром: headless Edge → PNG → ffmpeg (H.264).
//   node tools/render.mjs <film> <w> <h> <fps> <out.mp4>            — весь ролик
//   node tools/render.mjs <film> <w> <h> stills <dir> t1,t2,...     — отдельные кадры (проверка)
import puppeteer from "puppeteer-core";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [film, w, h, mode, out, times] = process.argv.slice(2);
const W = +w, H = +h;
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const page_url = pathToFileURL(path.resolve("src/film.html")).href + `?film=${film}&w=${W}&h=${H}`;

const browser = await puppeteer.launch({
  executablePath: EDGE, headless: "new",
  args: ["--allow-file-access-from-files", "--disable-gpu-vsync", "--force-color-profile=srgb", "--hide-scrollbars", "--mute-audio"],
});
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("PAGE ERROR:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("console:", m.text()));
await page.goto(page_url, { waitUntil: "load" });
await page.waitForFunction("window.__ready === true", { timeout: 60000 });
const dur = await page.evaluate("window.__duration");

async function frame(t) {
  await page.evaluate((x) => window.__seek(x), t);
  return page.screenshot({ type: "png", optimizeForSpeed: true });
}

if (mode === "stills") {
  mkdirSync(out, { recursive: true });
  for (const t of times.split(",").map(Number)) {
    const buf = await frame(t);
    const { writeFileSync } = await import("node:fs");
    writeFileSync(path.join(out, `f${film}_${W}x${H}_${t.toFixed(2)}.png`), buf);
  }
  console.log("stills ok");
} else {
  // кадры сначала на диск (JPEG 95), потом сборка ffmpeg — надёжнее, чем труба
  const fps = +mode, n = Math.round(dur * fps), from = +(times || 0);
  const dir = out.replace(/\.mp4$/, "_frames");
  mkdirSync(dir, { recursive: true });
  const { writeFileSync, existsSync } = await import("node:fs");
  const t0 = Date.now();
  for (let i = from; i < n; i++) {
    const f = path.join(dir, `${String(i).padStart(5, "0")}.jpg`);
    if (existsSync(f)) continue;
    await page.evaluate((x) => window.__seek(x), i / fps);
    writeFileSync(f, await page.screenshot({ type: "jpeg", quality: 95, optimizeForSpeed: true }));
    if (i % 30 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await browser.close();
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(dir, "%05d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: "inherit" });
  await new Promise((r) => ff.on("close", r));
  console.log(`done ${n} frames, ${dur}s -> ${out}`);
  process.exit(0);
}
await browser.close();
