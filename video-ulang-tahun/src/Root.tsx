import { loadFont } from "@remotion/fonts";
import { Composition, staticFile } from "remotion";
import { UlangTahun } from "./UlangTahun";
import { UlangTahunEnergik } from "./UlangTahunEnergik";

loadFont({
  family: "Yeseva One",
  url: staticFile("font/yeseva-one-latin-400-normal.woff2"),
});
loadFont({
  family: "Mansalva",
  url: staticFile("font/mansalva-latin-400-normal.woff2"),
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UlangTahun"
        component={UlangTahun}
        durationInFrames={840}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="UlangTahunEnergik"
        component={UlangTahunEnergik}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
