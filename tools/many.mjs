// Много снимков одним браузером: node tools/many.mjs <base-url> <out-dir> <w> <h> <jobs.json>
// job: { name, q: "&page=…", ls: {theme:"violet"}, js: "код перед снимком", wait: ms, w, h }
import puppeteer from "puppeteer-core";
import fs from "fs";
const [url, out, w, h, file] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(file, "utf8"));
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
for (const j of jobs) {
  const c = await b.createBrowserContext(), p = await c.newPage(), errs = [];
  p.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  await p.setViewport({ width: j.w || +w, height: j.h || +h, deviceScaleFactor: 1 });
  if (j.ls) await p.evaluateOnNewDocument(o => { for (const k in o) localStorage.setItem(k, o[k]); }, j.ls);
  await p.goto(url + (j.q || ""), { waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
  await new Promise(r => setTimeout(r, j.wait || 5000));
  if (j.js) { await p.evaluate(j.js).catch(e => errs.push("js: " + e.message.slice(0, 120))); await new Promise(r => setTimeout(r, j.after || 1200)); }
  await p.screenshot({ path: `${out}/${j.name}.png` });
  console.log(j.name, errs.length ? errs.join(" | ") : "ok");
  await c.close();
}
await b.close();
