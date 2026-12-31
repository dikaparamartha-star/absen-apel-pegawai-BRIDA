"""Membuat stiker berpinggiran kertas dari hasil gunting_orang.py, plus tekstur kertas."""
import cv2, numpy as np
from pathlib import Path
P = Path(__file__).resolve().parent.parent / "public"
for f, r in (("gunung", 13), ("merah", 13), ("anggun", 20)):
    im = cv2.imread(str(P / f"foto/{f}_potong.png"), cv2.IMREAD_UNCHANGED)
    m = 3 * r; im = cv2.copyMakeBorder(im, m, m, m, m, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    a = np.clip((im[..., 3].astype(np.float32) / 255 - .12) / .8, 0, 1)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .4).astype(np.uint8))
    besar = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 2000]).astype(np.uint8)
    a *= cv2.dilate(besar, np.ones((9, 9), np.uint8))
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    luar = cv2.dilate(besar, k); luar = cv2.morphologyEx(luar, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * r + 1, 4 * r + 1)))
    c, _ = cv2.findContours(luar, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    tepi = np.zeros(a.shape, np.uint8)
    cv2.fillPoly(tepi, [cv2.approxPolyDP(x, r * .28, True) for x in c], 255, cv2.LINE_AA)   # sisi lurus-lurus: bekas gunting
    kertas = np.full(a.shape + (3,), (236, 244, 249), np.float32)
    out = im[..., :3] * a[..., None] + kertas * (1 - a[..., None])
    ys, xs = np.where(tepi > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    o = np.dstack([out.astype(np.uint8), np.maximum(tepi, (a * 255).astype(np.uint8))])[y0:y1, x0:x1]
    cv2.imwrite(str(P / f"foto/{f}_stiker.png"), o); print(f, o.shape)
rng = np.random.default_rng(3); H, W = 1920, 1080
t = np.zeros((H, W), np.float32)
for s, k in ((.7, .5), (2.5, .5), (30, .6)):
    n = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), s); t += k * n / n.std()
serat = np.zeros((H, W), np.float32)
for _ in range(900):
    x, y, d = rng.integers(0, W), rng.integers(0, H), rng.uniform(0, 6.28); p = [(x, y)]
    for _ in range(6): d += rng.normal(0, .5); x += 7 * np.cos(d); y += 7 * np.sin(d); p.append((x, y))
    cv2.polylines(serat, [np.int32(p)], False, float(rng.choice([-1, 1])), 1, cv2.LINE_AA)
cv2.imwrite(str(P / "kertas.jpg"), np.clip(128 + 9 * t + 14 * serat, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
