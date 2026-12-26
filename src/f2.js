// Ролик 2 «Agent Room» (~19 с): одна идея → пять агентов → настоящая комната агентов → бесплатно с OpenRouter.
FILM.films["2"] = function (F) {
  const { tl, W, H, u, P, G, S, add, split, reveal, type, flash, shake } = F;
  const L = (a, b) => (P ? b : a);
  const px = (n) => n * u;
  const VO = { v1: [0.5, 1.08], v2: [2.0, 0.971], v3: [3.4, 6.462], v4: [10.6, 2.366], v5: [13.6, 1.98] };
  F.vo = Object.values(VO);
  const END = 30.2;
  const ROLES = [
    ["Креатор", "придумывает", "💡", "#ffc24a"],
    ["Ресерчер", "ищет", "🔎", "#2fc8ff"],
    ["Программист", "пишет код", "⌨️", "#ff8a3d"],
    ["Тестер", "проверяет", "🧪", "#38f0b0"],
    ["Аналитик", "подводит итог", "📊", "#b07cff"],
  ];
  // когда в реплике звучит каждая роль (по озвучке f2_03)
  const RT = [3.45, 4.75, 6.0, 7.45, 8.6];

  gsap.set(S, { a: 0 });
  tl.to(S, { a: 1, duration: 2, ease: "sine.out" }, 0);

  // ============ A. «Одна идея.» — одна искра в центре
  const spark = add(`<div class="abs" style="width:${px(26)}px;height:${px(26)}px;border-radius:50%;background:#fff6d8;box-shadow:0 0 ${px(30)}px #ffc24a,0 0 ${px(90)}px #ffc24a,0 0 ${px(160)}px rgba(255,194,74,.5)"></div>`,
    { left: W / 2, top: H * 0.56, xPercent: -50, yPercent: -50, opacity: 0 });
  tl.fromTo(spark, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(3)" }, 0.35);
  tl.to(spark, { scale: 1.5, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.0);
  const t1 = add(`<div class="abs title glow" style="font-size:${px(L(110, 96))}px;font-weight:900">Одна идея.</div>`,
    { left: W / 2, top: H * L(0.3, 0.32), xPercent: -50, yPercent: -50 });
  tl.fromTo(split(t1), { opacity: 0, y: px(40), filter: `blur(${px(12)}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out", stagger: 0.03 }, VO.v1[0]);
  tl.to(t1, { opacity: 0, y: -px(40), filter: `blur(${px(10)}px)`, duration: 0.3, ease: "power2.in" }, 1.85);

  // ============ B. «Пять агентов.» — искра делится на пять, они встают в ряд и становятся карточками
  const cw = L(300, 820), ch = L(360, 230), gap = L(34, 26);
  const pos = ROLES.map((_, i) => P
    ? { x: W / 2, y: H * 0.22 + i * px(ch + gap) }
    : { x: W / 2 + (i - 2) * px(cw + gap), y: H * 0.56 });
  const orbs = ROLES.map(([, , , c]) => add(`<div class="abs" style="width:${px(22)}px;height:${px(22)}px;border-radius:50%;background:#fff;box-shadow:0 0 ${px(24)}px ${c},0 0 ${px(70)}px ${c}"></div>`,
    { left: W / 2, top: H * 0.56, xPercent: -50, yPercent: -50, opacity: 0 }));
  tl.to(spark, { opacity: 0, scale: 2.5, duration: 0.3 }, VO.v2[0]);
  flash(VO.v2[0], 0.45);
  orbs.forEach((o, i) => {
    tl.fromTo(o, { opacity: 1, x: 0, y: 0 }, { x: pos[i].x - W / 2, y: pos[i].y - H * 0.56, duration: 0.7, ease: "expo.out", immediateRender: false }, VO.v2[0] + 0.02 * i);
    tl.to(o, { opacity: 0, scale: 3, duration: 0.3 }, 2.95 + 0.04 * i);
  });
  const t2 = add(`<div class="abs title glow" style="font-size:${px(L(96, 90))}px;font-weight:900">Пять агентов.</div>`,
    { left: W / 2, top: H * L(0.2, 0.08), xPercent: -50, yPercent: -50 });
  tl.fromTo(split(t2), { opacity: 0, scale: 1.4, filter: `blur(${px(12)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out", stagger: 0.025 }, VO.v2[0] + 0.05);
  tl.to(t2, { opacity: 0, y: -px(40), duration: 0.3, ease: "power2.in" }, 3.25);

  const cap = add(`<div class="abs cap">Agent Room · команда ИИ-агентов</div>`, { left: W * L(0.07, 0.08), top: H * L(0.16, 0.08) });
  reveal(split(cap), 3.2, { each: 0.018, y: 10, blur: 6 });
  // линия «конвейера» за карточками
  const pipe = add(`<div class="abs" style="height:${px(3)}px;width:${px(4 * (cw + gap))}px;background:linear-gradient(90deg,#ffc24a,#2fc8ff,#ff8a3d,#38f0b0,#b07cff);box-shadow:0 0 ${px(14)}px rgba(47,200,255,.6)"></div>`,
    { left: W / 2 - px(2 * (cw + gap)), top: H * 0.56, opacity: 0, scaleX: 0, transformOrigin: "0 50%" });
  if (P) gsap.set(pipe, { display: "none" });
  tl.to(pipe, { opacity: 0.55, scaleX: 1, duration: 5.6, ease: "none" }, RT[0]);
  const cards = ROLES.map(([name, verb, ico, c], i) => {
    const e = add(`<div class="abs card" style="width:${px(cw)}px;height:${px(ch)}px;display:flex;${P ? "flex-direction:row;gap:" + px(34) + "px;padding:0 " + px(40) + "px" : "flex-direction:column;justify-content:center"};align-items:center;border-color:${c}66">
        <div style="width:${px(L(120, 130))}px;height:${px(L(120, 130))}px;border-radius:50%;border:2px solid ${c};display:grid;place-items:center;font-size:${px(L(54, 58))}px;box-shadow:0 0 ${px(30)}px ${c}55, inset 0 0 ${px(24)}px ${c}33;flex:none">${ico}</div>
        <div style="${P ? "" : "text-align:center"}">
          <div style="font-size:${px(L(38, 50))}px;font-weight:800;margin-top:${px(L(26, 0))}px">${name}</div>
          <div style="font-size:${px(L(26, 34))}px;color:${c};margin-top:${px(6)}px;font-weight:600">${verb}</div>
        </div></div>`,
      { left: pos[i].x, top: pos[i].y, xPercent: -50, yPercent: -50, opacity: 0 });
    tl.fromTo(e, { opacity: 0, y: px(70), rotationX: -50, scale: 0.85 }, { opacity: 0.38, y: 0, rotationX: 0, scale: 0.94, duration: 0.55, ease: "expo.out" }, 2.95 + i * 0.06);
    // карточка «загорается», когда звучит её роль
    tl.to(e, { opacity: 1, scale: 1.05, borderColor: c, boxShadow: `0 0 ${px(60)}px ${c}66, 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)`, duration: 0.3, ease: "back.out(2)" }, RT[i]);
    tl.to(e, { scale: 1, boxShadow: `0 0 ${px(26)}px ${c}33, 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)`, duration: 0.5, ease: "power2.out" }, RT[i] + 0.9);
    flash(RT[i], 0.12);
    return e;
  });
  // всё сделано — галочки
  cards.forEach((e, i) => {
    const ok = add(`<div class="abs" style="width:${px(44)}px;height:${px(44)}px;border-radius:50%;background:#38f0b0;color:#02140d;font-weight:900;display:grid;place-items:center;font-size:${px(26)}px;box-shadow:0 0 ${px(20)}px #38f0b0">✓</div>`,
      { left: pos[i].x + px(cw / 2 - 30), top: pos[i].y - px(ch / 2 - 30), xPercent: -50, yPercent: -50, opacity: 0 });
    tl.fromTo(ok, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, 9.5 + i * 0.07);
    tl.to(ok, { opacity: 0, duration: 0.2 }, 10.15);
  });
  tl.to([...cards, pipe, cap], { opacity: 0, y: "-=" + px(40), filter: `blur(${px(8)}px)`, duration: 0.35, ease: "power2.in", stagger: 0.025 }, 10.15);

  // ============ C. Настоящая комната: агент уточняет → игра готова
  const sw = L(W * 0.8, W * 1.9), sh = sw * 9 / 16;
  const mk = (img) => add(`<div class="abs shot" style="width:${sw}px;height:${sh}px"><img src="../assets/ui/${img}"></div>`,
    { left: W / 2, top: H * L(0.56, 0.45), xPercent: -50, yPercent: -50, opacity: 0 });
  const room = mk("room_ask.png"), room2 = mk("room_done.png");
  // сдвиг, приближающий точку (fx, fy) скриншота 1920×1080 к центру кадра при масштабе s
  const aim = (fx, fy, s, k = 0.75) => ({ scale: s, x: -(fx / 1920 - 0.5) * sw * s * k, y: -(fy / 1080 - 0.5) * sh * s * k });
  const capC = add(`<div class="abs cap">Вы говорите — команда делает</div>`, { left: W * L(0.07, 0.08), top: H * L(0.045, 0.1) });
  tl.fromTo(room, { opacity: 0, scale: 1.2, filter: `blur(${px(10)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" }, 10.45);
  reveal(split(capC), 10.6, { each: 0.018, y: 10, blur: 6 });
  tl.to(capC, { opacity: 0, duration: 0.3 }, 11.15);
  tl.to(room, { ...aim(890, 800, 1.45), duration: 1.4, ease: "power2.inOut" }, 11.0);
  tl.set(room2, aim(885, 860, 1.45), 12.3);
  tl.to(room2, { opacity: 1, duration: 0.35, ease: "none" }, 12.35);
  tl.to(room, { opacity: 0, duration: 0.35 }, 12.5);
  flash(12.4, 0.3);
  tl.to(room2, { ...aim(885, 860, 1.55), duration: 1.0, ease: "sine.inOut" }, 12.7);
  tl.to(room2, { opacity: 0, filter: `blur(${px(8)}px)`, duration: 0.35, ease: "power2.in" }, 13.4);

  // ============ D. «Бесплатно, с ключом OpenRouter»
  const free = add(`<div class="abs title" style="font-size:${px(L(140, 110))}px;font-weight:900;color:#38f0b0;text-shadow:0 0 ${px(30)}px rgba(56,240,176,.7),0 0 ${px(80)}px rgba(56,240,176,.35)">Бесплатно</div>`,
    { left: W / 2, top: H * L(0.27, 0.25), xPercent: -50, yPercent: -50 });
  tl.fromTo(free, { opacity: 0, scale: 1.6, letterSpacing: "0.3em", filter: `blur(${px(16)}px)` }, { opacity: 1, scale: 1, letterSpacing: "0.06em", filter: "blur(0px)", duration: 0.5, ease: "expo.out" }, VO.v5[0] + 0.05);
  flash(VO.v5[0] + 0.1, 0.4); shake(VO.v5[0] + 0.1, 6);
  const key = add(`<div class="abs card" style="width:${px(L(1000, 900))}px;padding:${px(34)}px ${px(40)}px">
      <div style="font-size:${px(22)}px;letter-spacing:.3em;color:#2fc8ff;font-weight:700">НАСТРОЙКИ · OPENROUTER И AGENT ROOM</div>
      <div style="margin-top:${px(20)}px;padding:${px(18)}px ${px(24)}px;border-radius:${px(12)}px;background:rgba(0,0,0,.35);border:1px solid rgba(56,240,176,.5);font-size:${px(32)}px" class="mono"><span id="k2"></span></div>
      <div style="display:flex;gap:${px(14)}px;flex-wrap:wrap;margin-top:${px(22)}px" id="mods"></div></div>`,
    { left: W / 2, top: H * L(0.62, 0.6), xPercent: -50, yPercent: -50, opacity: 0 });
  ["Gemma 4 · free", "Nemotron 3 Ultra · free", "Muse Ember · free"].forEach((m, i) => {
    const c = add(`<div class="chip" style="font-size:${px(24)}px"><i style="background:#38f0b0;box-shadow:0 0 10px #38f0b0"></i>${m}</div>`, null, key.querySelector("#mods"));
    tl.fromTo(c, { opacity: 0, y: px(20) }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, 14.9 + i * 0.15);
  });
  tl.fromTo(key, { opacity: 0, y: px(60), rotationX: -30 }, { opacity: 1, y: 0, rotationX: 0, duration: 0.55, ease: "expo.out" }, 13.95);
  type(key.querySelector("#k2"), "sk-or-••••••••••••••••   ✓ зашифрован", 14.2, 0.7, true);
  tl.to([free, key], { opacity: 0, y: "-=" + px(50), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in", stagger: 0.04 }, 16.1);

  // ============ E. Призыв: «Скажи любой нейросети…»
  F.guideBeat(16.3);
  F.cta(21.7, { resAt: 5.4 });
  tl.to("#frame", { opacity: 0, duration: 0.5, ease: "power1.in" }, END - 0.5);
  tl.set({}, {}, END);
  return END;
};
