import { createContext, useContext } from "react";
import {
  Easing,
  Interactive,
  interpolate,
  random,
  useCurrentFrame,
} from "remotion";

// 60 bpm pada 30 fps: satu denyut = 30 frame (pas juga untuk lagu 120 bpm)
export const KETUK = 30;

// Nomor frame mutlak; null berarti versi tenang tanpa denyut
export const Irama = createContext<number | null>(null);

export const Berirama: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => <Irama.Provider value={useCurrentFrame()}>{children}</Irama.Provider>;

export const useDenyut = () => {
  const f = useContext(Irama);
  if (f === null) return { pukul: 0, arah: 0 };
  const sisa = ((f % KETUK) + KETUK) % KETUK;
  const ke = Math.floor(f / KETUK);
  const sebelum = ke % 2 === 0 ? -1 : 1;
  const ayun = sisa / KETUK;
  return {
    // mengembang dan mengempis halus, tanpa sentakan di awal denyut
    pukul: Math.sin(Math.PI * Math.pow(sisa / KETUK, 0.7)) ** 2,
    // berayun ke sisi lain di tiap ketukan
    arah: sebelum * (1 - 2 * ayun * ayun * (3 - 2 * ayun)),
  };
};

// Mendarat dengan pantulan: lewat sedikit, lalu kembali
export const pantul = (u: number) =>
  u <= 0 ? 0 : 1 - Math.exp(-u / 5) * Math.cos(u / 4.8);

type Gaya = { readonly style?: React.CSSProperties };

// Gradasi warna yang mengalir pelan; tiap warna berjalan di lintasannya sendiri
export const Gradasi = Interactive.create({
  Component: ({
    satu,
    dua,
    tiga,
    style,
  }: Gaya & {
    readonly satu: string;
    readonly dua: string;
    readonly tiga: string;
  }) => {
    const t = useCurrentFrame() / 30;
    const titik = (x: number, y: number, laju: number, fase: number) =>
      `${x + 24 * Math.sin(t * laju + fase)}% ${y + 20 * Math.cos(t * laju * 0.8 + fase)}%`;
    const awan = (warna: string, di: string, besar: number) =>
      `radial-gradient(circle at ${di}, ${warna} 0%, color-mix(in srgb, ${warna} 55%, transparent) ${besar * 0.45}%, transparent ${besar}%)`;
    return (
      <div
        style={{
          position: "absolute",
          ...style,
          background: [
            awan(satu, titik(28, 30, 0.75, 0), 52),
            awan(dua, titik(76, 52, 0.6, 2.1), 56),
            awan(tiga, titik(40, 84, 0.68, 4.2), 54),
          ].join(","),
        }}
      />
    );
  },
  layout: "none",
  schema: {
    satu: { type: "color", default: "#e9bfd0", description: "Warna pertama" },
    dua: { type: "color", default: "#8c82bd", description: "Warna kedua" },
    tiga: { type: "color", default: "#f3d3ae", description: "Warna ketiga" },
  },
});

// Coretan spidol yang tergambar sendiri
export const Coretan = Interactive.create({
  Component: ({
    d,
    warna,
    tebal,
    lama,
    style,
  }: Gaya & {
    readonly d: string;
    readonly warna: string;
    readonly tebal: number;
    readonly lama: number;
  }) => {
    const frame = useCurrentFrame();
    const { pukul } = useDenyut();
    const getar = random(`${d}${Math.floor(frame / 4)}`) - 0.5;
    return (
      <div style={{ position: "absolute", ...style }}>
        <svg
          viewBox="0 0 100 100"
          style={{
            width: "100%",
            display: "block",
            overflow: "visible",
            rotate: `${getar * 3}deg`,
            scale: String(1 + pukul * 0.07),
          }}
        >
          <path
            d={d}
            pathLength={1}
            fill="none"
            stroke={warna}
            strokeWidth={tebal}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={interpolate(frame, [0, lama], [1, 0], {
              easing: Easing.bezier(0.4, 0, 0.2, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            opacity={frame < 1 ? 0 : 1}
          />
        </svg>
      </div>
    );
  },
  layout: "none",
  schema: {
    d: { type: "svg-path", default: "M10 50 L90 50", description: "Bentuk" },
    warna: { type: "color", default: "#f9f4ea", description: "Warna" },
    tebal: {
      type: "number",
      default: 4,
      keyframable: false,
      hiddenFromList: false,
      description: "Tebal garis",
    },
    lama: {
      type: "number",
      default: 14,
      keyframable: false,
      hiddenFromList: false,
      description: "Lama menggambar (frame)",
    },
  },
});

// Serpihan kertas yang meledak dari satu titik
export const Ledakan = Interactive.create({
  Component: ({
    jumlah,
    jauh,
    biji,
    style,
  }: Gaya & {
    readonly jumlah: number;
    readonly jauh: number;
    readonly biji: string;
  }) => {
    const frame = useCurrentFrame();
    if (frame > 66) return null;
    const t = 1 - Math.exp(-frame / 11);
    return (
      <div style={{ position: "absolute", width: 0, height: 0, ...style }}>
        {Array.from({ length: jumlah }, (_, i) => {
          const a = (k: string) => random(`${biji}${k}${i}`);
          const sudut = ((i + a("s")) / jumlah) * Math.PI * 2;
          const r = jauh * (0.45 + a("r") * 0.75) * t;
          const besar = 22 + a("b") * 40;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: besar,
                height: besar * (0.4 + a("h") * 0.8),
                left: -besar / 2,
                top: -besar / 2,
                background: ["#f9f4ea", "#d9a441", "#c22536", "#d3c8dd"][i % 4],
                translate: `${Math.cos(sudut) * r}px ${Math.sin(sudut) * r + frame * frame * 0.17}px`,
                rotate: `${a("q") * 360 + frame * (a("v") - 0.5) * 22}deg`,
                scale: String(
                  interpolate(frame, [38, 66], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                ),
                clipPath:
                  a("k") > 0.5
                    ? "polygon(0 12%, 90% 0, 100% 84%, 14% 100%)"
                    : "polygon(50% 0, 100% 100%, 0 82%)",
              }}
            />
          );
        })}
      </div>
    );
  },
  layout: "none",
  schema: {
    biji: { type: "string", default: "a", description: "Pola acak" },
    jumlah: {
      type: "number",
      default: 30,
      integer: true,
      keyframable: false,
      hiddenFromList: false,
      description: "Jumlah serpihan",
    },
    jauh: {
      type: "number",
      default: 600,
      keyframable: false,
      hiddenFromList: false,
      description: "Jangkauan (px)",
    },
  },
});

// Kembang api dari guntingan kertas
export const KembangApi = Interactive.create({
  Component: ({ warna, style }: Gaya & { readonly warna: string }) => {
    const frame = useCurrentFrame();
    const jepit = {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    } as const;
    const luar = interpolate(frame, [0, 24], [0, 96], jepit);
    const dalam = interpolate(frame, [10, 46], [0, 96], jepit);
    return (
      <div style={{ position: "absolute", ...style }}>
        <svg
          viewBox="-100 -100 200 200"
          style={{ width: "100%", display: "block", overflow: "visible" }}
        >
          {luar - dalam < 0.5
            ? null
            : Array.from({ length: 14 }, (_, i) => (
                <line
                  key={i}
                  x1={dalam * (i % 2 ? 0.7 : 1)}
                  x2={luar * (i % 2 ? 0.7 : 1)}
                  y1={0}
                  y2={0}
                  transform={`rotate(${(i * 360) / 14})`}
                  stroke={warna}
                  strokeWidth={i % 2 ? 4 : 6}
                  strokeLinecap="round"
                />
              ))}
        </svg>
      </div>
    );
  },
  layout: "none",
  schema: {
    warna: { type: "color", default: "#f2c14e", description: "Warna" },
  },
});

// Judul yang hurufnya jatuh dan memantul satu per satu
export const Huruf = Interactive.create({
  Component: ({ teks, style }: Gaya & { readonly teks: string }) => {
    const frame = useCurrentFrame();
    const mutlak = useContext(Irama) ?? 0;
    return (
      <div style={{ position: "absolute", whiteSpace: "pre", ...style }}>
        {[...teks].map((h, i) => {
          const u = frame - i * 3;
          const p = pantul(u);
          const s = (((mutlak - i * 2) % KETUK) + KETUK) % KETUK;
          const loncat = u > 28 ? Math.sin(Math.min(1, s / 20) * Math.PI) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: u < 0 ? 0 : 1,
                translate: `0px ${(1 - p) * -420 - loncat * 9}px`,
                rotate: `${(1 - p) * (random(teks + i) - 0.5) * 90}deg`,
                filter: "drop-shadow(0 5px 6px rgba(20,8,12,.4))",
              }}
            >
              {h === " " ? "\u00a0" : h}
            </span>
          );
        })}
      </div>
    );
  },
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    teks: { type: "string", default: "", description: "Tulisan" },
  },
});
