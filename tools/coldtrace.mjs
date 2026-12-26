// Что тормозит холодный запуск: самые долгие события всех процессов браузера. node tools/coldtrace.mjs <url> [блок-regex]
import puppeteer from "puppeteer-core";
const [url, block = ""] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
const p = await b.newPage(); await p.setViewport({ width: 1536, height: 864 });
if (block) { await p.setRequestInterception(true); p.on("request", r => (new RegExp(block).test(r.url()) ? r.respond({ status: 200, contentType: "text/javascript", body: "" }) : r.continue())); }
await p.tracing.start({ categories: ["devtools.timeline", "gpu", "cc", "viz", "toplevel", "gpu.angle", "blink", "v8"] });
await p.goto(url, { waitUntil: "domcontentloaded" }).catch(() => {}); await new Promise(r => setTimeout(r, 6000));
const d = JSON.parse(Buffer.from(await p.tracing.stop()).toString()); await b.close();
const ev = d.traceEvents, nm = {}; for (const e of ev) if (e.name === "process_name" || e.name === "thread_name") nm[e.pid + (e.name === "thread_name" ? ":" + e.tid : "")] = e.args.name;
const t0 = ev.reduce((m, e) => (e.ts > 0 && e.ts < m ? e.ts : m), Infinity);
const who = (e) => (nm[e.pid] || e.pid) + "/" + (nm[e.pid + ":" + e.tid] || e.tid), min = +(process.argv[4] || 120) * 1000;
const L = ev.filter(e => e.ph === "X" && e.dur > min && /CrGpuMain|CrRendererMain|Compositor$/.test(who(e)) && !/RunTask|Flush$|PutChanged|ExecuteDeferred/.test(e.name)).sort((a, c) => a.ts - c.ts).slice(0, 60);
for (const e of L) console.log(String(Math.round((e.ts - t0) / 1000)).padStart(5), "+", String(Math.round(e.dur / 1000)).padStart(5), who(e), e.name, JSON.stringify(e.args).replace(/token=[^&"]*/g, "").slice(0, 110));
