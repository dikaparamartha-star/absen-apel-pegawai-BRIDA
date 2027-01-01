import {
  Easing,
  Img,
  Interactive,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useContext } from "react";
import { Irama, pantul, useDenyut } from "./energi";

// Gerak bertahap ala stop motion: tempelan mendarat, lalu bergoyang sangat kecil
const useTempel = (biji: string, tunda = 0) => {
  const frame = useCurrentFrame() - tunda;
  const energik = useContext(Irama) !== null;
  const { pukul, arah } = useDenyut();
  const mendarat = (dari: number, ke: number) =>
    interpolate(frame, [0, 10], [dari, ke], {
      easing: Easing.bezier(0.2, 0.9, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      posterize: 2,
    });
  if (energik) {
    const p = pantul(frame + 1);
    const sudut = random(biji + "arah") * Math.PI * 2;
    const diam = Math.min(1, Math.max(0, (frame - 20) / 12));
    return {
      opacity: frame < 0 ? 0 : 1,
      scale: String(1 + (1 - p) * 0.75 + diam * pukul * 0.02),
      rotate: `${(1 - p) * (random(biji) - 0.5) * 46 + diam * arah * (0.8 + random(biji + "a") * 0.9)}deg`,
      translate: `${(1 - p) * Math.cos(sudut) * 480}px ${(1 - p) * Math.sin(sudut) * 480}px`,
      bayang: 9 + Math.max(0, 1 - p) * 36,
    };
  }
  const langkah = Math.floor(Math.max(0, frame) / 12);
  const goyang = (random(`${biji}${langkah}`) - 0.5) * 0.9;
  const miring = (random(biji) - 0.5) * 26;
  return {
    opacity: frame < 0 ? 0 : 1,
    scale: String(mendarat(1.4, 1)),
    rotate: `${mendarat(miring, 0) + goyang}deg`,
    translate: "0px 0px",
    bayang: mendarat(46, 9),
  };
};

const sobek = (biji: string, kasar: number, langkah: number) => {
  const titik: string[] = [];
  const n = langkah;
  const r = (k: string) => random(biji + k) * kasar;
  for (let i = 0; i <= n; i++) titik.push(`${(i / n) * 100}% ${r(`a${i}`)}px`);
  for (let i = 1; i <= n; i++)
    titik.push(`calc(100% - ${r(`b${i}`)}px) ${(i / n) * 100}%`);
  for (let i = n - 1; i >= 0; i--)
    titik.push(`${(i / n) * 100}% calc(100% - ${r(`c${i}`)}px)`);
  for (let i = n - 1; i > 0; i--)
    titik.push(`${r(`d${i}`)}px ${(i / n) * 100}%`);
  return `polygon(${titik.join(",")})`;
};

const Serat: React.FC<{ readonly kuat?: number }> = ({ kuat = 1 }) => (
  <Img
    src={staticFile("kertas.jpg")}
    showInTimeline={false}
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      mixBlendMode: "soft-light",
      opacity: kuat,
    }}
  />
);

type Gaya = { readonly style?: React.CSSProperties };

// Lembar kertas besar dengan tepi sobek
export const Lembar = Interactive.create({
  Component: ({
    warna,
    children,
    style,
  }: Gaya & {
    readonly warna: string;
    readonly children?: React.ReactNode;
  }) => (
    <div style={{ position: "absolute", ...style }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: "drop-shadow(0 6px 14px rgba(20,8,12,.45))",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#f3ede2",
            clipPath: sobek(warna + "luar", 16, 70),
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 12,
          background: warna,
          clipPath: sobek(warna, 14, 70),
        }}
      >
        {children}
        <Serat />
      </div>
    </div>
  ),
  layout: "none",
  schema: {
    warna: { type: "color", default: "#b9afc6", description: "Warna kertas" },
  },
});

// Apa pun yang ditempel: angka, bentuk, judul
export const Tempel = Interactive.create({
  Component: ({
    children,
    biji,
    style,
  }: Gaya & { readonly children: React.ReactNode; readonly biji: string }) => {
    const g = useTempel(biji);
    return (
      <div style={{ position: "absolute", ...style }}>
        <div
          style={{
            opacity: g.opacity,
            scale: g.scale,
            rotate: g.rotate,
            translate: g.translate,
            filter: `drop-shadow(0 ${g.bayang * 0.6}px ${g.bayang}px rgba(20,8,12,.5))`,
          }}
        >
          {children}
        </div>
      </div>
    );
  },
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    biji: { type: "string", default: "a", description: "Pola acak" },
  },
});

// Orang yang digunting dari fotonya
export const Stiker = Interactive.create({
  Component: ({ src, style }: Gaya & { readonly src: string }) => {
    const g = useTempel(src);
    return (
      <div
        style={{ position: "absolute", transformOrigin: "50% 100%", ...style }}
      >
        <Img
          src={src}
          style={{
            width: "100%",
            display: "block",
            transformOrigin: "50% 100%",
            opacity: g.opacity,
            scale: g.scale,
            rotate: g.rotate,
            translate: g.translate,
            filter: `drop-shadow(0 ${g.bayang * 0.5}px ${g.bayang}px rgba(20,8,12,.55))`,
          }}
        />
      </div>
    );
  },
  layout: "none",
  schema: {
    src: { type: "asset", default: "", description: "Foto" },
  },
});

// Foto cetak berbingkai putih dengan selotip
export const Cetak = Interactive.create({
  Component: ({
    src,
    fokus,
    selotip,
    style,
  }: Gaya & {
    readonly src: string;
    readonly fokus: string;
    readonly selotip: string;
  }) => {
    const g = useTempel(src);
    return (
      <div style={{ position: "absolute", ...style }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            boxSizing: "border-box",
            padding: 20,
            background: "#f9f4ea",
            opacity: g.opacity,
            scale: g.scale,
            rotate: g.rotate,
            translate: g.translate,
            boxShadow: `0 ${g.bayang * 0.7}px ${g.bayang * 1.8}px rgba(20,8,12,.55)`,
            position: "relative",
          }}
        >
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: fokus,
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: -30,
              width: 210,
              height: 60,
              marginLeft: -105,
              background: selotip,
              rotate: `${(random(src + "s") - 0.5) * 12}deg`,
              clipPath: sobek(src, 5, 12),
              opacity: 0.93,
            }}
          >
            <Serat />
          </div>
        </div>
      </div>
    );
  },
  layout: "none",
  schema: {
    src: { type: "asset", default: "", description: "Foto" },
    fokus: { type: "string", default: "50% 50%", description: "Titik fokus" },
    selotip: { type: "color", default: "#d9a441", description: "Selotip" },
  },
});

// Kalimat dari guntingan kata, ditempel satu per satu
export const Kalimat = Interactive.create({
  Component: ({
    teks,
    jarak,
    style,
  }: Gaya & { readonly teks: string; readonly jarak: number }) => (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexWrap: "wrap",
        gap: "14px 12px",
        fontFamily: "Mansalva",
        lineHeight: 1,
        ...style,
      }}
    >
      {teks.split(" ").map((kata, i) => (
        <Kata key={i} biji={`${kata}${i}`} tunda={i * jarak}>
          {kata}
        </Kata>
      ))}
    </div>
  ),
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    teks: { type: "string", default: "", description: "Kalimat" },
    jarak: {
      type: "number",
      default: 5,
      min: 1,
      max: 30,
      integer: true,
      keyframable: false,
      hiddenFromList: false,
      description: "Jeda antar kata (frame)",
    },
  },
});

const Kata: React.FC<{
  readonly children: string;
  readonly biji: string;
  readonly tunda: number;
}> = ({ children, biji, tunda }) => {
  const g = useTempel(biji, tunda);
  return (
    <div
      style={{
        opacity: g.opacity,
        scale: g.scale,
        rotate: g.rotate,
        translate: g.translate,
        filter: `drop-shadow(0 ${g.bayang * 0.4}px ${g.bayang * 0.6}px rgba(20,8,12,.45))`,
      }}
    >
      <div
        style={{
          position: "relative",
          background: "#f9f4ea",
          padding: "16px 26px 18px",
          rotate: `${(random(biji + "r") - 0.5) * 5}deg`,
          clipPath: sobek(biji, 6, 14),
        }}
      >
        <Serat kuat={0.7} />
        <span style={{ position: "relative" }}>{children}</span>
      </div>
    </div>
  );
};

// Bunga kamboja dari guntingan kertas
export const Kamboja = Interactive.create({
  Component: ({ warna, style }: Gaya & { readonly warna: string }) => {
    const g = useTempel(`k${style?.left}${style?.top}`);
    return (
      <div style={{ position: "absolute", ...style }}>
        <svg
          viewBox="-100 -100 200 200"
          style={{
            width: "100%",
            display: "block",
            overflow: "visible",
            opacity: g.opacity,
            scale: g.scale,
            rotate: g.rotate,
            translate: g.translate,
            filter: `drop-shadow(0 ${g.bayang * 0.5}px ${g.bayang * 0.7}px rgba(20,8,12,.5))`,
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`rotate(${i * 72})`}>
              <path
                d="M0 6 C-46 -14 -50 -74 -8 -94 C24 -98 44 -52 24 -18 Z"
                fill={warna}
                stroke="rgba(60,20,30,.22)"
                strokeWidth={1.5}
              />
              <path
                d="M0 4 C-20 -10 -20 -40 -4 -52 C10 -44 14 -20 8 -8 Z"
                fill="#e8ae3c"
              />
            </g>
          ))}
        </svg>
      </div>
    );
  },
  layout: "none",
  schema: {
    warna: { type: "color", default: "#f9f4ea", description: "Warna kelopak" },
  },
});

// Kelopak yang berjatuhan; satu pola untuk semuanya
export const Kelopak = Interactive.create({
  Component: ({ jumlah, style }: Gaya & { readonly jumlah: number }) => {
    const frame = Math.floor(useCurrentFrame() / 2) * 2;
    return (
      <div style={{ position: "absolute", inset: 0, ...style }}>
        {Array.from({ length: jumlah }, (_, i) => {
          const a = (k: string) => random(`${k}${i}`);
          const y = -160 - a("y") * 1500 + frame * (11 + a("v") * 8);
          const x =
            a("x") * 1080 + Math.sin(frame / (14 + a("p") * 14) + i) * 60;
          return (
            <svg
              key={i}
              viewBox="-50 -100 100 110"
              style={{
                position: "absolute",
                width: 42 + a("w") * 46,
                left: 0,
                top: 0,
                translate: `${x}px ${y}px`,
                rotate: `${a("r") * 360 + frame * (a("s") - 0.5) * 9}deg`,
                filter: "drop-shadow(0 6px 5px rgba(20,8,12,.4))",
              }}
            >
              <path
                d="M0 6 C-46 -14 -50 -74 -8 -94 C24 -98 44 -52 24 -18 Z"
                fill={["#f9f4ea", "#d9a441", "#b9afc6", "#b3202f"][i % 4]}
              />
            </svg>
          );
        })}
      </div>
    );
  },
  layout: "none",
  schema: {
    jumlah: {
      type: "number",
      default: 34,
      min: 0,
      max: 120,
      integer: true,
      keyframable: false,
      hiddenFromList: false,
      description: "Jumlah kelopak",
    },
  },
});
