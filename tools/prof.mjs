// профиль холодного старта страницы: node tools/prof.mjs <url> [мс]
import puppeteer from "puppeteer-core";
const [url, ms = 5000] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new", args: ["--hide-scrollbars"] });
const p = await b.newPage(); await p.setViewport({ width: 1536, height: 864, deviceScaleFactor: 1 });
await p.evaluateOnNewDocument(() => {
  window.__t = []; const w = (o, n, tag) => { const f = o[n]; o[n] = function (...a) { const t = performance.now(), r = f.apply(this, a), d = performance.now() - t; if (d > 25) window.__t.push([tag(this, a), Math.round(t), Math.round(d)]); return r; }; };
  w(HTMLCanvasElement.prototype, "getContext", (c, a) => "getContext " + a[0] + " " + (c.id || c.className));
  w(CanvasRenderingContext2D.prototype, "getImageData", (c) => "getImageData " + c.canvas.id);
  w(CanvasRenderingContext2D.prototype, "drawImage", (c) => "drawImage " + c.canvas.id);
  for (const n of ["getProgramParameter", "getShaderParameter", "texImage2D", "generateMipmap", "drawArrays", "getExtension", "getUniformLocation"]) w(WebGL2RenderingContext.prototype, n, () => "gl." + n);
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__t.push(["ДОЛГАЯ ЗАДАЧА", Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ["longtask"] });
});
const c = await p.createCDPSession(); await c.send("Profiler.enable"); await c.send("Profiler.setSamplingInterval", { interval: 1000 }); await c.send("Profiler.start");
await p.goto(url, { waitUntil: "domcontentloaded" }); await new Promise((r) => setTimeout(r, +ms));
const { profile } = await c.send("Profiler.stop");
const by = {}, id = Object.fromEntries(profile.nodes.map((n) => [n.id, n]));
profile.samples.forEach((s, i) => { const n = id[s], f = n.callFrame, k = `${f.functionName || "(без имени)"} ${f.url.split("/").pop().split("?")[0]}:${f.lineNumber + 1}`; by[k] = (by[k] || 0) + (profile.timeDeltas[i] || 0) / 1000; });
console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => Math.round(v).toString().padStart(6) + " мс  " + k).join("\n"));
console.log((await p.evaluate(() => window.__t)).sort((a, b) => a[1] - b[1]).slice(0, 30).map((x) => `  ${x[1]} +${x[2]}  ${x[0]}`).join("\n"));
await b.close();
