// Сцена «режим жестов»: голограммы приложений, рука-скелет (как у трекера), окна-голограммы.
// Общие помощники — для ролика 4 и вставки в ролик 1.
FILM.makeGest = function (F) {
  const { W, H, u, P, HND, add } = F;
  const tl = () => F.tl;
  const L = (a, b) => (P ? b : a);
  const px = (n) => n * u;
  const APPS = [["🌐", "Браузер"], ["💻", "Код"], ["🎵", "Музыка"], ["📁", "Файлы"], ["🎮", "Игры"], ["⚙️", "Настройки"]];
  const tilePos = (i) => P
    ? { x: W / 2 + ((i % 3) - 1) * px(250), y: H * 0.34 + Math.floor(i / 3) * px(240) }
    : { x: W / 2 + (i - 2.5) * px(232), y: H * 0.47 };
  const g = { APPS, tilePos, L, px };
  g.tiles = () => APPS.map(([ic, name], i) => add(`<div class="abs tile"><div><b>${ic}</b><span>${name}</span></div></div>`,
    { left: tilePos(i).x, top: tilePos(i).y, xPercent: -50, yPercent: -50, opacity: 0 }));
  // кончик указательного пальца в точку (tx, ty): смещение кончика от запястья ≈ (−0.237, −1.2)·размер
  g.tip = (tx, ty) => ({ x: (tx + 0.237 * HND.s * H) / W, y: (ty + 1.2 * HND.s * H) / H });
  g.pose = (name, at, d = 0.3) => tl().to(HND.ext, { ...Object.fromEntries(FILM.POSES[name].map((v, i) => [i, v])), duration: d, ease: "power2.inOut" }, at);
  g.press = (at) => tl().fromTo(HND, { press: 0 }, { press: 1, duration: 0.55, ease: "power1.out", immediateRender: false }, at);
  // окно-голограмма: картинка внутри «рамки браузера»
  g.win = (img, title, tall) => {
    const ww = L(W * 0.56, W * 0.9), wh = ww * 9 / 16;
    const e = add(`<div class="abs card" style="width:${ww}px;height:${wh + px(46)}px;overflow:hidden;border-color:rgba(120,220,255,.7);
        box-shadow:0 0 ${px(60)}px rgba(47,200,255,.45);background:rgba(4,16,36,.92)">
        <div style="height:${px(46)}px;display:flex;align-items:center;gap:${px(10)}px;padding:0 ${px(18)}px;background:rgba(20,40,70,.9);font-size:${px(20)}px;color:#a9cbe8">
          <b style="width:${px(12)}px;height:${px(12)}px;border-radius:50%;background:#ff5f57"></b><b style="width:${px(12)}px;height:${px(12)}px;border-radius:50%;background:#febc2e"></b><b style="width:${px(12)}px;height:${px(12)}px;border-radius:50%;background:#28c840"></b>
          &nbsp;${title}</div>
        <div style="height:${wh}px;overflow:hidden;position:relative"><img class="wi" src="../assets/ui/${img}" style="width:100%;display:block;${tall ? "" : "height:100%;object-fit:cover"}"></div></div>`,
      { left: W / 2, top: H * L(0.5, 0.45), xPercent: -50, yPercent: -50, opacity: 0 });
    e.ww = ww; e.wh = wh;
    return e;
  };
  g.chip = (html, at, out) => {
    const e = add(`<div class="abs gchip">${html}</div>`, { left: W / 2, top: H * L(0.9, 0.8), xPercent: -50, yPercent: -50, opacity: 0 });
    tl().fromTo(e, { opacity: 0, y: px(30), scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(2)" }, at);
    if (out) tl().to(e, { opacity: 0, y: -px(20), duration: 0.25, ease: "power2.in" }, out);
    return e;
  };
  // рамка «камеры»: уголки и статус
  g.camFrame = (at) => {
    const m = px(40), s = px(60), out = [];
    [[0, 0, "border-right:0;border-bottom:0"], [1, 0, "border-left:0;border-bottom:0"], [0, 1, "border-right:0;border-top:0"], [1, 1, "border-left:0;border-top:0"]].forEach(([cx, cy, st]) => {
      const e = add(`<div class="abs brk" style="${st}"></div>`, { left: cx ? W - m - s : m, top: cy ? H - m - s : m, opacity: 0 });
      tl().fromTo(e, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" }, at);
      out.push(e);
    });
    const st = add(`<div class="abs" style="font-size:${px(22)}px;letter-spacing:.24em;font-weight:700;color:#bfefff;white-space:nowrap">
        <span style="display:inline-block;width:${px(14)}px;height:${px(14)}px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 ${px(12)}px #ff3b5c;margin-right:${px(12)}px"></span>КАМЕРА · РЕЖИМ ЖЕСТОВ</div>`,
      { left: m + px(26), top: m + px(22), opacity: 0 });
    tl().fromTo(st, { opacity: 0, x: -px(20) }, { opacity: 1, x: 0, duration: 0.4 }, at + 0.1);
    out.push(st);
    return out;
  };
  return g;
};

// Ролик 4 «Жесты» (~28 с)
FILM.films["4"] = function (F) {
  const { tl, W, H, u, P, G, S, HND, add, split, reveal, flash, shake } = F;
  const g = FILM.makeGest(F), { L, px } = g;
  const VO = { a: [0.4, 3.18], b: [4.0, 1.3], c: [5.8, 2.101], d: [8.3, 2.49], e: [11.2, 3.765], f: [15.3, 2.347], h: [17.9, 1.61], i: [20.0, 3.125], j: [23.3, 3.785] };
  F.vo = Object.values(VO);
  const END = 33.4;

  gsap.set(S, { a: 0.8 });
  // ===== 0 – 3.6: сразу голограммы и рука (крючок с первого кадра)
  const tiles = g.tiles();
  tiles.forEach((e, i) => {
    tl.fromTo(e, { opacity: 0.55, scale: 0.85, rotationY: L(-25 + i * 10, 0) }, { opacity: 0.95, scale: 1, rotationY: 0, duration: 0.45, ease: "expo.out" }, 0.02 * i);
    tl.to(e, { y: "-=" + px(10), duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.6 + i * 0.12);
  });
  HND.s = L(0.28, 0.17);
  const t0 = g.tip(g.tilePos(1).x, g.tilePos(1).y + px(140));
  gsap.set(HND, { a: 1, x: t0.x, y: t0.y, rot: -0.12 });
  gsap.set(HND.ext, FILM.POSES.open.slice());
  const t1 = g.tip(g.tilePos(4).x, g.tilePos(4).y + px(130));
  tl.to(HND, { x: t1.x, y: t1.y, rot: 0.1, duration: 3.0, ease: "sine.inOut" }, 0.2);
  const q = add(`<div class="abs title glow" style="font-size:${px(L(62, 42))}px;font-weight:800;text-align:center;line-height:1.15;text-transform:none">Помнишь, как Тони Старк<br>управлял голограммами руками?</div>`,
    { left: W / 2, top: H * L(0.16, 0.13), xPercent: -50, yPercent: -50 });
  reveal(split(q, "words"), VO.a[0], { each: 0.11, y: 18 });
  tl.to(q, { opacity: 0, y: -px(30), filter: `blur(${px(8)}px)`, duration: 0.3, ease: "power2.in" }, 3.65);
  tl.to(tiles, { opacity: 0.18, scale: 0.92, duration: 0.35 }, 3.7);
  tl.to(HND, { a: 0.0, duration: 0.3 }, 3.7);

  // ===== 4.0 – 5.4: «Теперь так можешь ты.»
  const now = add(`<div class="abs title glow" style="font-size:${px(L(150, 120))}px;font-weight:900;text-align:center;line-height:1">${P ? "Теперь —<br>ты." : "Теперь — ты."}</div>`,
    { left: W / 2, top: H * 0.47, xPercent: -50, yPercent: -50 });
  tl.fromTo(now, { opacity: 0, scale: 1.5, letterSpacing: "0.3em", filter: `blur(${px(16)}px)` }, { opacity: 1, scale: 1, letterSpacing: "0.04em", filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, VO.b[0]);
  flash(VO.b[0] + 0.05, 0.6); shake(VO.b[0] + 0.05, 9);
  tl.to(now, { scale: 1.05, duration: 1.0, ease: "sine.inOut" }, VO.b[0] + 0.45);
  tl.to(now, { opacity: 0, scale: 3, filter: `blur(${px(20)}px)`, duration: 0.4, ease: "power3.in" }, 5.3);

  // ===== 5.7 – 8.0: «Скажи: включи режим жестов»
  const say = add(`<div class="abs bubble me" style="font-size:${px(L(56, 50))}px">🎙 «Включи режим жестов»</div>`, { left: W / 2, top: H * 0.47, xPercent: -50, yPercent: -50, opacity: 0 });
  tl.fromTo(say, { opacity: 0, y: px(50), scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.7)" }, 5.75);
  tl.to(say, { borderColor: "rgba(56,240,176,.8)", boxShadow: `0 0 ${px(40)}px rgba(56,240,176,.45)`, duration: 0.3 }, 7.1);
  const cf = g.camFrame(7.2);
  flash(7.25, 0.45);
  tl.to(say, { opacity: 0, y: -px(40), duration: 0.3, ease: "power2.in" }, 7.85);
  tl.to(tiles, { opacity: 0.95, scale: 1, duration: 0.45, ease: "back.out(1.6)", stagger: 0.04 }, 7.5);
  const t2 = g.tip(g.tilePos(3).x + px(60), g.tilePos(3).y + px(170));
  tl.set(HND, { x: t2.x, y: t2.y, rot: 0 }, 7.6);
  tl.to(HND, { a: 1, duration: 0.35 }, 7.65);

  // ===== 8.3 – 10.9: клик в воздухе → открывается браузер
  g.chip("<em>☝</em> Нажми пальцем в воздухе — клик", 8.3, 10.95);
  g.pose("point", 8.3);
  const tp = g.tilePos(0), t3 = g.tip(tp.x, tp.y);
  tl.to(HND, { x: t3.x, y: t3.y, duration: 0.9, ease: "power3.inOut" }, 8.4);
  g.press(9.35);
  tl.to(tiles[0], { scale: 0.86, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, 9.35);
  tl.to(tiles[0], { boxShadow: `0 0 ${px(70)}px rgba(56,240,176,.9)`, borderColor: "#38f0b0", duration: 0.2 }, 9.35);
  flash(9.4, 0.25);
  const w1 = g.win("github.png", "github.com/rasulovismatilla8-star/ultron", true);
  tl.fromTo(w1, { opacity: 0, scale: 0.15, x: tp.x - W / 2, y: tp.y - H * L(0.5, 0.45) }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.6, ease: "expo.out" }, 9.5);
  tl.to(tiles, { opacity: 0.12, duration: 0.4 }, 9.55);
  const t4 = g.tip(W * L(0.72, 0.68), H * L(0.62, 0.62));
  tl.to(HND, { x: t4.x, y: t4.y, duration: 0.8, ease: "power2.inOut" }, 9.9);

  // ===== 11.2 – 15.0: два пальца — прокрутка, взмах — следующее окно
  g.chip("<em>✌</em> Два пальца — прокрутка", 11.2, 12.85);
  g.pose("two", 11.2);
  tl.to(HND, { y: "-=" + L(0.2, 0.12), duration: 1.3, ease: "power1.inOut" }, 11.5);
  tl.to(w1.querySelector(".wi"), { y: -w1.ww * 1.27, duration: 1.3, ease: "power1.inOut" }, 11.5);
  g.chip("<em>🖐</em> Взмах ладонью — следующее окно", 12.95, 15.2);
  g.pose("open", 12.9, 0.25);
  const t5 = g.tip(W * L(0.78, 0.8), H * 0.55), t6 = g.tip(W * L(0.22, 0.2), H * 0.52);
  tl.to(HND, { x: t5.x, y: t5.y, rot: 0.15, duration: 0.3, ease: "power2.out" }, 12.95);
  tl.to(HND, { x: t6.x, y: t6.y, rot: -0.25, duration: 0.5, ease: "power3.in" }, 13.3);
  const w2 = g.win("home.png", "U.L.T.R.O.N.", false);
  tl.to(w1, { x: -W * 0.85, rotationY: 25, opacity: 0, duration: 0.55, ease: "power3.in" }, 13.4);
  tl.fromTo(w2, { x: W * 0.85, rotationY: -25, opacity: 0 }, { x: 0, rotationY: 0, opacity: 1, duration: 0.6, ease: "expo.out" }, 13.6);
  flash(13.65, 0.2);
  const t7 = g.tip(W * L(0.66, 0.62), H * L(0.5, 0.52));
  tl.to(HND, { x: t7.x, y: t7.y, rot: 0, duration: 0.8, ease: "power2.inOut" }, 14.2);

  // ===== 15.3 – 17.7: кулак — выход
  g.chip("<em>✊</em> Кулак — снова обычный режим", 15.3, 17.6);
  g.pose("fist", 15.4, 0.35);
  tl.to([w2, ...tiles], { scale: 0, opacity: 0, duration: 0.4, ease: "power3.in", stagger: 0.02 }, 15.95);
  flash(16.35, 0.5); shake(16.35, 6);
  tl.set(G, { x: 0.5, y: L(0.45, 0.42), r: L(0.2, 0.22), rings: 1, cities: 1 }, 16.3);
  tl.fromTo(G, { a: 0 }, { a: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, 16.35);
  tl.to(HND, { a: 0, duration: 0.4 }, 16.8);

  // ===== 17.9 – 19.6: «Нужна только веб-камера.»
  const cam = add(`<div class="abs title glow" style="font-size:${px(L(80, 72))}px;font-weight:900;text-align:center;line-height:1.1">📷 ${P ? "Нужна только<br>веб-камера" : "Нужна только веб-камера"}</div>`,
    { left: W / 2, top: H * L(0.84, 0.75), xPercent: -50, yPercent: -50 });
  tl.fromTo(cam, { opacity: 0, y: px(40), filter: `blur(${px(10)}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, VO.h[0]);
  tl.to([cam], { opacity: 0, y: -px(30), duration: 0.3, ease: "power2.in" }, 19.55);
  tl.to(G, { a: 0, duration: 0.4 }, 19.5);
  tl.to(cf, { opacity: 0, duration: 0.3 }, 19.5);

  // ===== 19.8 – 28: призыв
  F.guideBeat(19.8);
  F.cta(25.2, { resAt: 5.4 });
  tl.to("#frame", { opacity: 0, duration: 0.5, ease: "power1.in" }, END - 0.5);
  tl.set({}, {}, END);
  return END;
};
