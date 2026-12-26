// Длинный снимок страницы целиком: node tools/capture_full.mjs <url> <out.png> [w] [scale]
import puppeteer from "puppeteer-core";
const [url, out, w = 1280, s = 2] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars", "--force-dark-mode", "--blink-settings=preferredColorScheme=0"] });
const p = await b.newPage();
await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
await p.setViewport({ width: +w, height: 800, deviceScaleFactor: +s });
await p.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
await new Promise(r => setTimeout(r, 2500));
await p.screenshot({ path: out, fullPage: true });
await b.close(); console.log("ok", out);
