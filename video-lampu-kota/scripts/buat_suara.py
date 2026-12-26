"""Membuat public/suasana.wav: angin, nada lembut, dan guntur jauh (sintesis)."""
import wave, numpy as np
from pathlib import Path
from scipy.signal import butter, sosfilt

SR, T = 48000, 12.0
n = int(SR * T); t = np.arange(n) / SR
rng = np.random.default_rng(3)
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def norm(x): return x / np.abs(x).max()

out = np.zeros((n, 2))
for ch in range(2):
    wind = norm(band(rng.standard_normal(n), 120, 700)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + ch))
    pad = sum(np.sin(2 * np.pi * f * (1 + d * (1 if ch else -1)) * t + f) * a
              for f, a, d in [(110, 1, .0008), (164.81, .7, .001), (220, .5, .0012), (277.18, .35, .001), (329.63, .25, .0015)])
    swell = np.interp(t, [0, 1, 5.6, 10.5, 12], [0, .25, 1, .9, 0])
    out[:, ch] = wind * .16 + norm(pad) * swell * .3
# Guntur menyusul kilat (6.3 dtk dan 9.0 dtk)
for t0, a in [(6.95, .5), (9.9, .28)]:
    d = t - t0
    env = np.where(d > 0, np.clip(d / .15, 0, 1) * np.exp(-np.clip(d, 0, None) / .95), 0)
    out += (norm(band(rng.standard_normal(n), 35, 170)) * env * a)[:, None]
out *= np.interp(t, [0, .9, 11, 11.95], [0, 1, 1, 0])[:, None]
out = out / np.abs(out).max() * .7
with wave.open(str(Path(__file__).resolve().parent.parent / "public/suasana.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype("<i2").tobytes())
