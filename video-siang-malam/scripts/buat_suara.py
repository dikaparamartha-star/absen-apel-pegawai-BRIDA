"""assets/suasana.wav, 30 dtk, sintesis: angin -> jangkrik, nada pad, bilah bernuansa pelog, gong."""
import wave, numpy as np
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR, T = 48000, 30.0
n = int(SR * T); t = np.arange(n) / SR; rng = np.random.default_rng(11)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
norm = lambda x: x / np.abs(x).max()
PEL = [0, 120, 270, 670, 785]                      # lima nada pelog, dalam cent
f = lambda i: 293.7 * 2 ** ((PEL[i % 5] + 1200 * (i // 5)) / 1200)
dry = np.zeros((n, 2))
def add(sig, t0, pan, g):
    i = int(t0 * SR); s = sig[: n - i]
    dry[i:i + len(s), 0] += s * g * np.sqrt(1 - pan); dry[i:i + len(s), 1] += s * g * np.sqrt(pan)
def bilah(fr, dur=3.2):
    x = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * fr * r * x) * np.exp(-x * d) for r, a, d in [(1, 1, 1.7), (1.004, .5, 1.6), (2.76, .28, 5), (5.4, .1, 11)])
    return y * np.clip(x / .004, 0, 1)
def gong(fr=73.4, dur=7):
    x = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * fr * r * x) * np.exp(-x * d) for r, a, d in [(1, 1, .55), (1.018, .7, .55), (1.52, .35, .9), (2.03, .3, 1.1), (2.74, .15, 1.8)])
    return y * np.clip(x / .02, 0, 1)
siang = [(0.6, 5), (2.1, 3), (3.6, 4), (5.1, 2), (6.6, 3)]
senja = [(8.1 + i * .375, k) for i, k in enumerate([0, 2, 3, 5, 4, 3, 5, 7, 5, 4, 7, 8, 7, 5, 8, 9])]
malam = [(15 + i * .75, k) for i, k in enumerate([5, 7, 4, 5, 3, 4, 2, 3, 5, 4, 7, 5, 3, 4, 2, 3, 0])]
for j, (a, k) in enumerate(siang + senja + malam):
    add(bilah(f(k)), a, .35 + .3 * ((j * 7) % 5) / 4, .16 if a < 14.5 else .2)
for a, g in [(0, .3), (15, .5), (27, .4)]: add(gong(), a, .5, g)
ir = rng.standard_normal((int(2.6 * SR), 2)) * np.exp(-np.arange(int(2.6 * SR)) / SR * 2.4)[:, None]
wet = np.stack([fftconvolve(dry[:, c], ir[:, c])[:n] for c in (0, 1)], 1)
out = dry + wet / np.abs(wet).max() * np.abs(dry).max() * .4
pv = np.interp(t, [0, 3, 8, 15, 27, 30], [.05, .1, .2, .3, .28, .1])
for c in (0, 1):
    s = 1 if c else -1
    pad = sum(a * np.sin(2 * np.pi * fr * (1 + s * .0009) * t + fr + .4 * np.sin(2 * np.pi * .11 * t)) for fr, a in [(f(0) / 2, 1), (f(3) / 2, .7), (f(0), .4), (f(2), .2)])
    out[:, c] += norm(pad) * pv * .75
    wind = norm(band(rng.standard_normal(n), 150, 900)) * (.6 + .4 * np.sin(2 * np.pi * .09 * t + c))
    out[:, c] += wind * np.interp(t, [0, 9, 15, 30], [.2, .22, .08, .07])
    # Jangkrik setelah gelap
    chirp = (np.sin(2 * np.pi * (4150 + 160 * c) * t) * (np.sin(2 * np.pi * 27 * t) > 0) *
             np.clip(np.sin(2 * np.pi * (1.35 + .22 * c) * t) * 3, 0, 1))
    out[:, c] += band(chirp, 3500, 5200) * np.interp(t, [10, 15, 30], [0, .022, .022])
out *= np.interp(t, [0, .25, 28.3, 29.95], [0, 1, 1, 0])[:, None]
out = np.tanh(out / np.abs(out).max() * 1.5); out = out / np.abs(out).max() * .8
with wave.open(str(Path(__file__).resolve().parent.parent / "assets/suasana.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
