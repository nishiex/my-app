const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const ffmpeg = require("ffmpeg-static");

const sourceDir = path.resolve(__dirname, "../public/images/videos");
const outputDir = path.resolve(__dirname, "../.webm-optimized");

if (!ffmpeg || !fs.existsSync(ffmpeg)) {
  throw new Error("ffmpeg-static did not provide a usable FFmpeg binary.");
}
fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const files = fs.readdirSync(sourceDir)
  .filter((file) => file.toLowerCase().endsWith(".webm"))
  .sort();

for (const file of files) {
  const input = path.join(sourceDir, file);
  const output = path.join(outputDir, file);
  const result = spawnSync(ffmpeg, [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-i",
    input,
    "-vf",
    "scale=if(gt(iw\\,ih)\\,1280\\,-2):if(gt(iw\\,ih)\\,-2\\,1280)",
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "34",
    "-b:v",
    "900k",
    "-maxrate",
    "1100k",
    "-bufsize",
    "2200k",
    "-deadline",
    "good",
    "-cpu-used",
    "4",
    "-row-mt",
    "1",
    "-c:a",
    "libopus",
    "-b:a",
    "96k",
    "-map_metadata",
    "-1",
    output,
  ], { stdio: "inherit" });

  if (result.status !== 0) throw new Error(`FFmpeg failed for ${file}.`);

  const sourceBytes = fs.statSync(input).size;
  const outputBytes = fs.statSync(output).size;
  const reduction = ((1 - outputBytes / sourceBytes) * 100).toFixed(1);
  console.log(`${file}: ${(sourceBytes / 1048576).toFixed(2)} MB -> ${(outputBytes / 1048576).toFixed(2)} MB (${reduction}% smaller)`);
}

