# -*- coding: utf-8 -*-
"""Музыка и сведение для промо-роликов — всё синтезируется кодом (numpy), без платных сервисов.
   python music.py <film 1|2|3> <out.wav>
Дорожка: пэд (аккорды), саб-бас, пульс, арпеджио, удары и «подъёмы» на ключевых кадрах, свисты на переходах,
голос Альтрона на своих местах, музыка приглушается под голосом. Громкость доводит ffmpeg loudnorm (−14 LUFS)."""
import json, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(11)

FILMS = {
    "1": dict(end=55.0, bpm=96, drop=6.2,
              vo={"f1_01": 0.6, "f1_02": 3.4, "f1_03": 5.6, "f1_04": 8.4, "f1_05": 12.2, "f1_06": 16.6, "f1_07": 20.5,
                  "f1_11": 25.0, "f1_08": 30.0, "f1_09": 33.3, "f1_10": 37.8, "g_01": 41.4, "f1_12": 46.8, "f1_13": 50.2},
              hits=[(0.44, 0.7), (6.2, 1.0), (8.45, 0.6), (16.9, 0.55), (21.3, 0.6), (25.15, 0.6), (27.35, 0.35), (28.75, 0.3),
                    (30.15, 0.45), (33.35, 0.5), (34.25, 0.45), (35.3, 0.6), (37.6, 0.9), (41.25, 0.5), (46.6, 0.5)],
              whoosh=[5.3, 7.4, 11.75, 16.2, 20.6, 24.6, 28.5, 29.6, 32.9, 37.35, 41.0, 46.4],
              ticks=[12.6, 13.75, 14.6, 18.1, 18.38, 18.66, 23.15, 27.35, 36.0, 42.3, 47.4]),
    "2": dict(end=30.2, bpm=104, drop=2.0,
              vo={"f2_01": 0.5, "f2_02": 2.0, "f2_03": 3.4, "f2_04": 10.6, "f2_05": 13.6, "g_01": 16.5, "f1_12": 21.9, "f1_13": 25.3},
              hits=[(2.0, 0.8), (10.45, 0.5), (12.4, 0.35), (13.65, 0.9), (16.35, 0.5), (21.7, 0.5)],
              whoosh=[1.85, 3.25, 10.15, 13.4, 16.1, 21.3], ticks=[3.45, 4.75, 6.0, 7.45, 8.6, 9.5, 9.57, 9.64, 9.71, 9.78, 14.9, 15.05, 15.2, 17.5, 22.5]),
    "3": dict(end=28.3, bpm=100, drop=2.08,
              vo={"f3_01": 0.5, "f3_02": 3.0, "f3_03": 5.0, "f3_04": 9.8, "g_01": 14.65, "f1_12": 20.05, "f1_13": 23.45},
              hits=[(2.08, 0.85), (3.0, 0.4), (5.15, 0.45), (6.0, 0.35), (9.6, 0.5), (13.05, 0.55), (14.5, 0.5), (19.85, 0.5)],
              whoosh=[0.6, 2.75, 9.3, 14.2, 19.45], ticks=[11.35, 11.77, 12.19, 12.61, 13.03, 15.6, 20.6]),
    "4": dict(end=33.4, bpm=100, drop=4.0,
              vo={"f4_01": 0.4, "f4_02": 4.0, "f4_03": 5.8, "f4_04": 8.3, "f4_05": 11.2, "f4_06": 15.3, "f4_07": 17.9,
                  "g_01": 20.0, "f1_12": 25.4, "f1_13": 28.7},
              hits=[(4.05, 1.0), (7.25, 0.6), (9.4, 0.4), (13.65, 0.4), (16.35, 0.8), (19.85, 0.5), (25.2, 0.5)],
              whoosh=[3.65, 5.3, 9.5, 13.3, 15.95, 19.5, 24.8], ticks=[9.35, 11.2, 12.95, 15.3, 21.1, 26.0]),
}

# Ре минор: Dm – B♭ – F – C (эпичная, «кинематографичная» последовательность)
CHORDS = [[50, 53, 57, 62], [46, 50, 53, 58], [45, 48, 53, 57], [48, 52, 55, 60]]
ARP = [[62, 65, 69, 74, 69, 65], [58, 62, 65, 70, 65, 62], [57, 60, 65, 69, 65, 60], [60, 64, 67, 72, 67, 64]]
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def lp(x, cut):
    """Однополюсный фильтр нижних частот (по каналам), cut — частота среза (число или массив)."""
    a = np.exp(-2 * np.pi * np.asarray(cut, float) / SR) * np.ones(len(x))
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y


def lp_fast(x, cut):
    # быстрый вариант для постоянного среза — через БПФ
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cut) ** 4), len(x))


def env_adsr(n, a, r):
    e = np.ones(n); ia, ir = min(n, int(a * SR)), min(n, int(r * SR))
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ir: e[-ir:] *= np.linspace(1, 0, ir)
    return e


def saw(f, n, ph=0.0):
    t = np.arange(n) / SR
    return 2 * ((f * t + ph) % 1) - 1


def reverb(x, sec=2.6, mix=0.3):
    n = int(sec * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 6.5 / sec)
    ir = lp_fast(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n
    nf = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]
    return x * (1 - mix) + y * mix * 0.9


def read_wav(p):
    with wave.open(str(p)) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        a = np.frombuffer(w.readframes(n), np.int16).astype(float) / 32768
    if ch > 1: a = a.reshape(-1, ch).mean(1)
    if sr != SR:
        a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
    return a


def build(cfg):
    N = int((cfg["end"] + 0.5) * SR)
    beat = 60 / cfg["bpm"]; bar = beat * 4
    t = np.arange(N) / SR
    mus = np.zeros(N)

    # --- пэд: аккорд меняется каждые 2 такта
    pad = np.zeros(N)
    seg = bar * 2
    for k in range(int(cfg["end"] / seg) + 2):
        s0, s1 = int(k * seg * SR), min(N, int((k + 1) * seg * SR + 0.6 * SR))
        if s0 >= N: break
        n = s1 - s0
        ch = CHORDS[k % 4]
        x = np.zeros(n)
        for m in ch:
            for d in (-0.08, 0.0, 0.08):
                x += saw(mtof(m) * 2 ** (d / 12), n, rng.random())
        x = lp_fast(x, 900) * env_adsr(n, 0.8, 0.6) / 10
        pad[s0:s1] += x
    padenv = np.clip((t - 0.0) / 2.0, 0, 1) * 0.8 + 0.2 * (t > cfg["drop"])
    mus += pad * padenv * 0.55

    # --- саб-бас и пульс (после «дропа»)
    sub = np.zeros(N)
    for k in range(int(cfg["end"] / beat) + 1):
        tb = k * beat
        if tb < cfg["drop"] or tb > cfg["end"] - 1.2: continue
        root = CHORDS[int(tb // seg) % 4][0] - 24
        s0 = int(tb * SR); n = min(N - s0, int(beat * SR))
        tt = np.arange(n) / SR
        sub[s0:s0 + n] += np.sin(2 * np.pi * mtof(root) * tt) * np.exp(-tt * 3.2) * 0.9
        # «бочка»: короткий свип вниз
        kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 12)
        sub[s0:s0 + n] += kick * (0.75 if k % 2 == 0 else 0.45)
    mus += sub * 0.6

    # --- арпеджио восьмыми (во второй половине — ярче)
    arp = np.zeros(N)
    step = beat / 2
    for k in range(int(cfg["end"] / step) + 1):
        ts = k * step
        if ts < cfg["drop"] + bar or ts > cfg["end"] - 1.0: continue
        notes = ARP[int(ts // seg) % 4]
        f = mtof(notes[k % len(notes)])
        s0 = int(ts * SR); n = min(N - s0, int(0.45 * SR))
        tt = np.arange(n) / SR
        x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * saw(f, n)) * np.exp(-tt * 9)
        arp[s0:s0 + n] += x * (0.5 + 0.5 * (ts > cfg["end"] * 0.5))
    mus += arp * 0.22

    # --- «подъёмы» шумом перед ударами и сами удары
    fx = np.zeros(N)
    for th, g in cfg["hits"]:
        # подъём 1.2 с
        n = int(1.2 * SR); s0 = int(th * SR) - n
        if s0 > 0:
            tt = np.linspace(0, 1, n)
            nz = rng.standard_normal(n)
            r = lp(nz, 300 + 6000 * tt ** 2) * tt ** 2.5
            fx[s0:s0 + n] += r * 0.35 * g
        # удар: низкий «бум» + шумовой всплеск + металлический тон
        s0 = int(th * SR); n = min(N - s0, int(2.5 * SR)); tt = np.arange(n) / SR
        boom = np.sin(2 * np.pi * (32 + 60 * np.exp(-tt * 7)) * tt) * np.exp(-tt * 1.8)
        crack = lp_fast(rng.standard_normal(n), 3500) * np.exp(-tt * 14)
        ring = (np.sin(2 * np.pi * 146.8 * tt) + 0.5 * np.sin(2 * np.pi * 220.5 * tt)) * np.exp(-tt * 2.2) * 0.25
        fx[s0:s0 + n] += (boom * 1.0 + crack * 0.5 + ring) * g
    for tw in cfg["whoosh"]:
        n = int(0.6 * SR); s0 = int((tw - 0.15) * SR)
        if s0 < 0 or s0 + n > N: continue
        tt = np.linspace(0, 1, n)
        w = lp(rng.standard_normal(n), 400 + 4000 * np.sin(np.pi * tt)) * np.sin(np.pi * tt) ** 2
        fx[s0:s0 + n] += w * 0.28
    for tk in cfg["ticks"]:
        s0 = int(tk * SR); n = int(0.12 * SR)
        if s0 + n > N: continue
        tt = np.arange(n) / SR
        fx[s0:s0 + n] += np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt * 60) * 0.18
    mus = reverb(mus, 2.8, 0.28) + reverb(fx, 1.8, 0.2)

    # --- голос Альтрона и приглушение музыки под ним
    vo = np.zeros(N); duck = np.zeros(N)
    for name, st in cfg["vo"].items():
        a = read_wav(ROOT / "assets" / "vo" / f"{name}.wav")
        s0 = int(st * SR); n = min(len(a), N - s0)
        vo[s0:s0 + n] += a[:n]
        duck[max(0, s0 - int(0.08 * SR)):s0 + n + int(0.15 * SR)] = 1
    k = int(0.12 * SR)
    duck = np.convolve(duck, np.ones(k) / k, "same")
    vo = reverb(vo, 1.2, 0.12)
    vo /= np.abs(vo).max() + 1e-9
    mus /= np.abs(mus).max() + 1e-9
    mix = mus * (0.55 - 0.33 * duck) + vo * 0.95
    # финал: плавное затухание
    fade = np.clip((cfg["end"] - t) / 1.2, 0, 1)
    mix *= fade
    mix /= np.abs(mix).max() + 1e-9
    return (mix * 0.89).astype(np.float32)


if __name__ == "__main__":
    film, out = sys.argv[1], sys.argv[2]
    x = build(FILMS[film])
    st = np.stack([x, x], 1)
    # лёгкая стереоширина: задержка 9 мс у правого канала для части сигнала
    d = int(0.009 * SR); st[d:, 1] = 0.8 * st[d:, 1] + 0.2 * x[:-d]
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
    print("ok", out, f"{len(x) / SR:.1f}s")
