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
import {
  Berirama,
  Coretan,
  Gulir,
  Huruf,
  KembangApi,
  Ledakan,
  Pola,
  Sinar,
  useDenyut,
} from "./energi";

// Satu kolase besar 2160x3840 berisi empat lembar; kamera berpindah lalu mundur.
export const UlangTahunEnergik: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a0a12", overflow: "hidden" }}>
      <Berirama>
        <Kamera>
          <Ungu />
          <Marun />
          <Gunung />
          <Emas />
        </Kamera>
        <Pembuka />
        <Penutup />
      </Berirama>
    </AbsoluteFill>
  );
};

const Kamera: React.FC<{ readonly children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const { pukul, arah } = useDenyut();
  return (
    <AbsoluteFill
      style={{ scale: String(1 + pukul * 0.022), rotate: `${arah * 0.35}deg` }}
    >
      <Interactive.Div
        name="Kamera: jarak dan putaran"
        style={{
          position: "absolute",
          inset: 0,
          scale: interpolate(
            frame,
            [
              0, 60, 172, 180, 188, 322, 330, 338, 426, 436, 487, 495, 503, 655,
              680, 735, 900,
            ],
            [
              1.12, 1.03, 1, 0.74, 1.05, 1, 0.7, 1.05, 1, 1.05, 1, 0.74, 1.05,
              1, 0.5, 0.52, 0.56,
            ],
            {
              easing: Easing.bezier(0.45, 0, 0.35, 1),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
          rotate: interpolate(
            frame,
            [172, 180, 188, 322, 330, 338, 487, 495, 503, 655, 668, 682],
            [
              "0deg",
              "7deg",
              "0deg",
              "0deg",
              "-9deg",
              "0deg",
              "0deg",
              "7deg",
              "0deg",
              "0deg",
              "-6deg",
              "0deg",
            ],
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
              [172, 188, 322, 338, 487, 503, 655, 680],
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
                easing: Easing.bezier(0.7, 0, 0.2, 1),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          {children}
        </Interactive.Div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};

// Tujuh foto jatuh bertumpuk cepat, lalu terlempar ke segala arah
const Pembuka: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {["gunung", "pura", "merah", "bale", "selfie", "berdua", "anggun"].map(
        (foto, i) => {
          const pergi = interpolate(
            frame,
            [52 + (6 - i), 66 + (6 - i)],
            [0, 1],
            {
              easing: Easing.in(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          const sudut = (i / 7) * Math.PI * 2 + 0.6;
          return (
            <div
              key={foto}
              style={{
                position: "absolute",
                inset: 0,
                translate: `${Math.cos(sudut) * pergi * 1500}px ${Math.sin(sudut) * pergi * 2100}px`,
                rotate: `${pergi * (i % 2 ? 60 : -60)}deg`,
              }}
            >
              <Cetak
                name="Foto pembuka"
                from={i * 7 - 8}
                durationInFrames={90}
                src={staticFile(`foto/${foto}.jpg`)}
                fokus={
                  [
                    "50% 55%",
                    "50% 55%",
                    "50% 45%",
                    "50% 30%",
                    "60% 35%",
                    "50% 20%",
                    "50% 40%",
                  ][i]
                }
                selotip={["#d9a441", "#8d1526", "#b9afc6"][i % 3]}
                style={{
                  left: 130 + [0, -40, 50, -20, 40, -50, 0][i],
                  top: 400 + [0, 60, -50, 30, -30, 50, 0][i],
                  width: 820,
                  height: 1100,
                  rotate: `${[-5, 7, -8, 5, -4, 8, -2][i]}deg`,
                }}
              />
            </div>
          );
        },
      )}
    </>
  );
};

const Ungu: React.FC = () => (
  <>
    <Lembar
      name="Kertas ungu"
      warna="#b9afc6"
      style={{ left: -400, top: -400, width: 1500, height: 2340 }}
    >
      <Sinar
        name="Sinar ungu"
        warna="rgba(255,255,255,.28)"
        jumlah={14}
        laju={0.55}
        style={{ left: -860, top: -40, width: 3600 }}
      />
    </Lembar>
    <Tempel
      name="Matahari emas"
      from={56}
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
    <Ledakan
      name="Ledakan istri"
      from={61}
      biji="Ledakan istri"
      jumlah={40}
      jauh={800}
      style={{ left: 540, top: 1200 }}
    />
    <Stiker
      name="Istri busana Bali"
      from={60}
      src={staticFile("foto/anggun_stiker.png")}
      style={{ left: -30, top: 745, width: 1130 }}
    />
    <Huruf
      name="Judul: happy"
      from={75}
      teks="happy"
      style={{
        left: 64,
        top: 120,
        fontSize: 210,
        color: "#6d0f1e",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Huruf
      name="Judul: birthday"
      from={84}
      teks="birthday"
      style={{
        left: 64,
        top: 318,
        fontSize: 210,
        color: "#6d0f1e",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Tempel
      name="Judul: my wife"
      from={105}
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
      from={120}
      warna="#f9f4ea"
      style={{ left: 790, top: 90, width: 210 }}
    />
    <Kamboja
      name="Kamboja ungu kecil"
      from={124}
      warna="#f9f4ea"
      style={{ left: 60, top: 1640, width: 190 }}
    />
    <Coretan
      name="Hati kiri"
      from={126}
      d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
      warna="#8d1526"
      tebal={6}
      lama={14}
      style={{ left: 60, top: 880, width: 170 }}
    />
    <Coretan
      name="Kejutan kanan"
      from={132}
      d="M20 78 L6 50 M44 60 L42 20 M66 70 L90 36"
      warna="#8d1526"
      tebal={7}
      lama={10}
      style={{ left: 800, top: 830, width: 190 }}
    />
    <Coretan
      name="Garis birthday"
      from={112}
      d="M2 50 C20 38 40 60 58 46 C72 36 86 54 98 44 M12 66 C34 56 60 72 88 60"
      warna="#d9a441"
      tebal={3.2}
      lama={14}
      style={{ left: 610, top: 530, width: 400 }}
    />
  </>
);

const Marun: React.FC = () => (
  <>
    <Lembar
      name="Kertas marun"
      warna="#7d1523"
      style={{ left: 1070, top: -400, width: 1500, height: 2340 }}
    >
      <Pola
        name="Titik marun"
        bentuk="titik"
        warna="rgba(217,90,90,.3)"
        style={{ inset: 0 }}
      />
    </Lembar>
    <Ledakan
      name="Ledakan selfie"
      from={182}
      biji="Ledakan selfie"
      jumlah={34}
      jauh={700}
      style={{ left: 1450, top: 990 }}
    />
    <Cetak
      name="Foto selfie berdua"
      from={180}
      src={staticFile("foto/selfie.jpg")}
      fokus="60% 35%"
      selotip="#d9a441"
      style={{ left: 1130, top: 590, width: 640, height: 800, rotate: "-4deg" }}
    />
    <Cetak
      name="Foto di bale"
      from={195}
      src={staticFile("foto/bale.jpg")}
      fokus="50% 30%"
      selotip="#b9afc6"
      style={{ left: 1610, top: 1030, width: 480, height: 780, rotate: "5deg" }}
    />
    <Kalimat
      name="Kalimat 1"
      from={204}
      teks="semoga di ulang tahun mu yang juga bertepatan"
      jarak={4}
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
      from={225}
      warna="#f9f4ea"
      style={{ left: 1190, top: 1440, width: 300 }}
    />
    <Kamboja
      name="Kamboja marun kecil"
      from={232}
      warna="#d3c8dd"
      style={{ left: 1400, top: 1640, width: 190 }}
    />
    <Coretan
      name="Hati di foto"
      from={240}
      d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
      warna="#f2c14e"
      tebal={6}
      lama={14}
      style={{ left: 1880, top: 740, width: 210 }}
    />

    <Coretan
      name="Putaran"
      from={255}
      d="M50 52 C58 44 64 58 52 62 C34 66 30 42 48 34 C74 26 86 56 68 74 C46 94 12 76 16 44 C20 14 56 2 84 16"
      warna="#f2c14e"
      tebal={6}
      lama={20}
      style={{ left: 1150, top: 1700, width: 170 }}
    />
  </>
);

const Gunung: React.FC = () => (
  <>
    <Lembar
      name="Kertas biru"
      warna="#9fb3bf"
      style={{ left: -400, top: 1905, width: 1500, height: 2340 }}
    >
      <Sinar
        name="Sinar biru"
        warna="rgba(255,255,255,.26)"
        jumlah={12}
        laju={-0.6}
        style={{ left: -860, top: -860, width: 3600 }}
      />
    </Lembar>
    <Tempel
      name="Matahari terbit"
      from={318}
      biji="terbit"
      style={{ left: 250, top: 2560, width: 580 }}
    >
      <svg viewBox="-100 -100 200 200" style={{ display: "block" }}>
        <circle r="98" fill="#f2c14e" />
      </svg>
    </Tempel>
    <KembangApi
      name="Kembang api 0"
      from={435}
      warna="#f9f4ea"
      style={{ left: 20, top: 2560, width: 460 }}
    />
    <KembangApi
      name="Kembang api 1"
      from={441}
      warna="#c22536"
      style={{ left: 640, top: 2540, width: 440 }}
    />
    <KembangApi
      name="Kembang api 2"
      from={450}
      warna="#f2c14e"
      style={{ left: 330, top: 2380, width: 520 }}
    />
    <KembangApi
      name="Kembang api 3"
      from={465}
      warna="#c22536"
      style={{ left: -20, top: 2420, width: 420 }}
    />
    <KembangApi
      name="Kembang api 4"
      from={470}
      warna="#f9f4ea"
      style={{ left: 700, top: 2640, width: 400 }}
    />
    <Tempel
      name="Gunung Batur"
      from={310}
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
      from={340}
      teks="mengawali perjalanan di tahun"
      jarak={4}
      style={{
        left: 70,
        top: 2040,
        width: 960,
        fontSize: 92,
        color: "#1d2f38",
      }}
    />
    <Gulir
      name="Angka 2"
      from={390}
      dari="2"
      ke="2"
      saat={9999}
      style={{
        left: 62,
        top: 2330,
        fontSize: 372,
        color: "#7d1523",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Gulir
      name="Angka 0"
      from={394}
      dari="0"
      ke="0"
      saat={9999}
      style={{
        left: 268,
        top: 2330,
        fontSize: 372,
        color: "#f9f4ea",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Gulir
      name="Angka 2 kedua"
      from={398}
      dari="2"
      ke="2"
      saat={9999}
      style={{
        left: 508,
        top: 2330,
        fontSize: 372,
        color: "#7d1523",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Gulir
      name="Angka 7"
      from={402}
      dari="6"
      ke="7,"
      saat={33}
      style={{
        left: 712,
        top: 2330,
        fontSize: 372,
        color: "#f9f4ea",
        fontFamily: "Yeseva One",
        lineHeight: 1,
      }}
    />
    <Stiker
      name="Berdua di Batur"
      from={375}
      src={staticFile("foto/gunung_stiker.png")}
      style={{ left: 305, top: 2680, width: 470 }}
    />
    <Ledakan
      name="Ledakan 2027"
      from={435}
      biji="Ledakan 2027"
      jumlah={44}
      jauh={760}
      style={{ left: 850, top: 2520 }}
    />
    <Coretan
      name="Kejutan gunung"
      from={405}
      d="M20 78 L6 50 M44 60 L42 20 M66 70 L90 36"
      warna="#f2c14e"
      tebal={7}
      lama={10}
      style={{ left: 800, top: 2760, width: 190 }}
    />
    <Coretan
      name="Hati gunung"
      from={450}
      d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
      warna="#f9f4ea"
      tebal={6}
      lama={14}
      style={{ left: 70, top: 2960, width: 200 }}
    />
  </>
);

const Emas: React.FC = () => (
  <>
    <Lembar
      name="Kertas emas"
      warna="#dba544"
      style={{ left: 1070, top: 1905, width: 1500, height: 2340 }}
    >
      <Pola
        name="Garis emas"
        bentuk="garis"
        warna="rgba(255,238,190,.34)"
        style={{ inset: 0 }}
      />
    </Lembar>
    <Ledakan
      name="Ledakan pura"
      from={497}
      biji="Ledakan pura"
      jumlah={34}
      jauh={700}
      style={{ left: 1450, top: 3100 }}
    />
    <Cetak
      name="Foto di pura"
      from={495}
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
      from={510}
      src={staticFile("foto/merah_stiker.png")}
      style={{ left: 1690, top: 2470, width: 450 }}
    />
    <Kalimat
      name="Kalimat 3"
      from={519}
      teks="dapat menjadi awal yang baik dan juga penuh kebahagiaan"
      jarak={4}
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
      from={570}
      warna="#f9f4ea"
      style={{ left: 1150, top: 3500, width: 270 }}
    />
    <Kamboja
      name="Kamboja emas kecil"
      from={577}
      warna="#d3c8dd"
      style={{ left: 1420, top: 3590, width: 180 }}
    />
    <Coretan
      name="Hati gaun"
      from={555}
      d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
      warna="#8d1526"
      tebal={6}
      lama={14}
      style={{ left: 1560, top: 2500, width: 170 }}
    />
    <Coretan
      name="Garis bahagia"
      from={570}
      d="M2 50 C20 38 40 60 58 46 C72 36 86 54 98 44 M12 66 C34 56 60 72 88 60"
      warna="#8d1526"
      tebal={3.2}
      lama={14}
      style={{ left: 1150, top: 2440, width: 360 }}
    />
    <Coretan
      name="Putaran emas"
      from={585}
      d="M50 52 C58 44 64 58 52 62 C34 66 30 42 48 34 C74 26 86 56 68 74 C46 94 12 76 16 44 C20 14 56 2 84 16"
      warna="#8d1526"
      tebal={6}
      lama={20}
      style={{ left: 1640, top: 3560, width: 170 }}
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
          opacity: interpolate(frame, [732, 742], [0, 0.66], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      <Sinar
        name="Sinar penutup"
        from={733}
        warna="rgba(217,164,65,.3)"
        jumlah={16}
        laju={0.9}
        style={{ left: -760, top: -340, width: 2600 }}
      />
      <Ledakan
        name="Ledakan penutup"
        from={737}
        biji="Ledakan penutup"
        jumlah={60}
        jauh={1150}
        style={{ left: 540, top: 960 }}
      />
      <Kelopak name="Kelopak jatuh" from={735} jumlah={70} />
      <Ledakan
        name="Letupan kiri"
        from={810}
        biji="Letupan kiri"
        jumlah={30}
        jauh={900}
        style={{ left: 60, top: 1750 }}
      />
      <Ledakan
        name="Letupan kanan"
        from={825}
        biji="Letupan kanan"
        jumlah={30}
        jauh={900}
        style={{ left: 1020, top: 1750 }}
      />
      <Ledakan
        name="Letupan akhir"
        from={855}
        biji="Letupan akhir"
        jumlah={40}
        jauh={1000}
        style={{ left: 540, top: 1600 }}
      />
      <Cetak
        name="Foto penutup berdua"
        from={735}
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
        name="Penutup: pita"
        from={750}
        biji="tutup"
        style={{ left: 40, top: 150, width: 1000 }}
      >
        <div style={{ background: "#7d1523", height: 188 }} />
      </Tempel>
      <Huruf
        name="Penutup: happy birthday"
        from={756}
        teks="happy birthday"
        style={{
          left: 40,
          top: 176,
          width: 1000,
          textAlign: "center",
          fontSize: 124,
          color: "#f9f4ea",
          fontFamily: "Yeseva One",
          lineHeight: 1,
        }}
      />
      <Tempel
        name="Penutup: my wife"
        from={780}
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
      <Coretan
        name="Hati penutup kiri"
        from={795}
        d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
        warna="#f2c14e"
        tebal={6}
        lama={14}
        style={{ left: 60, top: 1560, width: 190 }}
      />
      <Coretan
        name="Hati penutup kanan"
        from={801}
        d="M50 84 C8 56 4 26 26 17 C40 12 49 24 50 33 C52 22 63 11 77 18 C98 30 88 60 46 88"
        warna="#f9f4ea"
        tebal={6}
        lama={14}
        style={{ left: 830, top: 1570, width: 170 }}
      />
    </>
  );
};
