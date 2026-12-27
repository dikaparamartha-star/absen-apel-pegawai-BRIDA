"""Menempelkan foto siang tepat di atas foto malam (assets/siang.jpg).

H didapat dari ~540 titik yang cocok di kedua foto, selisih rata-rata 1 px.
"""
import cv2, numpy as np
from pathlib import Path
R = Path(__file__).resolve().parent.parent
H = np.array([[0.9378479375909221, -0.0742095541887057, 131.5692907942923],
              [-0.002882268382923711, 0.9100133121145332, 192.05229237312003],
              [-1.6220213797611556e-05, -5.4793003870041246e-05, 1.0084103492572014]])
S2 = np.diag([2., 2., 1.]); H = S2 @ H @ np.linalg.inv(S2)      # foto dua kali lebih besar
d = cv2.imread(str(R / "sumber/siang_2x.jpg"))
h, w = 3318, 4424
o = cv2.warpPerspective(d, H, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
# Langit di atas batas foto adalah pantulan; haluskan supaya tidak terlihat
soft = cv2.GaussianBlur(o, (0, 0), 60).astype(np.float32)
y = np.arange(h)[:, None, None] / h
m = np.clip((0.15 - y) / 0.07, 0, 1); m = m * m * (3 - 2 * m)
cv2.imwrite(str(R / "assets/siang.jpg"), np.clip(o * (1 - m) + soft * m, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94])
