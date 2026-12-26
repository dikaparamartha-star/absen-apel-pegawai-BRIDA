import { Audio } from "@remotion/media";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import { FRAG, VERT } from "./shader";

export type KotaMenyalaProps = {
  // Jendela kamera pada foto (0..1): lebar, dan posisi pusat awal/akhir
  readonly lebar: number;
  readonly pusatAwal: [number, number];
  readonly pusatAkhir: [number, number];
};

const RASIO_FOTO = 2212 / 1659;
const TEKSTUR = [
  ["uBase", "dasar.jpg"],
  ["uLights", "lampu.png"],
  ["uGlow", "glow.jpg"],
  ["uData", "data.png"],
] as const;

// Kilat: detik mulai, kekuatan, posisi di foto. Suara guntur di
// scripts/buat_suara.py mengikuti waktu ini.
const KILAT = [
  { t: 6.3, a: 0.75, x: 0.24, y: 0.45 },
  { t: 9.0, a: 0.5, x: 0.52, y: 0.4 },
];

const muatGambar = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

const buatGl = async (canvas: HTMLCanvasElement) => {
  const gambar = await Promise.all(
    TEKSTUR.map(([, f]) => muatGambar(staticFile(f))),
  );
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) throw new Error("WebGL2 tidak tersedia");
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader gagal");
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(prog) ?? "program gagal");
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  TEKSTUR.forEach(([name], i) => {
    const filter = name === "uData" ? gl.NEAREST : gl.LINEAR;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      gambar[i],
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
  return { gl, prog };
};

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const KotaMenyala: React.FC<KotaMenyalaProps> = ({
  lebar,
  pusatAwal,
  pusatAkhir,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [ctx, setCtx] = useState<Awaited<ReturnType<typeof buatGl>> | null>(
    null,
  );
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Memuat tekstur"));

  useEffect(() => {
    buatGl(ref.current!).then(setCtx).catch(cancelRender);
  }, [cancelRender]);

  useLayoutEffect(() => {
    if (!ctx) return;
    const { gl, prog } = ctx;
    const t = frame / fps;
    const akhir = durationInFrames / fps;
    const u = (n: string) => gl.getUniformLocation(prog, n);

    const gerak = interpolate(t, [0, akhir], [0, 1], {
      easing: Easing.bezier(0.3, 0, 0.6, 1),
    });
    const kilat = KILAT.map(({ t: t0, a }) => {
      const d = t - t0;
      // Naik lembut lalu meredup perlahan, tanpa kedipan keras
      return (
        a *
        interpolate(d, [0, 0.14, 0.34, 0.5, 1.3], [0, 1, 0.45, 0.65, 0], clamp)
      );
    });
    const i = kilat[1] > kilat[0] ? 1 : 0;

    gl.viewport(0, 0, width, height);
    gl.uniform2f(u("uCrop"), lebar, (lebar * RASIO_FOTO * height) / width);
    gl.uniform2f(
      u("uCenter"),
      interpolate(gerak, [0, 1], [pusatAwal[0], pusatAkhir[0]]),
      interpolate(gerak, [0, 1], [pusatAwal[1], pusatAkhir[1]]),
    );
    gl.uniform1f(u("uDolly"), gerak * 0.42);
    gl.uniform1f(u("uTime"), t);
    gl.uniform1f(
      u("uLit"),
      interpolate(t, [1.1, 5.6], [0, 1], {
        ...clamp,
        easing: Easing.bezier(0.45, 0, 0.55, 1),
      }),
    );
    gl.uniform1f(u("uFlash"), kilat[i]);
    gl.uniform2f(u("uFlashPos"), KILAT[i].x, KILAT[i].y);
    gl.uniform1f(
      u("uFade"),
      interpolate(t, [0, 0.9, akhir - 0.9, akhir - 0.05], [0, 1, 1, 0], clamp),
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
    continueRender(handle);
  }, [
    ctx,
    frame,
    fps,
    width,
    height,
    durationInFrames,
    lebar,
    pusatAwal,
    pusatAkhir,
    handle,
    continueRender,
  ]);

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <canvas ref={ref} width={width} height={height} />
      <Audio src={staticFile("suasana.wav")} />
    </AbsoluteFill>
  );
};
