// Huruf judul melambai seperti daun: berporos di pangkal, angin merambat dari kiri ke kanan.
// Semua gerak dihitung dari waktu, jadi hasil render selalu sama.
(() => {
  const HEMBUS = [[1.04, 0.5], [3.89, 0.5], [7.70, 1], [11.51, 0.5], [15.33, 1.1], [19.13, 0.6], [22.95, 0.6], [26.75, 1.1]];
  const TENANG = [[12.8, 15.3], [25.8, 26.7]];         // lagu teredam: angin ikut reda
  const jepit = (x) => Math.min(1, Math.max(0, x));
  const lembut = (x) => { x = jepit(x); return x * x * (3 - 2 * x); };
  const angin = (t) => {
    let a = 0.5;
    for (const [m, k] of HEMBUS) if (t > m) a += k * lembut((t - m) / 0.35) * Math.exp(-(t - m) / 1.3);
    for (const [m, s] of TENANG) a *= 1 - 0.7 * lembut((t - m) / 0.7) * (1 - lembut((t - s) / 0.4));
    return a;
  };
  const AYUN = (2 * Math.PI * 126) / 60 / 4;           // satu ayunan = empat ketukan

  // Pecah kata menjadi huruf tanpa mengubah jarak antarhuruf aslinya
  window.pecahHuruf = (el, mulai) => {
    const teks = el.textContent, simpul = el.firstChild, kotak = el.getBoundingClientRect(), skala = kotak.width / 1080;
    const r = document.createRange(), posisi = [...teks].map((_, i) => {
      r.setStart(simpul, i); r.setEnd(simpul, i + 1);
      const b = r.getBoundingClientRect();
      return [(b.left - kotak.left) / skala, b.width / skala];
    });
    el.textContent = "";
    return [...teks].flatMap((c, i) => {
      if (c === " ") return [];
      const h = document.createElement("i"), [x, w] = posisi[i];
      h.textContent = c; h.className = "huruf"; h.style.left = x + "px";
      h.setAttribute("data-layout-allow-overlap", ""); h.setAttribute("data-layout-allow-occlusion", "");
      el.appendChild(h);
      return [{ h, x: x + w / 2, i, mulai, acak: Math.sin(i * 12.9898 + x) * 3.1 }];
    });
  };

  window.lambai = (huruf, t) => {
    for (const { h, x, i, mulai, acak } of huruf) {
      const a = angin(t - x / 2400), f = AYUN * t - x * 0.006;
      let putar = a * (5.4 * Math.sin(f) + 1.8 * Math.sin(2.3 * f + acak));
      const naik = a * 8 * Math.sin(f - 0.9), condong = a * 3.4 * Math.sin(f - 0.5);
      let besar = 1, tampak = 1;
      if (mulai !== undefined) {                       // mekar dari pangkal, sedikit melewati lalu kembali
        const u = Math.max(0, t + 0.03 - mulai - i * 0.03);
        const pegas = 1 - Math.exp(-7 * u) * Math.cos(8 * u);
        tampak = lembut(u / 0.22); besar = 0.55 + 0.45 * pegas; putar -= 38 * (1 - pegas);
      }
      h.style.opacity = tampak.toFixed(3);
      h.style.transform = `translateY(${naik.toFixed(2)}px) rotate(${putar.toFixed(3)}deg) skewX(${condong.toFixed(3)}deg) scale(${besar.toFixed(4)})`;
    }
  };
})();
