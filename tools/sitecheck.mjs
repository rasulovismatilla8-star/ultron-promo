// Снимки сайта на разных высотах прокрутки: node tools/sitecheck.mjs <url> <префикс> <w> <h> <доля,доля,...>
import puppeteer from "puppeteer-core";
const [url, out, w, h, at] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars", "--allow-file-access-from-files"] });
const p = await b.newPage(), errs = [];
p.on("pageerror", e => errs.push(e.message)); p.on("requestfailed", r => errs.push("fail " + r.url().slice(-40)));
await p.setViewport({ width: +w, height: +h });
await p.goto(url, { waitUntil: "load", timeout: 30000 });
await new Promise(r => setTimeout(r, 2200));
const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
let i = 0;
for (const f of at.split(",")) {
  await p.evaluate(y => { document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, y); }, Math.round(+f * H));
  await new Promise(r => setTimeout(r, 1300));
  await p.screenshot({ path: `${out}${i++}.png` });
}
console.log("высота", H, "ошибки", errs.length ? errs.slice(0, 5) : "нет", "вбок", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await b.close();
