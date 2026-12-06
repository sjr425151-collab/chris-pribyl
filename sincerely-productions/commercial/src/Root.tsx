import "./fonts";
import { Composition } from "remotion";
import { Film, type FilmProps } from "./film/Film";
import { DURATION, FPS } from "./film/timing";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Sincerely"
    component={Film}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={{ audio: "none" } satisfies FilmProps}
  />
);
