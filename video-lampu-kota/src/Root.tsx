import { Composition } from "remotion";
import { KotaMenyala } from "./KotaMenyala";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KotaMenyala"
        component={KotaMenyala}
        durationInFrames={360}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          lebar: 0.94,
          pusatAwal: [0.5, 0.49],
          pusatAkhir: [0.5, 0.53],
        }}
      />
      <Composition
        id="KotaMenyalaVertikal"
        component={KotaMenyala}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          lebar: 0.41,
          pusatAwal: [0.72, 0.5],
          pusatAkhir: [0.5, 0.5],
        }}
      />
    </>
  );
};
