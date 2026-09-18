import sharp from "sharp";
import { readdir, mkdir, rm } from "node:fs/promises";
import path from "node:path";

const [, , srcArg, outArg, ...rest] = process.argv;
const SRC_DIR = path.resolve(srcArg ?? "src/imports/video");
const OUT_DIR = path.resolve(outArg ?? "src/imports/video-optimized");

const strideArg = rest.find((a) => a.startsWith("--stride="));
const qualityArg = rest.find((a) => a.startsWith("--quality="));
const widthArg = rest.find((a) => a.startsWith("--width="));

const STRIDE = strideArg ? Number(strideArg.split("=")[1]) : 1; // keep every Nth frame
const WEBP_QUALITY = qualityArg ? Number(qualityArg.split("=")[1]) : 80;
const TARGET_WIDTH = widthArg ? Number(widthArg.split("=")[1]) : 1280;

async function run() {
  await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  const allFiles = (await readdir(SRC_DIR)).filter((f) => f.endsWith(".png")).sort();
  const files = allFiles.filter((_, i) => i % STRIDE === 0);

  console.log(
    `Optimizing ${files.length}/${allFiles.length} frames (stride=${STRIDE}, width=${TARGET_WIDTH}, quality=${WEBP_QUALITY}) -> ${OUT_DIR}`
  );

  let done = 0;
  for (const file of files) {
    const outName = file.replace(/\.png$/, ".webp");
    await sharp(path.join(SRC_DIR, file))
      .resize({ width: TARGET_WIDTH })
      .webp({ quality: WEBP_QUALITY, effort: 6 })
      .toFile(path.join(OUT_DIR, outName));
    done += 1;
    if (done % 40 === 0 || done === files.length) {
      console.log(`  ${done}/${files.length}`);
    }
  }

  console.log("Done.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
