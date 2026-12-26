// проверка интерфейса: node tools/uitest.mjs <url> <сценарий.mjs> [w h]; сценарий экспортирует default async (p, ok, sleep, shot)
import puppeteer from "puppeteer-core"; import { pathToFileURL } from "url";
const [url, file, w = 1536, h = 864] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
const p = await b.newPage(), errs = []; let bad = 0, n = 0;
p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
const ok = (c, t) => { n++; if (!c) bad++; console.log(c ? "ок  " : "ПЛОХО", t); }, sleep = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
try { const m = await import(pathToFileURL(file)); await m.default(p, ok, sleep); } catch (e) { bad++; console.log("ПЛОХО сценарий упал:", e.message); }
await b.close(); ok(!errs.length, "нет ошибок на странице " + errs.slice(0, 5).join(" ;; ")); console.log(`итог: ${n - bad} из ${n}`); process.exit(bad ? 1 : 0);
