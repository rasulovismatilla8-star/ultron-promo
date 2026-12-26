// Первый и повторный запуск с одним профилем: node tools/coldwarm.mjs <url> <папка-профиля> [папка с подменой файлов] [css] [запусков]
import puppeteer from "puppeteer-core"; import fs from "fs"; import path from "path";
const [url, prof, over = "", css = "", runs = 2] = process.argv.slice(2);
fs.rmSync(prof, { recursive: true, force: true });
const line = [];
for (let i = 0; i < +runs; i++) {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", userDataDir: prof, args: ["--hide-scrollbars"] });
  const p = await b.newPage(); await p.setViewport({ width: 1536, height: 864 });
  if (over) { await p.setRequestInterception(true); p.on("request", r => { const f = path.join(over, path.basename(new URL(r.url()).pathname)); /\.(css|js|html)$/.test(f) && fs.existsSync(f) ? r.respond({ status: 200, contentType: f.endsWith("css") ? "text/css" : f.endsWith("js") ? "text/javascript" : "text/html; charset=utf-8", body: fs.readFileSync(f) }) : r.continue(); }); }
  await p.evaluateOnNewDocument((css) => {
    const T = window.__T = { stall: 0, n: 0, gone: 0 }; let last = 0;
    const tick = () => { const n = performance.now(); if (last && n - last > 50) T.stall += Math.round(n - last); if (last) T.max = Math.max(T.max || 0, Math.round(n - last)); last = n; T.n++; if (T.seen && !T.gone && !document.getElementById("boot")) T.gone = Math.round(n); if (document.getElementById("boot")) T.seen = 1; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    if (css) addEventListener("DOMContentLoaded", () => { const x = document.createElement("style"); x.textContent = css; document.head.append(x); });
  }, css);
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 }).catch(() => {}); await new Promise(r => setTimeout(r, 7500));
  line.push((i ? "повторный" : "первый") + ": " + JSON.stringify(await p.evaluate(() => window.__T))); await b.close();
}
console.log(line.join("\n"));
