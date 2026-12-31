import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  Cetak,
  Kalimat,
  Kamboja,
  Kelopak,
  Lembar,
  Stiker,
  Tempel,
} from "./komponen";

// Satu kolase besar 2160x3840 berisi empat lembar; kamera berpindah lalu mundur.
export const UlangTahun: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a0a12", overflow: "hidden" }}>
      <Kamera>
        <Ungu />
        <Marun />
        <Gunung />
        <Emas />
      </Kamera>
      <Penutup />
    </AbsoluteFill>
  );
};

const Kamera: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name="Kamera: jarak"
      style={{
        position: "absolute",
        inset: 0,
        scale: interpolate(
          frame,
          [0, 126, 140, 154, 298, 314, 330, 458, 472, 486, 636, 684, 840],
          [1.05, 1, 0.86, 1.04, 1, 0.8, 1.04, 1, 0.86, 1.04, 1, 0.52, 0.5],
          {
            easing: Easing.bezier(0.45, 0, 0.35, 1),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}
    >
      <Interactive.Div
        name="Kamera: posisi"
        style={{
          position: "absolute",
          width: 2160,
          height: 3840,
          translate: interpolate(
            frame,
            [126, 154, 298, 330, 458, 486, 636, 684],
            [
              "0px 0px",
              "-1080px 0px",
              "-1080px 0px",
              "0px -1920px",
              "0px -1920px",
              "-1080px -1920px",
              "-1080px -1920px",
              "-540px -960px",
            ],
            {
              easing: Easing.bezier(0.6, 0, 0.2, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {children}
      </Interactive.Div>
    </Interactive.Div>
  );
};

const Ungu: React.FC = () => (
  <>
    <Lembar
      name="Kertas ungu"
      warna="#b9afc6"
      style={{ left: -400, top: -400, width: 1500, height: 2340 }}
    />
    <Tempel
      name="Matahari emas"
      from={3}
      biji="matahari"
      style={{ left: 60, top: 790, width: 960 }}
    >
      <svg viewBox="-100 -100 200 200" style={{ display: "block" }}>
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            d="M-5 -62 L0 -99 L6 -62 Z"
            transform={`rotate(${i * 15})`}
            fill="#d9a441"
          />
        ))}
        <circle r="64" fill="#d9a441" />
      </svg>
    </Tempel>
    <Stiker
      name="Istri busana Bali"
      from={12}
      src={staticFile("foto/anggun_stiker.png")}
      style={{ left: -30, top: 745, width: 1130 }}
    />
    <Tempel
      name="Judul: happy"
      from={26}
      biji="happy"
      style={{
        left: 64,
        top: 120,
        fontFamily: "Yeseva One",
        fontSize: 210,
        lineHeight: 1,
        color: "#6d0f1e",
      }}
    >
      happy
    </Tempel>
    <Tempel
      name="Judul: birthday"
      from={36}
      biji="birthday"
      style={{
        left: 64,
        top: 318,
        fontFamily: "Yeseva One",
        fontSize: 210,
        lineHeight: 1,
        color: "#6d0f1e",
      }}
    >
      birthday
    </Tempel>
    <Tempel
      name="Judul: my wife"
      from={48}
      biji="mywife"
      style={{
        left: 70,
        top: 552,
        fontFamily: "Mansalva",
        fontSize: 130,
        lineHeight: 1,
        color: "#f9f4ea",
      }}
    >
      <div style={{ background: "#8d1526", padding: "10px 40px 18px" }}>
        my wife,
      </div>
    </Tempel>
    <Kamboja
      name="Kamboja ungu besar"
      from={60}
      warna="#f9f4ea"
      style={{ left: 790, top: 90, width: 210 }}
    />
    <Kamboja
      name="Kamboja ungu kecil"
      from={66}
      warna="#f9f4ea"
      style={{ left: 60, top: 1640, width: 190 }}
    />
  </>
);

const Marun: React.FC = () => (
  <>
    <Lembar
      name="Kertas marun"
      warna="#7d1523"
      style={{ left: 1070, top: -400, width: 1500, height: 2340 }}
    />
    <Cetak
      name="Foto selfie berdua"
      from={138}
      src={staticFile("foto/selfie.jpg")}
      fokus="60% 35%"
      selotip="#d9a441"
      style={{ left: 1130, top: 590, width: 640, height: 800, rotate: "-4deg" }}
    />
    <Cetak
      name="Foto di bale"
      from={152}
      src={staticFile("foto/bale.jpg")}
      fokus="50% 30%"
      selotip="#b9afc6"
      style={{ left: 1610, top: 1030, width: 480, height: 780, rotate: "5deg" }}
    />
    <Kalimat
      name="Kalimat 1"
      from={166}
      teks="semoga di ulang tahun mu yang juga bertepatan"
      jarak={7}
      style={{
        left: 1150,
        top: 130,
        width: 940,
        fontSize: 84,
        color: "#6d0f1e",
      }}
    />
    <Kamboja
      name="Kamboja marun besar"
      from={176}
      warna="#f9f4ea"
      style={{ left: 1190, top: 1440, width: 300 }}
    />
    <Kamboja
      name="Kamboja marun kecil"
      from={184}
      warna="#d3c8dd"
      style={{ left: 1400, top: 1640, width: 190 }}
    />
  </>
);

const Gunung: React.FC = () => (
  <>
    <Lembar
      name="Kertas biru"
      warna="#9fb3bf"
      style={{ left: -400, top: 1905, width: 1500, height: 2340 }}
    />
    <Tempel
      name="Matahari terbit"
      from={312}
      biji="terbit"
      style={{ left: 250, top: 2560, width: 580 }}
    >
      <svg viewBox="-100 -100 200 200" style={{ display: "block" }}>
        <circle r="98" fill="#f2c14e" />
      </svg>
    </Tempel>
    <Tempel
      name="Gunung Batur"
      from={318}
      biji="batur"
      style={{ left: -20, top: 2720, width: 1110 }}
    >
      <svg viewBox="0 0 1110 1500" style={{ display: "block" }}>
        <path
          d="M0 330 L170 300 L330 250 L440 130 L505 70 L560 62 L610 92 L700 190 L860 280 L1110 330 V1500 H0 Z"
          fill="#5d7583"
        />
        <path
          d="M0 520 L150 440 L300 380 L380 400 L470 470 L620 500 L780 440 L920 420 L1110 540 V1500 H0 Z"
          fill="#334a56"
        />
        <path
          d="M0 760 L240 700 L520 730 L800 690 L1110 770 V1500 H0 Z"
          fill="#1d2f38"
        />
      </svg>
    </Tempel>
    <Kalimat
      name="Kalimat 2"
      from={344}
      teks="mengawali perjalanan di tahun"
      jarak={7}
      style={{
        left: 70,
        top: 2040,
        width: 960,
        fontSize: 92,
        color: "#1d2f38",
      }}
    />
    <Tempel
      name="Angka 2"
      from={376}
      biji="d1"
      style={{
        left: 62,
        top: 2330,
        fontFamily: "Yeseva One",
        fontSize: 372,
        lineHeight: 1,
        color: "#7d1523",
      }}
    >
      2
    </Tempel>
    <Tempel
      name="Angka 0"
      from={382}
      biji="d2"
      style={{
        left: 268,
        top: 2330,
        fontFamily: "Yeseva One",
        fontSize: 372,
        lineHeight: 1,
        color: "#f9f4ea",
      }}
    >
      0
    </Tempel>
    <Tempel
      name="Angka 2 kedua"
      from={388}
      biji="d3"
      style={{
        left: 508,
        top: 2330,
        fontFamily: "Yeseva One",
        fontSize: 372,
        lineHeight: 1,
        color: "#7d1523",
      }}
    >
      2
    </Tempel>
    <Tempel
      name="Angka 7"
      from={394}
      biji="d4"
      style={{
        left: 712,
        top: 2330,
        fontFamily: "Yeseva One",
        fontSize: 372,
        lineHeight: 1,
        color: "#f9f4ea",
      }}
    >
      7,
    </Tempel>
    <Stiker
      name="Berdua di Batur"
      from={404}
      src={staticFile("foto/gunung_stiker.png")}
      style={{ left: 305, top: 2680, width: 470 }}
    />
  </>
);

const Emas: React.FC = () => (
  <>
    <Lembar
      name="Kertas emas"
      warna="#dba544"
      style={{ left: 1070, top: 1905, width: 1500, height: 2340 }}
    />
    <Cetak
      name="Foto di pura"
      from={466}
      src={staticFile("foto/pura.jpg")}
      fokus="50% 55%"
      selotip="#8d1526"
      style={{
        left: 1130,
        top: 2690,
        width: 640,
        height: 830,
        rotate: "-3deg",
      }}
    />
    <Stiker
      name="Istri gaun merah"
      from={478}
      src={staticFile("foto/merah_stiker.png")}
      style={{ left: 1690, top: 2470, width: 450 }}
    />
    <Kalimat
      name="Kalimat 3"
      from={500}
      teks="dapat menjadi awal yang baik dan juga penuh kebahagiaan"
      jarak={7}
      style={{
        left: 1150,
        top: 2030,
        width: 960,
        fontSize: 88,
        color: "#6d0f1e",
      }}
    />
    <Kamboja
      name="Kamboja emas besar"
      from={560}
      warna="#f9f4ea"
      style={{ left: 1150, top: 3500, width: 270 }}
    />
    <Kamboja
      name="Kamboja emas kecil"
      from={568}
      warna="#d3c8dd"
      style={{ left: 1420, top: 3590, width: 180 }}
    />
  </>
);

const Penutup: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Interactive.Div
        name="Redupkan kolase"
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#2a0a12",
          opacity: interpolate(frame, [704, 722], [0, 0.62], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Kelopak name="Kelopak jatuh" from={716} jumlah={70} />
      <Cetak
        name="Foto penutup berdua"
        from={708}
        src={staticFile("foto/berdua.jpg")}
        fokus="50% 20%"
        selotip="#d9a441"
        style={{
          left: 130,
          top: 410,
          width: 820,
          height: 1130,
          rotate: "-2deg",
        }}
      />
      <Tempel
        name="Penutup: happy birthday"
        from={724}
        biji="tutup"
        style={{
          left: 40,
          top: 150,
          width: 1000,
          textAlign: "center",
          fontFamily: "Yeseva One",
          fontSize: 124,
          lineHeight: 1,
          color: "#f9f4ea",
        }}
      >
        <div style={{ background: "#7d1523", padding: "26px 0 38px" }}>
          happy birthday
        </div>
      </Tempel>
      <Tempel
        name="Penutup: my wife"
        from={736}
        biji="istri"
        style={{
          left: 310,
          top: 1470,
          width: 460,
          textAlign: "center",
          fontFamily: "Mansalva",
          fontSize: 124,
          lineHeight: 1,
          color: "#f9f4ea",
        }}
      >
        <div style={{ background: "#8d1526", padding: "14px 0 24px" }}>
          my wife
        </div>
      </Tempel>
    </>
  );
};
