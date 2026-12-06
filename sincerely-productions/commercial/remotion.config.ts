/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Master encode settings adapted from Spotlight's peak-retail-film workspace.
// Frames stay lossless (PNG): JPEG would strip the film grain that dithers the dark grade.
Config.setVideoImageFormat("png");

// The master encode, so `npx remotion render Sincerely <file>` reproduces the
// delivered MP4. Flags given on the command line still override these.
Config.setCodec("h264");
// CRF 14: an upload master (about 10 Mbps here). Instagram re-encodes every upload, and the
// dark gradients of the grade and end card hold up far better from a richer source.
Config.setCrf(14);
Config.setX264Preset("slow");
Config.setColorSpace("bt709");
Config.setAudioBitrate("320k");

// Two x264 options the CLI does not expose. Both apply only where Remotion
// encodes with libx264:
// - refs=4 keeps 1080×1920 at 30 fps within H.264 level 4.0 (same macroblock count as
//   1920×1080). The `slow` preset would use 5 refs, which needs level 5.0 and fails some
//   players and ad-platform specs.
// - aq-mode=3 biases bits towards dark, flat areas, so the gradients keep their
//   dither instead of stepping into bands.
Config.overrideFfmpegCommand(({ args }) => {
  const at = args.indexOf("libx264");
  return at < 0
    ? args
    : [...args.slice(0, at + 1), "-refs", "4", "-x264-params", "aq-mode=3", ...args.slice(at + 1)];
});
