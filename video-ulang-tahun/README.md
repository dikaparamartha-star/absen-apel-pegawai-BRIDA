# Video ulang tahun (Remotion)

Kolase kertas gunting-tempel, 1080x1920, 28 detik. Foto keluarga tidak disimpan di repo publik ini.

1. Taruh foto di `public/foto/`: `gunung`, `merah`, `selfie`, `bale`, `pura`, `anggun`, `berdua` (`.jpg`).
2. `python3 scripts/gunting_orang.py public/foto <model BiRefNet .onnx dari rilis rembg> <folder pratinjau>`
3. `python3 scripts/siapkan_stiker.py`
4. `npm ci`, lalu `npx remotion studio` untuk menyunting atau `npx remotion render UlangTahun` untuk membuat MP4.
