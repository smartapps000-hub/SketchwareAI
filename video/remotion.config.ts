// Remotion CLI settings for the Sketchware AI video engine.
// REMOTION_BROWSER: path to a Chrome / Chromium binary. Unset = Remotion downloads its own
// headless shell on first render (what a PC does). In the cloud session it is set by render.sh.
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setPixelFormat("yuv420p");
// bt709 = limited-range yuv420p tagged BT.709 (JPEG frames otherwise come out as full-range yuvj420p)
Config.setColorSpace("bt709");
Config.setCodec("h264");
Config.setCrf(15);
Config.setConcurrency(process.env.REMOTION_CONCURRENCY ? Number(process.env.REMOTION_CONCURRENCY) : null);
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
