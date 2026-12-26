// Сколько висит заставка: node tools/bootprobe.mjs <url> <прогонов> [замедление CPU]
import puppeteer from "puppeteer-core";
const [url, runs = 3, slow = 1, block = "", css = ""] = process.argv.slice(2);
for (let i = 0; i < +runs; i++) {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
  const p = await b.newPage(), errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 120)));
  p.on("requestfailed", r => errs.push("fail " + r.url().replace(/\?.*/, "").slice(-30)));
  await p.setViewport({ width: 1536, height: 864 });
  if (+slow > 1) await p.emulateCPUThrottling(+slow);
  if (block) { await p.setRequestInterception(true); p.on("request", r => (new RegExp(block).test(r.url()) ? r.respond({ status: 200, contentType: r.url().includes(".css") ? "text/css" : "text/javascript", body: "" }) : r.continue())); }
  if (css) await p.evaluateOnNewDocument((css) => addEventListener("DOMContentLoaded", () => { const x = document.createElement("style"); x.textContent = css; document.head.append(x); }), css);
  await p.evaluateOnNewDocument(() => {
    const T = window.__T = { long: 0, n: 0 }; let last = performance.now();
    const tick = () => { const n = performance.now(); T.long = Math.max(T.long, Math.round(n - last)); last = n; T.n++; const x = document.getElementById("boot"); if (x) { T.seen = T.seen || Math.round(n); if (x.querySelector("canvas") && !T.canvas) T.canvas = Math.round(n); if (x.classList.contains("out") && !T.out) T.out = Math.round(n); } else if (T.seen && !T.gone) T.gone = Math.round(n); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    addEventListener("DOMContentLoaded", () => { T.dcl = Math.round(performance.now()); });
  });
  const t0 = Date.now(); let g = "ok"; await p.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 }).catch(e => { g = e.message.slice(0, 60); });
  const nav = Date.now() - t0; await new Promise(r => setTimeout(r, 5000));
  console.log(block || css || "всё", i, g, "nav", nav, JSON.stringify(await p.evaluate(() => window.__T)), errs.slice(0, 3).join(" | "));
  await b.close();
}
