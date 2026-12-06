// Loads the website's faces (SIL OFL 1.1, see public/fonts/*-OFL.txt) before any frame renders.
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

const FACES: { family: string; file: string; weight: string; style: string }[] = [
  { family: "Cormorant Garamond", file: "fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
  { family: "Cormorant Garamond", file: "fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
  { family: "Cormorant Garamond", file: "fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
  { family: "Cormorant Garamond", file: "fonts/cormorant-garamond-latin-300-italic.woff2", weight: "300", style: "italic" },
  { family: "Inter Tight", file: "fonts/inter-tight-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
];

const handle = delayRender("Loading the website's fonts");
Promise.all(
  FACES.map(async ({ family, file, weight, style }) => {
    const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight, style });
    await face.load();
    document.fonts.add(face);
  }),
)
  .then(() => continueRender(handle))
  .catch((err) => cancelRender(err));
