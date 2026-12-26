// сколько стоит холодный запуск WebGL2 при разных настройках (каждый раз новый браузер)
import puppeteer from "puppeteer-core";
for (const [name, opt, worker] of [["low-power", { powerPreference: "low-power" }], ["по умолчанию", {}], ["high-performance", { powerPreference: "high-performance" }], ["в отдельном потоке", {}, 1]]) {
  const out = [];
  for (let i = 0; i < 2; i++) {
    const b = await puppeteer.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: "new" }), p = await b.newPage();
    await p.goto("data:text/html,<body><canvas id=a></canvas>"); await new Promise((r) => setTimeout(r, 300));
    out.push(await p.evaluate(async (opt, worker) => {
      const info = (g) => { const e = g && g.getExtension("WEBGL_debug_renderer_info"); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL).slice(0, 60) : "нет"; };
      const t = performance.now();
      if (!worker) { const g = document.createElement("canvas").getContext("webgl2", opt); return [Math.round(performance.now() - t), info(g)]; }
      let gap = 0, last = t; const iv = setInterval(() => { const n = performance.now(); gap = Math.max(gap, n - last); last = n; }, 5);
      const w = new Worker(URL.createObjectURL(new Blob(['const t=performance.now();const g=new OffscreenCanvas(64,64).getContext("webgl2");postMessage([Math.round(performance.now()-t),!!g])'])));
      const r = await new Promise((res) => { w.onmessage = (e) => res(e.data); }); clearInterval(iv);
      return [r[0], "страница стояла не дольше " + Math.round(gap) + " мс"];
    }, opt, worker)); await b.close();
  }
  console.log(name.padEnd(20), out.map((x) => x[0] + " мс").join(", "), "|", out[1][1]);
}
