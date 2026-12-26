// Ролик 1 «Настоящее» (~38 с). Земля-ядро проходит через весь ролик и превращается в настоящий интерфейс Альтрона.
FILM.films["1"] = function (F) {
  let { tl } = F;
  const { W, H, u, P, G, V, S, HND, add, split, reveal, type, flash, shake } = F;
  const L = (a, b) => (P ? b : a);                 // значение для 16:9 / для 9:16
  const VO = { v1: [0.6, 2.495], v2: [3.4, 1.688], v3: [5.6, 1.976], v4: [8.4, 3.235], v5: [12.2, 3.836], v6: [16.6, 3.272],
    v7: [20.5, 3.984], v8: [25.0, 2.701], v9: [28.3, 3.794], v10: [32.8, 2.942] };
  F.vo = Object.values(VO);
  const END = 55.0;
  const px = (n) => n * u;

  // ============ 0. Крючок: на первом кадре — настоящий интерфейс, затем вспышка и история
  const teaser = add(`<div class="abs shot" style="width:${W}px;height:${H}px;border-radius:0;border:0"><img src="../assets/ui/home.png" style="object-fit:cover"></div>`, { left: 0, top: 0 });
  tl.fromTo(teaser, { scale: 1.18, opacity: 1, filter: "brightness(1.15)" }, { scale: 1.06, duration: 0.5, ease: "none" }, 0)
    .to(teaser, { opacity: 0, filter: `brightness(2.5) blur(${px(18)}px)`, duration: 0.12, ease: "power2.in" }, 0.42);
  flash(0.44, 0.9);

  // ============ A. «Мы выросли…» → «ВАШЕ НАСТОЯЩЕЕ» (0 – 7.9)
  G.x = 0.5; G.y = L(0.47, 0.42); G.r = L(0.3, 0.26);
  const l1 = add(`<div class="abs line" style="font-size:${px(L(56, 54))}px;text-align:center;line-height:1.25">Мы выросли, глядя<br>на Джарвиса Тони Старка…</div>`,
    { left: W / 2, top: H * 0.44, xPercent: -50, yPercent: -50 });
  if (!P) l1.innerHTML = "Мы выросли, глядя на Джарвиса Тони Старка…";
  const l2 = add(`<div class="abs line" style="font-size:${px(L(56, 54))}px;text-align:center">…и думали, что это <span class="cy glow" style="font-weight:600">будущее</span>.</div>`,
    { left: W / 2, top: H * 0.56, xPercent: -50, yPercent: -50 });
  const scan = add(`<div class="abs" style="width:${W}px;height:2px;background:linear-gradient(90deg,transparent,#2fc8ff,transparent);box-shadow:0 0 18px #2fc8ff"></div>`, { left: 0, top: H * 0.5, opacity: 0 });
  tl.fromTo(scan, { opacity: 0, scaleX: 0 }, { opacity: 0.9, scaleX: 1, duration: 0.6, ease: "expo.out" }, 0.0)
    .to(scan, { y: -H * 0.2, opacity: 0, duration: 0.9, ease: "power2.in" }, 0.55);
  gsap.set(S, { a: 0.0 });
  tl.to(S, { a: 1, duration: 2.5, ease: "sine.out" }, 0);
  reveal(split(l1), VO.v1[0], { each: 0.045 });
  tl.to(l1, { y: -px(36), opacity: 0.32, duration: 0.7, ease: "power3.inOut" }, VO.v2[0] - 0.25);
  reveal(split(l2), VO.v2[0], { each: 0.04 });
  tl.to([l1, l2], { opacity: 0, y: "-=" + px(50), filter: `blur(${px(14)}px)`, duration: 0.35, ease: "power2.in" }, 5.3);

  const pre = add(`<div class="abs line" style="font-size:${px(L(44, 46))}px;color:#bfe6ff">Теперь это —</div>`, { left: W / 2, top: H * L(0.37, 0.39), xPercent: -50, yPercent: -50 });
  const big = add(`<div class="abs title glow" style="font-size:${px(L(150, 112))}px;font-weight:900;text-align:center;line-height:.95">${P ? "ваше<br>настоящее" : "ваше настоящее"}</div>`,
    { left: W / 2, top: H * L(0.52, 0.53), xPercent: -50, yPercent: -50 });
  reveal(split(pre), VO.v3[0] - 0.05, { each: 0.03 });
  tl.fromTo(big, { opacity: 0, scale: 1.35, letterSpacing: "0.32em", filter: `blur(${px(18)}px)` },
    { opacity: 1, scale: 1, letterSpacing: "0.06em", filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, VO.v3[0] + 0.55);
  flash(VO.v3[0] + 0.6, 0.55); shake(VO.v3[0] + 0.6, 9);
  tl.to(big, { scale: 1.06, duration: 1.2, ease: "sine.inOut" }, VO.v3[0] + 1.1);
  // пролёт сквозь слово — за ним уже стоит Земля
  tl.to(pre, { opacity: 0, y: -px(30), duration: 0.3, ease: "power2.in" }, 7.35);
  tl.to(big, { scale: 9, opacity: 0, filter: `blur(${px(26)}px)`, duration: 0.6, ease: "power3.in" }, 7.4);
  tl.to(S, { warp: 1, duration: 0.45, ease: "power2.in" }, 7.35).to(S, { warp: 0, duration: 0.9, ease: "power3.out" }, 7.85);
  tl.fromTo(G, { a: 0, r: G.r * 2.4 }, { a: 1, r: G.r, duration: 1.1, ease: "expo.out" }, 7.55);
  tl.to(G, { rings: 1, duration: 1.0, ease: "power2.out" }, 8.0).to(G, { cities: 1, duration: 0.8 }, 8.6);

  // ============ B. U.L.T.R.O.N. (7.9 – 12.0)
  const logo = add(`<div class="abs orb title glow" style="font-size:${px(L(92, 84))}px;font-weight:900;letter-spacing:.2em">U.L.T.R.O.N.</div>`,
    { left: W / 2, top: H * L(0.84, 0.75), xPercent: -50, yPercent: -50 });
  const logoCh = split(logo);
  tl.fromTo(logoCh, { opacity: 0, y: (i) => px(((i * 37) % 90) - 45), x: (i) => px(((i * 53) % 120) - 60), filter: `blur(${px(12)}px)` },
    { opacity: 1, y: 0, x: 0, filter: "blur(0px)", duration: 0.7, ease: "expo.out", stagger: 0.05 }, VO.v4[0] + 0.05);
  const sub = add(`<div class="abs" style="font-size:${px(L(30, 36))}px;letter-spacing:.28em;text-transform:uppercase;color:#9fd8ff;white-space:nowrap;font-weight:600">Голосовой ИИ-ассистент для Windows</div>`,
    { left: W / 2, top: H * L(0.915, 0.81), xPercent: -50, yPercent: -50 });
  if (P) sub.innerHTML = "Голосовой ИИ-ассистент<br>для Windows", sub.style.textAlign = "center", sub.style.lineHeight = "1.35";
  reveal(split(sub, "words"), VO.v4[0] + 1.3, { each: 0.08, y: 14 });
  tl.to(G, { glow: 1, duration: 0.3, yoyo: true, repeat: 1 }, VO.v4[0] + 0.05);
  tl.to([logo, sub], { opacity: 0, y: "+=" + px(40), filter: `blur(${px(8)}px)`, duration: 0.35, ease: "power2.in" }, 11.75);

  // ============ C. Голос: «понимаю с полуслова» (12.0 – 16.4)
  // Земля уходит влево и становится ядром, вокруг неё — волна голоса
  const coreX = L(0.27, 0.5), coreY = L(0.5, 0.3), coreR = L(0.24, 0.17);
  tl.to(G, { x: coreX, y: coreY, r: coreR, rings: 0.35, cities: 0, duration: 0.75, ease: "power3.inOut" }, 11.8);
  gsap.set(V, { x: coreX, y: coreY, r: coreR * 1.22, amp: 1 });
  tl.fromTo(V, { a: 0 }, { a: 1, duration: 0.5 }, 12.3);
  const capC = add(`<div class="abs cap">Понимает с полуслова</div>`, { left: W * L(0.53, 0.08), top: H * L(0.2, 0.52), fontSize: px(L(28, 26)) });
  reveal(split(capC), 12.35, { each: 0.02, y: 10, blur: 6 });
  const bx = L(0.53, 0.08);
  const me = add(`<div class="abs bubble me mono" style="font-size:${px(L(54, 46))}px">zakroy okna edge</div>`, { left: W * bx, top: H * L(0.31, 0.6) });
  const meTxt = me.textContent;
  tl.fromTo(me, { opacity: 0, x: px(60), scale: 0.92 }, { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 12.55);
  type(me, meTxt, 12.6, 0.75, false);
  // транслит «переписывается» в нормальный русский — знак того, что он понял
  const fixed = "закрой окна Edge";
  const morph = { k: 0 };
  tl.to(morph, { k: 1, duration: 0.55, ease: "none", onUpdate: () => {
    const n = Math.round(morph.k * fixed.length);
    me.textContent = fixed.slice(0, n) + meTxt.slice(n);
    me.classList.toggle("mono", morph.k < 0.5);
  } }, 13.75);
  tl.to(me, { borderColor: "rgba(47,200,255,.7)", boxShadow: `0 0 ${px(30)}px rgba(47,200,255,.35)`, duration: 0.3 }, 13.75);
  const ok = add(`<div class="abs bubble ok" style="font-size:${px(L(48, 42))}px">✓ Готово — закрыл окна Edge</div>`, { left: W * bx, top: H * L(0.5, 0.72) });
  tl.fromTo(ok, { opacity: 0, y: px(30), scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.8)" }, 14.6);
  const think = add(`<div class="abs" style="font-size:${px(24)}px;color:#7fb4d8;letter-spacing:.1em">ULTRON · ДУМАЕТ…</div>`, { left: W * bx, top: H * L(0.455, 0.69), opacity: 0 });
  tl.to(think, { opacity: 1, duration: 0.2 }, 14.0).to(think, { opacity: 0, duration: 0.2 }, 14.5);
  tl.to(ok, { y: "-=" + px(8), duration: 1.2, ease: "sine.inOut" }, 15.1);
  tl.to([capC, me, ok], { opacity: 0, x: "+=" + px(80), duration: 0.35, ease: "power2.in", stagger: 0.04 }, 16.15);
  tl.to(V, { a: 0, duration: 0.3 }, 16.2);

  // ============ D. Ядро превращается в настоящий интерфейс Альтрона (16.4 – 20.4)
  // В скриншоте HUD (1920×1080) центр Земли ≈ (1072, 283), радиус ≈ 167
  const GX = 1072, GY = 283, GR = 167;
  const hud = add(`<div class="abs shot" style="width:1920px;height:1080px;transform-origin:0 0"><img src="../assets/ui/home.png"></div>`, { left: 0, top: 0, opacity: 0 });
  const M = { s: 1, cx: 0, cy: 0, a: 0 };
  const place = () => {
    gsap.set(hud, { x: M.cx - GX * M.s, y: M.cy - GY * M.s, scale: M.s, opacity: M.a });
  };
  const fitS = L(0.86 * W / 1920, 1.62 * W / 1920);
  const fit = { s: fitS, cx: L((W - 1920 * fitS) / 2 + GX * fitS, W * 0.5), cy: L((H - 1080 * fitS) / 2 + GY * fitS + px(30), H * 0.34) };
  const start = () => ({ s: (coreR * Math.min(W, H)) / GR, cx: coreX * W, cy: coreY * H });
  // ядро возвращается в центр, затем точно совпадает с Землёй интерфейса
  tl.to(G, { x: fit.cx / W, y: fit.cy / H, r: (GR * fitS * 2.1) / Math.min(W, H), rings: 0, duration: 0.6, ease: "power3.inOut" }, 16.3);
  tl.add(() => {}, 16.9);
  const z0 = 2.1;   // сначала интерфейс сильно приближен к Земле
  tl.fromTo(M, { s: fitS * z0, cx: fit.cx, cy: fit.cy, a: 0 }, { a: 1, duration: 0.35, ease: "none", onUpdate: place }, 16.85);
  tl.to(G, { a: 0, duration: 0.35, ease: "none" }, 16.95);
  tl.to(M, { s: fitS, duration: 1.3, ease: "expo.inOut", onUpdate: place }, 17.15);
  tl.fromTo(hud, { rotationX: 0 }, { rotationX: L(10, 6), rotationY: L(-6, 0), duration: 1.6, ease: "power2.inOut" }, 17.2);
  const capD = add(`<div class="abs cap">Видит, чем вы заняты</div>`, { left: W * L(0.07, 0.08), top: H * L(0.07, 0.765) });
  reveal(split(capD), 17.4, { each: 0.02, y: 10, blur: 6 });
  const chips = [
    ["<i></i>VS Code · проект <b>&nbsp;my-site</b>", L(0.05, 0.06), L(0.72, 0.81)],
    ["<i style='background:#ffc24a;box-shadow:0 0 10px #ffc24a'></i>Chrome · 3 вкладки", L(0.37, 0.06), L(0.8, 0.87)],
    ["<i style='background:#2fc8ff;box-shadow:0 0 10px #2fc8ff'></i>👁 Зрение включено · приватно", L(0.62, 0.06), L(0.72, 0.93)],
  ];
  chips.forEach(([h, x, y], i) => {
    const c = add(`<div class="abs chip">${h}</div>`, { left: W * x, top: H * y });
    tl.fromTo(c, { opacity: 0, y: px(40), scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.7)" }, 18.1 + i * 0.28);
    tl.to(c, { y: "-=" + px(10), duration: 1.4, ease: "sine.inOut" }, 18.6 + i * 0.28);
    tl.to(c, { opacity: 0, y: "+=" + px(30), duration: 0.25, ease: "power2.in" }, 20.05 + i * 0.03);
  });
  tl.to(capD, { opacity: 0, duration: 0.25 }, 20.1);

  // ============ E. Agent Room: выбор панели «Agent Network» → она раскрывается в комнату агентов (20.3 – 24.8)
  const PX = 1435, PY = 352, PW = 470, PH = 450;   // панель Agent Network в HUD
  const sel = add(`<div class="abs" style="border:2px solid #38f0b0;border-radius:${px(14)}px;box-shadow:0 0 ${px(30)}px rgba(56,240,176,.6), inset 0 0 ${px(30)}px rgba(56,240,176,.25)"></div>`, { opacity: 0 });
  const selPlace = () => gsap.set(sel, { left: M.cx - GX * M.s + PX * M.s, top: M.cy - GY * M.s + PY * M.s, width: PW * M.s, height: PH * M.s });
  tl.to(hud, { rotationX: 0, rotationY: 0, duration: 0.4, ease: "power2.out" }, 20.1);
  tl.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.25, onUpdate: selPlace }, 20.35);
  // приближаем панель к центру кадра
  const zs = L(1.9 * W / 1920 * 1.2, 2.2 * W / 1920);
  const tgt = { s: zs, cx: W / 2 - (PX + PW / 2 - GX) * zs, cy: H / 2 - (PY + PH / 2 - GY) * zs };
  tl.to(M, { s: tgt.s, cx: tgt.cx, cy: tgt.cy, duration: 0.85, ease: "expo.in", onUpdate: () => { place(); selPlace(); } }, 20.6);
  const room = add(`<div class="abs shot" style="width:${L(W * 0.84, W * 1.95)}px;height:${L(W * 0.84 * 9 / 16, W * 1.95 * 9 / 16)}px"><img src="../assets/ui/room.png"></div>`,
    { left: W / 2, top: H * L(0.545, 0.42), xPercent: -50, yPercent: -50, opacity: 0 });
  tl.to([hud, sel], { opacity: 0, duration: 0.3, ease: "none" }, 21.3);
  tl.fromTo(room, { opacity: 0, scale: 1.25, filter: `blur(${px(10)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out" }, 21.3);
  tl.to(room, { scale: 1.05, duration: 3, ease: "sine.inOut" }, 22.2);
  const capE = add(`<div class="abs cap">Команда ИИ-агентов · Agent Room</div>`, { left: W * L(0.08, 0.08), top: H * L(0.045, 0.075) });
  reveal(split(capE), 21.5, { each: 0.018, y: 10, blur: 6 });
  // результат: карточка готовой игры
  const res = add(`<div class="abs card" style="padding:${px(26)}px ${px(34)}px;display:flex;align-items:center;gap:${px(24)}px;min-width:${px(L(620, 860))}px">
      <div style="width:${px(92)}px;height:${px(92)}px;border-radius:${px(18)}px;background:linear-gradient(135deg,#0b0f1e,#151c34);border:1px solid #39ff88;box-shadow:0 0 ${px(24)}px rgba(57,255,136,.5);display:grid;place-items:center;font-size:${px(46)}px">🐍</div>
      <div><div style="font-size:${px(20)}px;letter-spacing:.25em;color:#39ff88;font-weight:700">ГОТОВО ✓</div>
      <div class="orb" style="font-size:${px(40)}px;font-weight:800;margin-top:${px(6)}px">NEON SNAKE</div>
      <div style="font-size:${px(22)}px;color:#9fc0de;margin-top:${px(4)}px">игра собрана · тестер проверил · можно публиковать</div></div></div>`,
    { left: W / 2, top: H * L(0.8, 0.72), xPercent: -50, yPercent: -50, opacity: 0 });
  tl.fromTo(res, { opacity: 0, y: px(80), scale: 0.85, rotationX: -40 }, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: 0.6, ease: "back.out(1.5)" }, 23.15);
  tl.to([room, res, capE], { opacity: 0, scale: 0.9, duration: 0.4, ease: "power2.in", stagger: 0.03 }, 24.6);

  // ============ E2. Режим жестов (24.9 – 29.9)
  {
    const g = FILM.makeGest(F), { tilePos } = g;
    const cf = g.camFrame(24.95);
    const tiles = g.tiles();
    tiles.forEach((e, i) => tl.fromTo(e, { opacity: 0, scale: 0.5, y: px(60) }, { opacity: 0.95, scale: 1, y: 0, duration: 0.5, ease: "expo.out" }, 25.0 + i * 0.05));
    const ttl = add(`<div class="abs title glow" style="font-size:${px(L(96, 88))}px;font-weight:900">Режим жестов</div>`,
      { left: W / 2, top: H * L(0.17, 0.14), xPercent: -50, yPercent: -50 });
    tl.fromTo(ttl, { opacity: 0, scale: 1.5, filter: `blur(${px(14)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, 25.1);
    flash(25.15, 0.4);
    const sb = add(`<div class="abs" style="font-size:${px(L(36, 36))}px;color:#cfe9ff;white-space:nowrap;text-align:center">Управляй компьютером рукой — через камеру</div>`,
      { left: W / 2, top: H * L(0.27, 0.2), xPercent: -50, yPercent: -50 });
    if (P) sb.innerHTML = "Управляй компьютером рукой —<br>через камеру";
    reveal(split(sb, "words"), 26.0, { each: 0.06, y: 12 });
    HND.s = L(0.28, 0.17);
    const a0 = g.tip(tilePos(4).x, tilePos(4).y + px(200));
    tl.set(HND, { x: a0.x, y: a0.y, rot: 0.1 }, 25.0);
    tl.set(HND.ext, { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }, 25.0);
    tl.fromTo(HND, { a: 0 }, { a: 1, duration: 0.35, immediateRender: false }, 25.2);
    g.pose("point", 26.5);
    const tp = tilePos(1), a1 = g.tip(tp.x, tp.y);
    tl.to(HND, { x: a1.x, y: a1.y, rot: 0, duration: 0.75, ease: "power3.inOut" }, 26.55);
    g.press(27.35);
    tl.to(tiles[1], { scale: 0.86, duration: 0.12, yoyo: true, repeat: 1 }, 27.35);
    const w1 = g.win("home.png", "U.L.T.R.O.N.", false);
    tl.fromTo(w1, { opacity: 0, scale: 0.15, x: tp.x - W / 2, y: tp.y - H * L(0.5, 0.45) }, { opacity: 1, scale: 1, x: 0, y: px(L(60, 40)), duration: 0.55, ease: "expo.out" }, 27.45);
    tl.to(tiles, { opacity: 0.1, duration: 0.3 }, 27.5);
    tl.to([ttl, sb], { opacity: 0.0, duration: 0.3 }, 27.5);
    g.pose("open", 28.2, 0.25);
    const a2 = g.tip(W * L(0.78, 0.82), H * 0.6), a3 = g.tip(W * L(0.2, 0.18), H * 0.58);
    tl.to(HND, { x: a2.x, y: a2.y, rot: 0.15, duration: 0.3, ease: "power2.out" }, 28.2);
    tl.to(HND, { x: a3.x, y: a3.y, rot: -0.25, duration: 0.45, ease: "power3.in" }, 28.5);
    const w2 = g.win("room_done.png", "Agent Room", false);
    tl.to(w1, { x: -W * 0.85, rotationY: 25, opacity: 0, duration: 0.5, ease: "power3.in" }, 28.55);
    tl.fromTo(w2, { x: W * 0.85, rotationY: -25, opacity: 0 }, { x: 0, y: px(L(60, 40)), rotationY: 0, opacity: 1, duration: 0.55, ease: "expo.out" }, 28.75);
    g.chip("<em>☝</em> клик · <em>✌</em> прокрутка · <em>🖐</em> окна · <em>✊</em> выход", 27.6, 29.6);
    tl.to([w2, ...tiles, ...cf], { opacity: 0, scale: 0.9, duration: 0.3, ease: "power2.in" }, 29.6);
    tl.to(HND, { a: 0, duration: 0.25 }, 29.6);
  }

  // всё дальше — на отдельной шкале, сдвинутой на SH секунд
  const SH = 5.0, MAIN = tl;
  tl = gsap.timeline(); F.setTl(tl);

  // ============ F. Мозг: Claude или бесплатный Groq (24.9 – 28.2) +SH
  const capF = add(`<div class="abs cap">Мозг — на выбор</div>`, { left: W * L(0.07, 0.08), top: H * L(0.12, 0.14) });
  reveal(split(capF), 25.0, { each: 0.02, y: 10, blur: 6 });
  const kw = L(700, 860), kh = L(420, 330);
  const kcard = (name, sub, color, badge) => `<div class="abs card" style="width:${px(kw)}px;height:${px(kh)}px;padding:${px(40)}px;border-color:${color};box-shadow:0 0 ${px(50)}px ${color}44, 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)">
     <div style="font-size:${px(22)}px;letter-spacing:.3em;color:${color};font-weight:700">${badge}</div>
     <div class="orb" style="font-size:${px(78)}px;font-weight:900;margin-top:${px(18)}px;letter-spacing:.06em">${name}</div>
     <div style="font-size:${px(28)}px;color:#b9d3ea;margin-top:${px(16)}px">${sub}</div></div>`;
  const kc = add(kcard("CLAUDE", "Haiku · Sonnet · Opus — самый умный", "#ffc24a", "ПО КЛЮЧУ ANTHROPIC"),
    { left: W * L(0.26, 0.5), top: H * L(0.55, 0.37), xPercent: -50, yPercent: -50 });
  const kg = add(kcard("GROQ", "мозг + точное распознавание речи", "#38f0b0", "БЕСПЛАТНО"),
    { left: W * L(0.74, 0.5), top: H * L(0.55, 0.67), xPercent: -50, yPercent: -50 });
  const orw = add(`<div class="abs title" style="font-size:${px(44)}px;color:#7fb4d8;font-weight:300;letter-spacing:.2em">или</div>`,
    { left: W / 2, top: H * L(0.55, 0.52), xPercent: -50, yPercent: -50 });
  tl.fromTo(kc, { opacity: 0, x: L(-px(260), 0), y: L(0, -px(200)), rotationY: L(35, 0) }, { opacity: 1, x: 0, y: 0, rotationY: 0, duration: 0.7, ease: "expo.out" }, VO.v8[0] + 0.15);
  tl.fromTo(orw, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, VO.v8[0] + 1.0);
  tl.fromTo(kg, { opacity: 0, x: L(px(260), 0), y: L(0, px(200)), rotationY: L(-35, 0) }, { opacity: 1, x: 0, y: 0, rotationY: 0, duration: 0.7, ease: "expo.out" }, VO.v8[0] + 1.25);
  tl.to(kg, { scale: 1.06, boxShadow: `0 0 ${px(90)}px rgba(56,240,176,.55), 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)`, duration: 0.4, ease: "power2.out" }, VO.v8[0] + 2.0);
  tl.to(kc, { opacity: 0.55, scale: 0.96, duration: 0.4 }, VO.v8[0] + 2.0);
  tl.to([capF, kc, orw, kg], { opacity: 0, y: "-=" + px(60), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in", stagger: 0.03 }, 27.9);

  // ============ G. Бесплатно. Открытый код. Одной фразой. (28.2 – 32.6)
  const words = ["Бесплатно.", "Открытый код.", "Одной фразой."];
  const wy = L([0.22, 0.34, 0.46], [0.2, 0.28, 0.36]);
  const wt = [VO.v9[0] + 0.05, VO.v9[0] + 0.95, VO.v9[0] + 2.0];
  words.forEach((w, i) => {
    const e = add(`<div class="abs title ${i === 2 ? "cy glow" : ""}" style="font-size:${px(L(92, 88))}px;font-weight:900">${w}</div>`,
      { left: W / 2, top: H * wy[i], xPercent: -50, yPercent: -50 });
    tl.fromTo(e, { opacity: 0, scale: 1.6, filter: `blur(${px(14)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35, ease: "expo.out" }, wt[i]);
    flash(wt[i] + 0.02, 0.25);
    tl.to(e, { opacity: 0, y: -px(50), duration: 0.3, ease: "power2.in" }, 32.35 + i * 0.03);
  });
  const term = add(`<div class="abs term" style="width:${px(L(1180, 980))}px">
      <div class="bar"><b style="background:#ff5f57"></b><b style="background:#febc2e"></b><b style="background:#28c840"></b>&nbsp;&nbsp;Claude Code</div>
      <div class="body"><span style="color:#38f0b0">&gt;</span> <span id="t1"></span></div></div>`,
    { left: W / 2, top: H * L(0.74, 0.6), xPercent: -50, yPercent: -50 });
  tl.fromTo(term, { opacity: 0, y: px(70), rotationX: -25 }, { opacity: 1, y: 0, rotationX: 0, duration: 0.55, ease: "expo.out" }, VO.v9[0] + 2.3);
  type(term.querySelector("#t1"), "Установи мне U.L.T.R.O.N.: github.com/rasulovismatilla8-star/ultron", VO.v9[0] + 2.55, 1.35, true);
  tl.to(term, { opacity: 0, y: px(40), duration: 0.3, ease: "power2.in" }, 32.4);

  // ============ H. Финал (32.6 – 38.5)
  tl.set(G, { x: 0.5, y: L(0.3, 0.3), r: L(0.17, 0.2), rings: 1, cities: 1 }, 32.55);
  tl.fromTo(G, { a: 0 }, { a: 1, duration: 0.8, ease: "power2.out" }, 32.6);
  tl.fromTo(G, { r: L(0.24, 0.27) }, { r: L(0.17, 0.2), duration: 1.2, ease: "expo.out" }, 32.6);
  const fl = add(`<div class="abs orb title glow" style="font-size:${px(L(104, 92))}px;font-weight:900;letter-spacing:.2em">U.L.T.R.O.N.</div>`,
    { left: W / 2, top: H * L(0.62, 0.56), xPercent: -50, yPercent: -50 });
  tl.fromTo(split(fl), { opacity: 0, scale: 2.2, filter: `blur(${px(14)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "expo.out", stagger: 0.04 }, 32.9);
  const tag = add(`<div class="abs" style="font-size:${px(L(36, 40))}px;color:#cfe9ff;white-space:nowrap;text-align:center;line-height:1.3">Будущее уже здесь. Просто скажи: <b class="cy">«Альтрон»</b>.</div>`,
    { left: W / 2, top: H * L(0.72, 0.64), xPercent: -50, yPercent: -50 });
  if (P) tag.innerHTML = "Будущее уже здесь.<br>Просто скажи: <b class='cy'>«Альтрон»</b>.";
  reveal(split(tag, "words"), 33.6, { each: 0.07, y: 12 });
  tl.to([fl, tag], { opacity: 0, y: -px(40), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in" }, 35.75);
  tl.to(G, { a: 0, duration: 0.45 }, 35.7);
  tl.set({}, {}, 36.2);
  MAIN.add(tl, SH);
  tl = MAIN; F.setTl(MAIN);

  // ============ I. Призыв: «Скажи любой нейросети…» (41.2 – 49.6)
  F.guideBeat(41.2);
  F.cta(46.6, { resAt: 5.4 });
  tl.to("#frame", { opacity: 0, duration: 0.6, ease: "power1.in" }, END - 0.6);
  tl.set({}, {}, END);
  return END;
};
