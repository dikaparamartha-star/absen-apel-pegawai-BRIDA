"""assets/suasana.wav, 30 dtk, 100 bpm, sintesis penuh. Waktu mengikuti naskah di pemandangan.js."""
import wave, numpy as np
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR, T, B = 48000, 30.0, 0.6
n = int(SR * T); t = np.arange(n) / SR; rng = np.random.default_rng(21)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
norm = lambda x: x / np.abs(x).max()
ax = lambda d: np.arange(int(d * SR)) / SR
PEL = [0, 120, 270, 670, 785]
f = lambda i: 293.7 * 2 ** ((PEL[i % 5] + 1200 * (i // 5)) / 1200)
dry = np.zeros((n, 2)); send = np.zeros((n, 2))
def add(sig, t0, g, pan=.5, w=.3):
    i = max(0, int((t0 + rng.normal(0, .004) * (t0 > .1)) * SR)); s = sig[: n - i]      # sedikit tidak rata, seperti dimainkan
    st = np.stack([s * np.sqrt(1 - pan), s * np.sqrt(pan)], 1) * g
    dry[i:i + len(s)] += st; send[i:i + len(s)] += st * w
def bilah(fr, d=2.6):
    x = ax(d); return sum(a * np.sin(2*np.pi*fr*r*x) * np.exp(-x*k) for r, a, k in [(1,1,2),(1.005,.5,1.9),(2.76,.3,6),(5.4,.12,13)]) * np.clip(x/.003,0,1)
def gong(fr=73.4, d=7):
    x = ax(d); return sum(a * np.sin(2*np.pi*fr*r*x) * np.exp(-x*k) for r, a, k in [(1,1,.55),(1.018,.7,.55),(1.52,.35,.9),(2.03,.3,1.1),(2.74,.15,1.8)]) * np.clip(x/.01,0,1)
def dug(hi=150, lo=62, k=9):
    x = ax(.7); return np.sin(2*np.pi*(lo*x + (hi-lo)*(1-np.exp(-x*28))/28)) * np.exp(-x*k) + .25*band(rng.standard_normal(len(x)),400,2500)*np.exp(-x*90)
def tak():
    x = ax(.22); return norm(band(rng.standard_normal(len(x)), 700, 3800))*np.exp(-x*38) + .6*np.sin(2*np.pi*410*x)*np.exp(-x*30)
def rana():                                          # bunyi rana kamera: buka, tutup
    x = ax(.16); c = lambda s: np.where(x > s, np.exp(-np.clip(x-s,0,None)*170), 0)
    return norm(band(rng.standard_normal(len(x)), 1800, 9000) * (c(0) + .8*c(.055)))

# 0-7,2 siang meredup: jarang, lalu makin rapat
add(gong(), 0, .28)
for k, i in [(0,5),(2,3),(3,4),(5,2),(6,3),(7,5),(8,4),(9,7),(9.5,5),(10,8),(11,9)]: add(bilah(f(i)), k*B, .13+.004*k, .4+.05*(i % 4), .5)
for k in (4, 6, 8, 10, 11): add(dug(120,60,8), k*B, .2+.02*k, .5, .4)
x = ax(3); add(norm(band(rng.standard_normal(len(x)), 300, 3500))*(x/3)**3, 3.0, .2, .5, .3)       # hembusan naik
# 6,0 lampu menyebar: hangat, tanpa hentakan keras
x = ax(3); add(np.sin(2*np.pi*(38*x + 40*(1-np.exp(-x*9))/9))*np.exp(-x*1.5)*np.clip(x/.02,0,1), 6.0, .6, .5, .2)
add(gong(), 6.0, .5, .5, .6)
for i in range(26): add(bilah(f(5+int(rng.integers(0,7))), 1.4), 4.3+3.2*(i/26)**.8, .05+.03*rng.random(), rng.random(), .7)
# 7,2-20,4 irama lembut
mel = [5,7,8,7,5,4,3,4, 5,7,9,8,7,5,4,2]
for k in range(int((20.4-7.2)/.3 + .5)):
    a = 7.2+k*.3
    if k % 8 in (0,3,6): add(dug(), a, .4)
    if k % 8 in (2,7): add(dug(210,110,13), a, .2, .4)
    if k % 4 == 2: add(tak(), a, .15, .62)
    if a < 14.4 or k % 2 == 0: add(bilah(f(mel[k % 16]), 2), a, .13, .3+.4*((k*5) % 7)/6, .45)
for a in (14.4, 17.4): add(gong(98), a, .22, .5, .6)
# 20,4-30 penutup
add(gong(), 20.4, .5, .5, .6); add(dug(), 20.4, .4)
for k, i in [(0,8),(2,7),(3,5),(5,4),(6,3),(8,4),(9,2),(11,3),(13,0)]: add(bilah(f(i), 3.2), 20.4+k*B, .17, .3+.05*i, .5)
add(gong(), 28.2, .3)
r = ax(2.2); ir = rng.standard_normal((len(r), 2))*np.exp(-r*2.8)[:, None]
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:n] for c in (0, 1)], 1)
out = dry + wet/np.abs(wet).max()*np.abs(dry).max()*.35
for c in (0, 1):
    out[:, c] += norm(band(rng.standard_normal(n), 180, 900))*(.6+.4*np.sin(2*np.pi*.09*t+c))*np.interp(t, [0,3,8,30], [.1,.1,.05,.035])
    chirp = np.sin(2*np.pi*(4150+160*c)*t)*(np.sin(2*np.pi*27*t) > 0)*np.clip(np.sin(2*np.pi*(1.35+.22*c)*t)*3, 0, 1)
    out[:, c] += band(chirp, 3500, 5200)*np.interp(t, [4.5,7.5,10,20,24,30], [0,.022,.01,.01,.03,.03])
out *= np.interp(t, [0,.05,28.6,29.95], [0,1,1,0])[:, None]
out = np.tanh(out/np.abs(out).max()*2); out = out/np.abs(out).max()*.84
with wave.open(str(Path(__file__).resolve().parent.parent / "assets/suasana.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype("<i2").tobytes())
