// серия снимков анимации: node tools/seq.mjs <url> <префикс> <ждать_мс> <js|-> <кадров> <шаг_мс> [w h]
import puppeteer from "puppeteer-core";
const [url, out, wait, js, n, step, w = 1536, h = 864] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
const p = await b.newPage(); const errs = [];
p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
p.on("response", r => { if (r.status() >= 400) errs.push(r.status() + " " + r.url().replace(/token=[^&]*/, "")); });
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
await new Promise(r => setTimeout(r, +wait));
let res; if (js !== "-") res = await p.evaluate(js);
const t0 = Date.now(), ts = [];
for (let i = 0; i < +n; i++) { const due = t0 + i * +step, d = due - Date.now(); if (d > 0) await new Promise(r => setTimeout(r, d)); ts.push(Date.now() - t0); await p.screenshot({ path: `${out}_${i}.jpg`, type: "jpeg", quality: 80 }); }
await b.close();
console.log("кадры", ts.join(","), "| результат", JSON.stringify(res), "| ошибки", errs.length ? errs.slice(0, 6).join(" ;; ") : "нет");
