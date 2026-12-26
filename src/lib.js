// Общая «сцена» промо-роликов: детерминированная временная шкала (всё — функция времени t),
// холст с голографической Землёй, звёздами и звуковой волной, помощники для текста и карточек.
(function () {
  const FILM = (window.FILM = { films: {} });
  let W, H, u, P, ctx, ctx2, tl;
  const stage = () => document.getElementById("stage");

  // ---------- детерминированный «случай»
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  FILM.rng = rng;

  // ---------- состояние того, что рисуется на холсте (его меняют твины GSAP)
  const G = (FILM.G = { a: 0, x: 0.5, y: 0.5, r: 0.3, rings: 0, cities: 0, spin: 0.22, glow: 0 });  // Земля
  const V = (FILM.V = { a: 0, amp: 0, x: 0.5, y: 0.5, r: 0.2 });                                   // волна голоса
  const S = (FILM.S = { a: 1, warp: 0 });                                                             // звёзды
  FILM.vo = [];      // [начало, длительность] реплик — волна «говорит» только когда звучит голос

  // ---------- Земля из точек (контуры материков — как в интерфейсе Альтрона)
  let DOTS = null;
  function inPoly(x, y, p) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function dots() {
    if (DOTS) return DOTS;
    const pts = [], D = Math.PI / 180, r = rng(7);
    for (let lat = -56; lat <= 82; lat += 1.9) {
      const step = 1.9 / Math.max(0.3, Math.cos(lat * D));
      for (let lon = -180; lon < 180; lon += step)
        if (window.LAND.some((p) => inPoly(lon, lat, p))) pts.push([lat * D, lon * D, r() < 0.12]);
    }
    return (DOTS = pts);
  }
  const CITIES = [{ n: "Москва", lat: 55.75, lon: 37.62, c: "56,240,176" }, { n: "Нью-Йорк", lat: 40.71, lon: -74, c: "255,77,141" },
    { n: "Токио", lat: 35.68, lon: 139.69, c: "255,194,74" }];

  let STARS = null;
  function stars() {
    if (STARS) return STARS;
    const r = rng(42);
    STARS = Array.from({ length: 340 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, p: r() * 6.28 }));
    return STARS;
  }

  function drawFx(t) {
    ctx.clearRect(0, 0, W, H);
    // звёзды: медленный дрейф, «варп» тянет их к центру кадра
    if (S.a > 0) {
      for (const s of stars()) {
        const dx = s.x - 0.5, dy = s.y - 0.5, k = 1 + S.warp * s.z * 0.9;
        const x = (0.5 + dx * k + ((t * 0.004 * s.z) % 1)) * W, y = (0.5 + dy * k) * H;
        const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + s.p);
        ctx.globalAlpha = S.a * s.z * tw * 0.8;
        ctx.fillStyle = "#bfe9ff";
        if (S.warp > 0.05) {
          ctx.strokeStyle = "#bfe9ff"; ctx.lineWidth = s.z * 1.6 * u;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * S.warp * 90 * u * s.z, y - dy * S.warp * 90 * u * s.z); ctx.stroke();
        } else ctx.fillRect(x, y, s.z * 2.2 * u, s.z * 2.2 * u);
      }
      ctx.globalAlpha = 1;
    }
    if (G.a > 0.001) drawGlobe(t);
    if (V.a > 0.001) drawWave(t);
    ctx2.clearRect(0, 0, W, H);
    if (HND.a > 0.001) drawHand(t);
  }

  // ---------- рука (скелет из 21 точки, как у трекера MediaPipe в режиме жестов)
  // позы в локальных координатах: запястье (0,0), пальцы вверх (−y), ширина ладони ≈ 0.7
  const FINGERS = [[-0.2, -0.62], [0, -0.66], [0.18, -0.62], [0.33, -0.53]];   // основания: указательный…мизинец
  const LEN = [[0.26, 0.17, 0.15], [0.29, 0.19, 0.16], [0.26, 0.16, 0.13], [0.19, 0.13, 0.12]];
  function finger(i, ext) {   // ext: 1 — прямой, 0 — согнут к камере (на экране — короче и назад к ладони)
    const [bx, by] = FINGERS[i], th = bx * 0.32, bend = [1.3, 1.5, 1.2];
    const pts = [[bx, by]];
    let pitch = 0;
    for (let k = 0; k < 3; k++) {
      pitch += (1 - ext) * bend[k];
      const l = LEN[i][k], [px, py] = pts[k];
      pts.push([px + Math.sin(th) * l * Math.cos(pitch), py - Math.cos(pitch) * l]);
    }
    return pts;
  }
  function thumb(ext) {
    const a = [[-0.25, -0.15], [-0.42, -0.32], [-0.55, -0.48], [-0.65, -0.62]];
    const b = [[-0.22, -0.16], [-0.3, -0.34], [-0.22, -0.46], [-0.1, -0.5]];
    return a.map((p, i) => [b[i][0] + (p[0] - b[i][0]) * ext, b[i][1] + (p[1] - b[i][1]) * ext]);
  }
  const HND = (FILM.HND = { a: 0, x: 0.5, y: 0.6, s: 0.25, rot: 0, ext: [1, 1, 1, 1, 1], press: 0, trail: 0 });
  // ext: [большой, указательный, средний, безымянный, мизинец]
  FILM.POSES = { open: [1, 1, 1, 1, 1], point: [0, 1, 0, 0, 0], two: [0, 1, 1, 0, 0], fist: [0, 0, 0, 0, 0] };
  FILM.handPts = function () {
    const cx = HND.x * W, cy = HND.y * H, S = HND.s * H, c = Math.cos(HND.rot), sn = Math.sin(HND.rot);
    const tr = ([x, y]) => [cx + (x * c - y * sn) * S, cy + (x * sn + y * c) * S];
    const pts = [[0, 0], ...thumb(HND.ext[0])];
    for (let i = 0; i < 4; i++) pts.push(...finger(i, HND.ext[i + 1]));
    return pts.map(tr);
  };
  const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
  function drawHand(t) {
    const P = FILM.handPts(), ctx = ctx2;
    ctx.save(); ctx.globalAlpha = HND.a;
    // мягкая «голограмма» ладони
    const pal = [P[0], P[5], P[9], P[13], P[17]];
    ctx.beginPath(); pal.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = "rgba(47,200,255,.08)"; ctx.fill();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(120,225,255,.95)"; ctx.lineWidth = 3.2 * u; ctx.shadowColor = "#2fc8ff"; ctx.shadowBlur = 16 * u;
    ctx.beginPath(); for (const [a, b] of BONES) { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); } ctx.stroke();
    ctx.shadowBlur = 10 * u;
    P.forEach(([x, y], i) => {
      const tip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      ctx.fillStyle = i === 8 ? "#38f0b0" : tip ? "#ffffff" : "#9ee8ff";
      ctx.beginPath(); ctx.arc(x, y, (tip ? 5.5 : 4) * u, 0, 7); ctx.fill();
    });
    // нажатие: кольцо на кончике указательного
    if (HND.press > 0.01) {
      const [x, y] = P[8];
      ctx.strokeStyle = `rgba(56,240,176,${1 - HND.press})`; ctx.lineWidth = 3 * u;
      ctx.beginPath(); ctx.arc(x, y, (10 + HND.press * 60) * u, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawGlobe(t) {
    const cx = G.x * W, cy = G.y * H, R = G.r * Math.min(W, H), rot = -1.2 + t * G.spin, tilt = 0.32;
    ctx.save();
    ctx.globalAlpha = G.a;
    // свечение и «тело» сферы
    let g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.35);
    g.addColorStop(0, "rgba(30,120,220,.28)"); g.addColorStop(0.7, "rgba(20,90,200,.16)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, 7); ctx.fill();
    g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, "rgba(40,130,230,.55)"); g.addColorStop(1, "rgba(4,24,70,.75)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.lineWidth = 1.6 * u; ctx.strokeStyle = `rgba(110,210,255,${0.55 + G.glow * 0.4})`;
    ctx.shadowColor = "rgba(47,200,255,.9)"; ctx.shadowBlur = (14 + G.glow * 30) * u;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    // точки материков
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const proj = (la, lo) => {
      const x0 = Math.cos(la) * Math.sin(lo + rot), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo + rot);
      const y = y0 * ct - z0 * st, z = y0 * st + z0 * ct;
      return [cx + x0 * R, cy - y * R, z];
    };
    for (const [la, lo, hot] of dots()) {
      const [x, y, z] = proj(la, lo);
      if (z < -0.05) continue;
      const a = Math.min(1, 0.25 + z * 0.9);
      ctx.fillStyle = hot ? `rgba(170,240,255,${a})` : `rgba(80,190,255,${a * 0.85})`;
      const s = (hot ? 2.6 : 1.9) * u * (0.6 + z * 0.5);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    // параллели-сетка
    ctx.strokeStyle = "rgba(90,180,255,.13)"; ctx.lineWidth = 1 * u;
    for (let k = -2; k <= 2; k++) {
      const la = k * 0.5, yy = Math.sin(la) * ct, rr = Math.cos(la);
      ctx.beginPath(); ctx.ellipse(cx, cy - yy * R + Math.cos(la) * 0 , rr * R, rr * R * st, 0, 0, Math.PI); ctx.stroke();
    }
    // города
    if (G.cities > 0) {
      ctx.font = `600 ${15 * u}px "Exo 2"`;
      for (const c of CITIES) {
        const [x, y, z] = proj((c.lat * Math.PI) / 180, (c.lon * Math.PI) / 180);
        if (z < 0.1) continue;
        const p = 0.5 + 0.5 * Math.sin(t * 3 + c.lat);
        ctx.globalAlpha = G.a * G.cities * Math.min(1, z * 2);
        ctx.fillStyle = `rgb(${c.c})`; ctx.shadowColor = `rgb(${c.c})`; ctx.shadowBlur = 12 * u;
        ctx.beginPath(); ctx.arc(x, y, (3.5 + p * 2) * u, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(${c.c},${0.6 * (1 - p)})`; ctx.beginPath(); ctx.arc(x, y, (6 + p * 12) * u, 0, 7); ctx.stroke();
        ctx.fillStyle = "rgba(220,245,255,.9)"; ctx.fillText(c.n, x + 10 * u, y - 8 * u);
      }
      ctx.globalAlpha = G.a;
    }
    // орбиты и голо-платформа
    if (G.rings > 0) {
      ctx.globalAlpha = G.a * G.rings;
      ctx.lineWidth = 1.2 * u;
      for (let i = 0; i < 3; i++) {
        const ang = -0.35 + i * 0.32, sp = t * (0.35 + i * 0.12) + i * 2;
        ctx.strokeStyle = `rgba(90,200,255,${0.32 - i * 0.07})`;
        ctx.beginPath(); ctx.ellipse(cx, cy, R * (1.28 + i * 0.14), R * (0.42 + i * 0.05), ang, 0, 7); ctx.stroke();
        const px = cx + Math.cos(sp) * R * (1.28 + i * 0.14), py = cy + Math.sin(sp) * R * (0.42 + i * 0.05);
        const rx = cx + (px - cx) * Math.cos(ang) - (py - cy) * Math.sin(ang), ry = cy + (px - cx) * Math.sin(ang) + (py - cy) * Math.cos(ang);
        ctx.fillStyle = "#9ee8ff"; ctx.shadowColor = "#2fc8ff"; ctx.shadowBlur = 14 * u;
        ctx.beginPath(); ctx.arc(rx, ry, 3.2 * u, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      }
      // платформа под сферой
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = `rgba(47,200,255,${0.4 - i * 0.08})`;
        ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.18, R * (0.95 + i * 0.16), R * (0.16 + i * 0.03), 0, 0, 7); ctx.stroke();
      }
      const beam = ctx.createLinearGradient(0, cy + R * 0.2, 0, cy + R * 1.2);
      beam.addColorStop(0, "rgba(47,200,255,0)"); beam.addColorStop(1, "rgba(47,200,255,.16)");
      ctx.fillStyle = beam; ctx.beginPath();
      ctx.moveTo(cx - R * 0.55, cy + R * 0.85); ctx.lineTo(cx + R * 0.55, cy + R * 0.85); ctx.lineTo(cx + R * 0.95, cy + R * 1.18); ctx.lineTo(cx - R * 0.95, cy + R * 1.18);
      ctx.fill();
    }
    ctx.restore();
  }

  // волна голоса: кольцо вокруг ядра колеблется, пока звучит реплика
  function speaking(t) {
    let v = 0;
    for (const [s, d] of FILM.vo) if (t >= s && t <= s + d) v = Math.max(v, Math.min(1, (t - s) * 8, (s + d - t) * 8));
    return v;
  }
  function drawWave(t) {
    const cx = V.x * W, cy = V.y * H, R = V.r * Math.min(W, H), sp = speaking(t) * V.amp;
    ctx.save(); ctx.globalAlpha = V.a;
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        const n = Math.sin(a * 6 + t * 9 + ring) * 0.5 + Math.sin(a * 11 - t * 13 + ring * 2) * 0.35 + Math.sin(a * 3 + t * 5) * 0.4;
        const rr = R * (1 + ring * 0.07) + n * sp * R * 0.16 + Math.sin(t * 2 + ring) * R * 0.01;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = ring === 0 ? "rgba(140,230,255,.9)" : `rgba(47,200,255,${0.45 - ring * 0.12})`;
      ctx.lineWidth = (ring === 0 ? 2.4 : 1.4) * u; ctx.shadowColor = "#2fc8ff"; ctx.shadowBlur = 18 * u;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- помощники DOM
  FILM.add = function (html, css, parent) {
    const d = document.createElement("div");
    d.innerHTML = html.trim();
    const el = d.firstElementChild;
    (parent || stage()).appendChild(el);
    if (css) gsap.set(el, css);
    if (el.classList.contains("cap")) gsap.set(el, { opacity: 0 });   // подпись видна только после появления
    return el;
  };
  // разбивает текст на буквы (.ch) или слова (.wd), сохраняя вложенные <span class>
  FILM.split = function (el, mode) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = mode === "words" ? n.textContent.split(/(\s+)/) : [...n.textContent];
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (mode === "words" && /^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement("span"); s.className = mode === "words" ? "wd" : "ch"; s.textContent = p; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll(mode === "words" ? ".wd" : ".ch");
  };
  // плавное «проявление» букв: из размытия и снизу
  FILM.reveal = function (els, at, opts = {}) {
    const each = opts.each ?? 0.035;
    const host = els[0] && els[0].closest(".cap");
    if (host) tl.to(host, { opacity: 1, duration: 0.15 }, at);
    tl.fromTo(els, { opacity: 0, y: (opts.y ?? 22) * u, filter: `blur(${(opts.blur ?? 10) * u}px)` },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: opts.dur ?? 0.5, ease: "power3.out", stagger: each }, at);
  };
  // печатная машинка: показываем первые n символов
  FILM.type = function (el, text, at, dur, caret) {
    const o = { n: 0 };
    el.textContent = "";
    tl.to(o, { n: text.length, duration: dur, ease: "none", onUpdate: () => {
      el.innerHTML = "";
      el.append(document.createTextNode(text.slice(0, Math.round(o.n))));
      if (caret) { const c = document.createElement("span"); c.className = "caret"; el.append(c); }
    } }, at);
  };
  // подменить временную шкалу (вставка сцен со сдвигом во времени)
  FILM.setTl = function (t) { tl = FILM.tl = t; };
  // подпись-субтитр внизу кадра (для просмотра без звука)
  FILM.sub = function (text, at, dur) {
    const e = FILM.add(`<div class="abs subt">${text}</div>`, { left: W / 2, top: H * (P ? 0.885 : 0.9), xPercent: -50, yPercent: -50, opacity: 0 });
    tl.fromTo(e, { opacity: 0, y: 12 * u }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, at)
      .to(e, { opacity: 0, duration: 0.2 }, at + dur);
    return e;
  };
  // сцена «Управление»: экран со всеми командами, функциями и жестами (≈5.3 с от at)
  FILM.guideBeat = function (at) {
    const px = (n) => n * u, L = (a, b) => (P ? b : a);
    const sw = L(W * 0.72, W * 1.75), sh = sw * 9 / 16, k = sw / 1920;
    const shot = FILM.add(`<div class="abs shot" style="width:${sw}px;height:${sh}px"><img src="../assets/ui/guide.png"></div>`,
      P ? { left: -W * 0.03, top: H * 0.3, opacity: 0 } : { left: W / 2, top: H * 0.615, xPercent: -50, yPercent: -50, opacity: 0 });
    tl.fromTo(shot, { opacity: 0, scale: 1.12, filter: `blur(${px(10)}px)` }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, at + 0.05);
    tl.to(shot, { scale: 1.03, duration: 4.2, ease: "sine.inOut" }, at + 0.65);
    // подсветка кнопки «Управление» в боковом меню (в кадре 1920: 12…215 × 337…386)
    const hl = FILM.add(`<div class="abs" style="left:${12 * k}px;top:${337 * k}px;width:${203 * k}px;height:${49 * k}px;border:2px solid #38f0b0;border-radius:${10 * k}px;box-shadow:0 0 ${px(26)}px rgba(56,240,176,.8), inset 0 0 ${px(14)}px rgba(56,240,176,.4)"></div>`, { opacity: 0 }, shot);
    tl.fromTo(hl, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, at + 0.9)
      .to(hl, { opacity: 0.45, duration: 0.35, yoyo: true, repeat: 5, ease: "sine.inOut" }, at + 1.35);
    const t1 = FILM.add(`<div class="abs title glow" style="font-size:${px(L(62, 54))}px;font-weight:900;text-align:center;line-height:1.1">${P ? "Как управлять?<br>Раздел «Управление»" : "Как управлять? Раздел «Управление»"}</div>`,
      { left: W / 2, top: H * L(0.085, 0.1), xPercent: -50, yPercent: -50 });
    tl.fromTo(t1, { opacity: 0, y: px(30), filter: `blur(${px(10)}px)` }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, at + 0.2);
    const t2 = FILM.add(`<div class="abs" style="font-size:${px(L(32, 34))}px;color:#38f0b0;font-weight:700;white-space:nowrap;text-align:center;letter-spacing:.06em">${P ? "все команды · функции<br>жесты · горячие клавиши" : "все команды · функции · жесты · горячие клавиши"}</div>`,
      { left: W / 2, top: H * L(0.17, 0.2), xPercent: -50, yPercent: -50 });
    FILM.reveal(FILM.split(t2, "words"), at + 1.6, { each: 0.12, y: 14 });
    tl.to([shot, t1, t2], { opacity: 0, y: "-=" + px(40), filter: `blur(${px(10)}px)`, duration: 0.35, ease: "power2.in" }, at + 5.0);
  };
  // концовка-призыв: «Скажи любой нейросети: скачай мне U.L.T.R.O.N.» (≈5 с от at)
  FILM.cta = function (at, opts = {}) {
    const px = (n) => n * u, L = (a, b) => (P ? b : a);
    const head = FILM.add(`<div class="abs title" style="font-size:${px(L(58, 60))}px;font-weight:800;text-align:center;line-height:1.15">Скажи любой нейросети:</div>`,
      { left: W / 2, top: H * L(0.2, 0.2), xPercent: -50, yPercent: -50 });
    FILM.reveal(FILM.split(head, "words"), at, { each: 0.07, y: 16 });
    const box = FILM.add(`<div class="abs term" style="width:${px(L(1400, 960))}px">
        <div class="bar"><b style="background:#ff5f57"></b><b style="background:#febc2e"></b><b style="background:#28c840"></b>&nbsp;&nbsp;твой ИИ-агент</div>
        <div class="body" style="font-size:${px(L(36, 38))}px;line-height:1.45"><span style="color:#38f0b0">&gt;</span> <span class="ty"></span></div></div>`,
      { left: W / 2, top: H * L(0.42, 0.4), xPercent: -50, yPercent: -50 });
    tl.fromTo(box, { opacity: 0, y: px(60), scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "expo.out" }, at + 0.35);
    FILM.type(box.querySelector(".ty"), P ? "Скачай мне U.L.T.R.O.N. с GitHub" : "Скачай мне U.L.T.R.O.N. с GitHub — rasulovismatilla8-star/ultron", at + 0.75, P ? 1.0 : 1.6, true);
    const who = FILM.add(`<div class="abs" style="font-size:${px(L(26, 28))}px;color:#9fc0de;white-space:nowrap;text-align:center">Claude Code · Codex · Gemini CLI — любой ИИ-агент на твоём ПК</div>`,
      { left: W / 2, top: H * L(0.55, 0.5), xPercent: -50, yPercent: -50 });
    if (P) who.innerHTML = "Claude Code · Codex · Gemini CLI<br>любой ИИ-агент на твоём ПК";
    tl.fromTo(who, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at + 1.2);
    const res = FILM.add(`<div class="abs" style="font-size:${px(L(40, 42))}px;font-weight:700;color:#38f0b0;white-space:nowrap;text-align:center;text-shadow:0 0 ${px(20)}px rgba(56,240,176,.5)">…и у тебя появится свой помощник.</div>`,
      { left: W / 2, top: H * L(0.66, 0.6), xPercent: -50, yPercent: -50 });
    if (P) res.innerHTML = "…и у тебя появится<br>свой помощник.";
    FILM.reveal(FILM.split(res, "words"), at + (opts.resAt ?? 2.6), { each: 0.06, y: 14 });
    const url = FILM.add(`<div class="abs card url" style="padding:${px(22)}px ${px(36)}px;font-size:${px(L(34, 30))}px;white-space:nowrap;border-color:rgba(56,240,176,.7);box-shadow:0 0 ${px(40)}px rgba(56,240,176,.35)"><span style="color:#38f0b0">github.com</span>/rasulovismatilla8-star/<b>ultron</b></div>`,
      { left: W / 2, top: H * L(0.8, 0.73), xPercent: -50, yPercent: -50 });
    tl.fromTo(url, { opacity: 0, y: px(40), scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" }, at + 1.6);
    const foot = FILM.add(`<div class="abs" style="font-size:${px(L(20, 22))}px;letter-spacing:.22em;color:#7fa5c8;white-space:nowrap;text-transform:uppercase">U.L.T.R.O.N. · Windows 10/11 · бесплатно · открытый код</div>`,
      { left: W / 2, top: H * L(0.9, 0.84), xPercent: -50, yPercent: -50 });
    if (P) foot.innerHTML = "U.L.T.R.O.N. · Windows 10/11<br>бесплатно · открытый код", foot.style.textAlign = "center", foot.style.lineHeight = "1.6";
    tl.fromTo(foot, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at + 2.0);
    const brand = FILM.add(`<div class="abs" style="font-size:${px(18)}px;letter-spacing:.34em;color:#5f86ad;white-space:nowrap">RII INDUSTRIES</div>`,
      { left: W / 2, top: H * L(0.955, 0.93), xPercent: -50, yPercent: -50 });
    tl.fromTo(brand, { opacity: 0 }, { opacity: 1, duration: 0.5 }, at + 2.4);
    return [head, box, who, res, url, foot, brand];
  };
  FILM.flash = function (at, power = 0.7) {
    tl.fromTo("#flash", { opacity: power }, { opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, at);
  };
  FILM.shake = function (at, amp = 10) {
    const o = { k: 0 }, fr = document.getElementById("stage");
    tl.to(o, { k: 1, duration: 0.45, ease: "none", onUpdate: () => {
      const d = (1 - o.k) * amp * u;
      gsap.set(fr, { x: Math.sin(o.k * 60) * d, y: Math.cos(o.k * 47) * d * 0.6 });
    } }, at);
  };

  FILM.init = async function (w, h, id) {
    W = w; H = h; u = Math.min(W, H) / 1080; P = H > W;
    Object.assign(FILM, { W, H, u, P });
    document.documentElement.style.setProperty("--u", u + "px");
    document.body.style.width = W + "px"; document.body.style.height = H + "px";
    const cv = document.getElementById("fx"); cv.width = W; cv.height = H; ctx = cv.getContext("2d");
    const cv2 = document.getElementById("fx2"); cv2.width = W; cv2.height = H; ctx2 = cv2.getContext("2d");
    tl = FILM.tl = gsap.timeline({ paused: true });
    await document.fonts.load(`800 40px "Exo 2"`); await document.fonts.load(`300 40px "Exo 2"`);
    await document.fonts.load(`700 40px "Exo 2"`); await document.fonts.load(`900 40px "Orbitron"`);
    await document.fonts.ready;
    const dur = FILM.films[id](FILM);
    await Promise.all([...document.images].map((im) => (im.complete ? im.decode().catch(() => 0) : new Promise((r) => { im.onload = im.onerror = r; }))));
    window.__duration = dur;
    window.__seek = (t) => { tl.seek(t, false); drawFx(t); };
    window.__seek(0);
    window.__ready = true;
  };
})();
