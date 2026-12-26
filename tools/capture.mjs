// Снимок экрана публичного HUD для роликов: node tools/capture.mjs <url> <out.png> [w h scale wait_ms]
import puppeteer from "puppeteer-core";
const [url, out, w = 1920, h = 1080, s = 2, wait = 9000] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: +s });
await p.goto(url, { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
await new Promise(r => setTimeout(r, +wait));
if (process.argv[8]) { await p.click(process.argv[8]); await new Promise(r => setTimeout(r, 1500)); }
await p.screenshot({ path: out });
await b.close();
console.log("ok", out);
