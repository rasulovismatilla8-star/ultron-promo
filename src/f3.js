// Ролик 3 «Один ключ» (~17.6 с): ключ → Claude или бесплатный Groq → установка одной фразой в Claude Code.
FILM.films["3"] = function (F) {
  const { tl, W, H, u, P, G, V, S, add, split, reveal, type, flash, shake } = F;
  const L = (a, b) => (P ? b : a);
  const px = (n) => n * u;
  const VO = { v1: [0.5, 1.937], v2: [3.0, 1.557], v3: [5.0, 3.989], v4: [9.8, 3.866] };
  F.vo = Object.values(VO);
  const END = 28.3;

  // ============ A. «Чтобы думать, мне нужен один ключ.» — ключ входит в ядро
  gsap.set(S, { a: 0.6 });
  G.x = 0.5; G.y = L(0.55, 0.45); G.r = L(0.2, 0.18);
  tl.fromTo(G, { a: 0, r: G.r * 0.7 }, { a: 1, r: G.r, duration: 1.2, ease: "expo.out" }, 0.1);
  gsap.set(V, { x: G.x, y: G.y, r: G.r * 1.2, amp: 1 });
  tl.fromTo(V, { a: 0 }, { a: 0.9, duration: 0.5 }, 0.4);
  const keySvg = `<svg viewBox="0 0 120 50" width="${px(220)}" height="${px(92)}"><g fill="none" stroke="#ffe7a8" stroke-width="5" stroke-linecap="round">
      <circle cx="24" cy="25" r="16"/><path d="M40 25h70M92 25v14M104 25v10"/></g></svg>`;
  const key = add(`<div class="abs" style="filter:drop-shadow(0 0 ${px(12)}px #ffc24a) drop-shadow(0 0 ${px(30)}px rgba(255,194,74,.6))">${keySvg}</div>`,
    { left: W * 0.5, top: H * G.y, xPercent: -50, yPercent: -50, opacity: 0 });
  tl.fromTo(key, { opacity: 0, x: -W * 0.45, rotation: -30, scale: 1.3 }, { opacity: 1, x: -px(10), rotation: 0, scale: 1, duration: 1.0, ease: "expo.out" }, 0.55);
  tl.to(key, { x: px(40), scale: 0.6, opacity: 0, duration: 0.35, ease: "power3.in" }, 1.75);
  tl.to(G, { glow: 1, duration: 0.25, yoyo: true, repeat: 1 }, 2.05);
  flash(2.08, 0.5); shake(2.08, 6);
  const t1 = add(`<div class="abs title glow" style="font-size:${px(L(80, 72))}px;font-weight:900">Один ключ</div>`,
    { left: W / 2, top: H * L(0.13, 0.12), xPercent: -50, yPercent: -50 });
  tl.fromTo(split(t1), { opacity: 0, y: px(30), filter: `blur(${px(10)}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out", stagger: 0.03 }, 1.4);
  tl.to(t1, { opacity: 0, y: -px(30), duration: 0.3, ease: "power2.in" }, 2.75);
  // ядро уходит на задний план, освобождая место карточкам
  tl.to(G, { y: 0.5, r: L(0.34, 0.3), a: 0.3, rings: 0, duration: 0.6, ease: "power3.inOut" }, 2.75);
  tl.to(V, { a: 0, duration: 0.3 }, 2.75);

  // ============ B/C. Claude — самый умный · Groq — бесплатно и слышит точнее
  const kw = L(720, 880), kh = L(440, 380);
  const kcard = (name, badge, lines, color) => `<div class="abs card" style="width:${px(kw)}px;height:${px(kh)}px;padding:${px(42)}px;border-color:${color};box-shadow:0 0 ${px(50)}px ${color}44, 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)">
     <div style="font-size:${px(22)}px;letter-spacing:.3em;color:${color};font-weight:700">${badge}</div>
     <div class="orb" style="font-size:${px(84)}px;font-weight:900;margin-top:${px(16)}px;letter-spacing:.06em">${name}</div>
     ${lines.map((l) => `<div class="ln" style="font-size:${px(28)}px;color:#cfe3f5;margin-top:${px(16)}px"><span style="color:${color}">●</span>&nbsp; ${l}</div>`).join("")}</div>`;
  const kc = add(kcard("CLAUDE", "ПО КЛЮЧУ ANTHROPIC", ["самый умный мозг", "Haiku · Sonnet · Opus", "console.anthropic.com"], "#ffc24a"),
    { left: W * L(0.26, 0.5), top: H * L(0.5, 0.27), xPercent: -50, yPercent: -50, opacity: 0 });
  const kg = add(kcard("GROQ", "БЕСПЛАТНО", ["мозг без оплаты", "Whisper — слышит точнее", "console.groq.com/keys"], "#38f0b0"),
    { left: W * L(0.74, 0.5), top: H * L(0.5, 0.67), xPercent: -50, yPercent: -50, opacity: 0 });
  const orw = add(`<div class="abs title" style="font-size:${px(44)}px;color:#7fb4d8;font-weight:300;letter-spacing:.2em">или</div>`,
    { left: W / 2, top: H * L(0.5, 0.47), xPercent: -50, yPercent: -50, opacity: 0 });
  tl.fromTo(kc, { opacity: 0, x: L(-px(300), 0), y: L(0, -px(200)), rotationY: L(40, 0), scale: 0.9 }, { opacity: 1, x: 0, y: 0, rotationY: 0, scale: 1, duration: 0.7, ease: "expo.out" }, VO.v2[0] - 0.05);
  tl.fromTo(kc.querySelectorAll(".ln"), { opacity: 0, x: -px(20) }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.12 }, VO.v2[0] + 0.45);
  flash(VO.v2[0] + 0.05, 0.25);
  tl.to(kc, { opacity: 0.55, scale: 0.95, duration: 0.4 }, VO.v3[0] - 0.05);
  tl.fromTo(orw, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, VO.v3[0] - 0.1);
  tl.fromTo(kg, { opacity: 0, x: L(px(300), 0), y: L(0, px(200)), rotationY: L(-40, 0), scale: 0.9 }, { opacity: 1, x: 0, y: 0, rotationY: 0, scale: 1, duration: 0.7, ease: "expo.out" }, VO.v3[0] + 0.15);
  tl.fromTo(kg.querySelectorAll(".ln"), { opacity: 0, x: -px(20) }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.35 }, VO.v3[0] + 0.8);
  tl.to(kg, { scale: 1.05, boxShadow: `0 0 ${px(90)}px rgba(56,240,176,.55), 0 ${px(30)}px ${px(80)}px rgba(0,0,0,.6)`, duration: 0.4, ease: "power2.out" }, VO.v3[0] + 1.0);
  flash(VO.v3[0] + 1.0, 0.2);
  // «слышу точнее» — эквалайзер под карточкой Groq
  const wave = add(`<div class="abs" style="display:flex;gap:${px(7)}px;align-items:center;height:${px(60)}px"></div>`,
    { left: W * L(0.74, 0.5), top: H * L(0.5, 0.67) + px(kh / 2 + 60), xPercent: -50, yPercent: -50, opacity: 0 });
  const bars = [];
  for (let i = 0; i < 32; i++) bars.push(add(`<div style="width:${px(6)}px;height:${px(56)}px;border-radius:${px(3)}px;background:#38f0b0;box-shadow:0 0 ${px(8)}px #38f0b0"></div>`, null, wave));
  const wv = { t: 0 };
  tl.to(wave, { opacity: 1, duration: 0.3 }, VO.v3[0] + 2.0);
  tl.to(wv, { t: 1, duration: 2.3, ease: "none", onUpdate: () => bars.forEach((b, i) => gsap.set(b, { scaleY: 0.15 + 0.85 * Math.abs(Math.sin(i * 0.55 + wv.t * 14) * Math.sin(i * 0.21 + wv.t * 5)) })) }, VO.v3[0] + 2.0);
  tl.to([kc, orw, kg, wave], { opacity: 0, y: "-=" + px(60), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in", stagger: 0.03 }, 9.3);
  tl.to(G, { a: 0, duration: 0.4 }, 9.3);

  // ============ D. Установка одной фразой — Claude Code делает всё сам
  const capD = add(`<div class="abs cap">Установка — одной фразой</div>`, { left: W * L(0.115, 0.08), top: H * L(0.1, 0.12) });
  reveal(split(capD), 9.7, { each: 0.02, y: 10, blur: 6 });
  const term = add(`<div class="abs term" style="width:${px(L(1480, 980))}px">
      <div class="bar"><b style="background:#ff5f57"></b><b style="background:#febc2e"></b><b style="background:#28c840"></b>&nbsp;&nbsp;Claude Code</div>
      <div class="body" style="min-height:${px(L(400, 720))}px"><span style="color:#38f0b0">&gt;</span> <span id="t1"></span><div id="steps" style="margin-top:${px(22)}px"></div></div></div>`,
    { left: W / 2, top: H * L(0.56, 0.52), xPercent: -50, yPercent: -50 });
  tl.fromTo(term, { opacity: 0, y: px(80), rotationX: -25 }, { opacity: 1, y: 0, rotationX: 0, duration: 0.55, ease: "expo.out" }, 9.6);
  type(term.querySelector("#t1"), "Установи мне U.L.T.R.O.N.: https://github.com/rasulovismatilla8-star/ultron", 9.9, 1.3, true);
  const steps = ["Скачиваю репозиторий", "Ставлю Python 3.12 и зависимости", "Загружаю модели голоса", "Создаю ярлык на рабочем столе", "U.L.T.R.O.N. запущен — скажи «Альтрон»"];
  steps.forEach((s, i) => {
    const last = i === steps.length - 1;
    const e = add(`<div style="font-size:${px(27)}px;margin-top:${px(12)}px;color:${last ? "#38f0b0" : "#b8cbe0"};${last ? "font-weight:700" : ""}"><span style="color:#38f0b0">✓</span> ${s}</div>`, null, term.querySelector("#steps"));
    tl.fromTo(e, { opacity: 0, x: -px(20) }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }, 11.35 + i * 0.42);
  });
  flash(13.05, 0.3);
  tl.to(term, { scale: 1.03, duration: 1.0, ease: "sine.inOut" }, 13.15);
  tl.to([term, capD], { opacity: 0, y: "-=" + px(50), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in" }, 14.2);

  // ============ E. Призыв: «Скажи любой нейросети…»
  F.guideBeat(14.45);
  F.cta(19.85, { resAt: 5.4 });
  tl.to("#frame", { opacity: 0, duration: 0.5, ease: "power1.in" }, END - 0.5);
  tl.set({}, {}, END);
  return END;
};
