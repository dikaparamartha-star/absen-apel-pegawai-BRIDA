"""Memisahkan sumber/malam_2x.jpg (4424x3318) menjadi dasar, lampu, glow, dan data waktu nyala."""
import cv2, numpy as np
from pathlib import Path
from scipy import ndimage as ndi
R = Path(__file__).resolve().parent.parent
A = R / "assets"
img = cv2.imread(str(R / "sumber/malam_2x.jpg")).astype(np.float32)
h, w = img.shape[:2]
v = (np.arange(h, dtype=np.float32) / h)[:, None, None]
u = (np.arange(w, dtype=np.float32) / w)[None, :, None]
ground = np.clip((v - .515) / .02, 0, 1)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))
op = cv2.morphologyEx(cv2.medianBlur(img.astype(np.uint8), 9), cv2.MORPH_OPEN, k).astype(np.float32)
op = cv2.GaussianBlur(op, (0, 0), 18)
base = img * (1 - ground) + np.minimum(img, op + 5) * ground
lights = np.clip(img - base, 0, 255)
tint = np.clip((v - .5) / .12, 0, 1) * .75
base = base * (1 - tint) + base.mean(2, keepdims=True) * np.float32([1.12, 1, .92]) * tint
right = np.clip((u - .9) / .08, 0, 1) * .7
lights = lights * (1 - right) + lights.max(2, keepdims=True) * np.float32([1, .97, .93]) * right
cv2.imwrite(str(A / "dasar.jpg"), np.clip(base, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])
cv2.imwrite(str(A / "lampu.png"), np.clip(lights, 0, 255).astype(np.uint8))
s = cv2.resize(lights, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
g = cv2.GaussianBlur(s, (0, 0), 7) * 1.2 + cv2.GaussianBlur(s, (0, 0), 28) * 1.6
cv2.imwrite(str(A / "glow.jpg"), np.clip(g, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
lab, n = ndi.label(lights.max(2) > 40)
idx = ndi.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
near = lab[idx[0], idx[1]]
c = np.array(ndi.center_of_mass(np.ones_like(lab), lab, np.arange(1, n + 1)))
rng = np.random.default_rng(7)
z = np.maximum(c[:, 0] / h - .5, .012) ** -.45
dd = np.hypot((c[:, 1] / w - .83) * 1.6, (z - .235 ** -.45) * .55)
t = np.clip(.55 * dd / dd.max() + .45 * dd.argsort().argsort() / n + rng.normal(0, .05, n), 0, 1)
data = np.zeros((h, w, 3), np.uint8)
data[..., 2] = (np.r_[0, t] * 255)[near]; data[..., 1] = (np.r_[0, rng.random(n)] * 255)[near]
cv2.imwrite(str(A / "data.png"), data); print("lampu", n)
