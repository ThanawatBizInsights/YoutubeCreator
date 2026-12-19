import { Composition } from "remotion";
import { BalenaEP03 } from "./BalenaEP03";
import { BalenaEP04 } from "./ep04/BalenaEP04";
import { IcedCoffeeHowTo } from "./drink/IcedCoffeeHowTo";
import { MeetYourViolin } from "./violin/MeetYourViolin";
import { IrisViolinCinematic } from "./iris/IrisViolinCinematic";
import { IrisWarmCommercial } from "./iris/IrisWarmCommercial";
import { IrisWatercolor } from "./iris/IrisWatercolor";
import { CoconutColdBrewTH } from "./coconut/CoconutColdBrewTH";
import { AD_FRAMES, CoconutColdBrewAd } from "./coconut-ad/CoconutColdBrewAd";
import { ColdBrewScience, SCIENCE_FRAMES } from "./coldbrew-science/ColdBrewScience";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Balena-EP03-Final"
        component={BalenaEP03}
        durationInFrames={762}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ showCaptions: true }}
      />
      <Composition
        id="Balena-EP03-Clean"
        component={BalenaEP03}
        durationInFrames={762}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ showCaptions: false }}
      />
      <Composition
        id="Balena-EP04-Final"
        component={BalenaEP04}
        durationInFrames={1164}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ showCaptions: true }}
      />
      <Composition
        id="Balena-EP04-Clean"
        component={BalenaEP04}
        durationInFrames={1164}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ showCaptions: false }}
      />
      <Composition
        id="Iced-Coffee-HowTo"
        component={IcedCoffeeHowTo}
        durationInFrames={1145}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Meet-Your-Violin"
        component={MeetYourViolin}
        durationInFrames={1350}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Iris-Violin-Cinematic"
        component={IrisViolinCinematic}
        durationInFrames={789}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Iris-Violin-Warm-Commercial"
        component={IrisWarmCommercial}
        durationInFrames={789}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Iris-Violin-Watercolor"
        component={IrisWatercolor}
        durationInFrames={810}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Balena-Coconut-Cold-Brew-TH"
        component={CoconutColdBrewTH}
        durationInFrames={480}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Balena-Coconut-Ad-TH-Subtitled"
        component={CoconutColdBrewAd}
        durationInFrames={AD_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitles: true }}
      />
      <Composition
        id="Balena-Coconut-Ad-TH-Clean"
        component={CoconutColdBrewAd}
        durationInFrames={AD_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitles: false }}
      />
      <Composition
        id="Balena-ColdBrew-Science-TH-Subtitled"
        component={ColdBrewScience}
        durationInFrames={SCIENCE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitles: true }}
      />
      <Composition
        id="Balena-ColdBrew-Science-TH-Clean"
        component={ColdBrewScience}
        durationInFrames={SCIENCE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ subtitles: false }}
      />
    </>
  );
};
