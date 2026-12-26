"""Memisahkan public/foto.jpg menjadi lapisan untuk shader.

dasar.jpg : foto dengan lampu kota dipadamkan
lampu.png : hanya cahaya lampu (dasar + lampu = foto)
glow.jpg  : lampu yang diburamkan, untuk bloom
data.png  : R = waktu nyala, G = fase kelip acak (per lampu)
"""
import cv2, numpy as np
from pathlib import Path
from scipy import ndimage as ndi

P = Path(__file__).resolve().parent.parent / "public"
img = cv2.imread(str(P / "foto.jpg")).astype(np.float32)
h, w = img.shape[:2]
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
u, v = xx / w, yy / h

ground = np.clip((v - 0.515) / 0.02, 0, 1)[..., None]

# Padamkan lampu: buang bintik terang, lalu haluskan bekasnya
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
opened = cv2.morphologyEx(cv2.medianBlur(img.astype(np.uint8), 5), cv2.MORPH_OPEN, k).astype(np.float32)
opened = cv2.GaussianBlur(opened, (0, 0), 9)
detail = np.minimum(img, opened + 5)
base_g = np.minimum(detail, img)
base = img * (1 - ground) + base_g * ground
lights = np.clip(img - base, 0, 255)

# Kurangi pantulan kaca hijau/merah di pojok bawah
grey = base.mean(axis=2, keepdims=True)
tint = np.clip((v - 0.5) / 0.12, 0, 1)[..., None] * 0.75
base = base * (1 - tint) + grey * np.array([1.12, 1.0, 0.92]) * tint
lg = lights.max(axis=2, keepdims=True) * np.array([1.0, 0.97, 0.93])
right = (np.clip((u - 0.9) / 0.08, 0, 1) * 0.7)[..., None]
lights = lights * (1 - right) + lg * right

cv2.imwrite(str(P / "dasar.jpg"), np.clip(base, 0, 255), [cv2.IMWRITE_JPEG_QUALITY, 95])
cv2.imwrite(str(P / "lampu.png"), np.clip(lights, 0, 255).astype(np.uint8))
g = cv2.GaussianBlur(lights, (0, 0), 7) * 1.2 + cv2.GaussianBlur(lights, (0, 0), 28) * 1.6
cv2.imwrite(str(P / "glow.jpg"), np.clip(g, 0, 255), [cv2.IMWRITE_JPEG_QUALITY, 92])

# Satu nilai per lampu: piksel lain ikut lampu terdekat
lab, n = ndi.label(lights.max(axis=2) > 40)
idx = ndi.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
near = lab[idx[0], idx[1]]
c = np.array(ndi.center_of_mass(np.ones_like(lab), lab, np.arange(1, n + 1)))
rng = np.random.default_rng(7)
def dist(cx, cy):  # jarak di bidang tanah, dikompresi ke arah cakrawala
    d = np.maximum(cy / h - 0.5, 0.012)
    d0 = 0.735 - 0.5
    z, z0 = d ** -0.45, d0 ** -0.45
    return np.hypot((cx / w - 0.83) * 1.6, (z - z0) * 0.55)
dd = dist(c[:, 1], c[:, 0])
rank = dd.argsort().argsort() / n
t = np.clip(0.55 * dd / dd.max() + 0.45 * rank + rng.normal(0, 0.05, n), 0, 1)
data = np.zeros((h, w, 3), np.uint8)
data[..., 2] = (np.r_[0, t] * 255)[near]
data[..., 1] = (np.r_[0, rng.random(n)] * 255)[near]
cv2.imwrite(str(P / "data.png"), data)
print(w, h, "lampu:", n)
