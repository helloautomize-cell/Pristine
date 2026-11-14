import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "resources", "images");
const OUT = path.join(ROOT, "public", "images");
const BRAND_OUT = path.join(ROOT, "public", "brand");
const MAX_EDGE = 2400;
const JPEG_Q = 85;

sharp.cache(false);

function* walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) yield* walk(p);
    else yield p;
  }
}

function* walkMd(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) yield* walkMd(p);
    else if (name.endsWith(".md")) yield p;
  }
}

/** Collect image path -> alt text from content frontmatter (image + imageAlt keys). */
function collectAltText() {
  const alt = {};
  const imgRe = /^image:\s*"(\/images\/[^"]+)"/m;
  const altRe = /^imageAlt:\s*"([^"]+)"/m;
  const nestedRe = /"(\/images\/[^"]+)"/g;
  for (const file of walkMd(path.join(ROOT, "resources", "content"))) {
    const text = fs.readFileSync(file, "utf8");
    const img = imgRe.exec(text)?.[1];
    const altText = altRe.exec(text)?.[1];
    if (img && altText) alt[img] = altText;
    for (const block of text.split("images:").slice(1)) {
      const head = block.split(/\n\S/)[0];
      for (const m of head.matchAll(nestedRe)) {
        if (!(m[1] in alt)) alt[m[1]] = "";
      }
    }
  }
  return alt;
}

const isCutout = (file) => file.includes("-cutout");

async function main() {
  let inBytes = 0;
  let outBytes = 0;
  const results = [];

  for (const file of walk(SRC)) {
    const rel = path.relative(SRC, file);
    const ext = path.extname(file).toLowerCase();
    inBytes += fs.statSync(file).size;

    if (rel.startsWith("brand" + path.sep)) {
      const dest = path.join(BRAND_OUT, path.basename(file));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(file, dest);
      outBytes += fs.statSync(dest).size;
      results.push(`${rel} -> public/brand/${path.basename(file)} (copy)`);
      continue;
    }

    const dest = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });

    if (ext === ".jpg" || ext === ".jpeg" || ext === ".webp") {
      const img = sharp(file).rotate().resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      });
      const jpgOut = dest.replace(/\.(jpe?g|webp)$/i, ".jpg");
      await img.jpeg({ quality: JPEG_Q, progressive: true, mozjpeg: true }).toFile(jpgOut);
      outBytes += fs.statSync(jpgOut).size;
      results.push(`${rel} -> ${path.relative(ROOT, jpgOut)}`);
    } else if (ext === ".png") {
      const img = sharp(file).rotate().resize({
        width: MAX_EDGE,
        height: MAX_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      });
      if (isCutout(file)) {
        await img.png({ compressionLevel: 9 }).toFile(dest);
        const webpOut = dest.replace(/\.png$/i, ".webp");
        await sharp(dest).webp({ quality: 90, alphaQuality: 95, effort: 4 }).toFile(webpOut);
        outBytes += fs.statSync(webpOut).size;
      } else {
        await img.png({ compressionLevel: 9 }).toFile(dest);
      }
      outBytes += fs.statSync(dest).size;
      results.push(`${rel} -> ${path.relative(ROOT, dest)}${isCutout(file) ? " (+ webp)" : ""}`);
    } else {
      fs.copyFileSync(file, dest);
      outBytes += fs.statSync(dest).size;
      results.push(`${rel} -> ${path.relative(ROOT, dest)} (copy)`);
    }
  }

  const alt = collectAltText();
  const known = {};
  for (const r of results) {
    const m = /-> public\/images\/(.+) /.exec(r + " ");
    if (m) known["/images/" + m[1].replace(/\\/g, "/")] = true;
  }
  for (const key of Object.keys(alt)) {
    const fileKey = key.replace(/\.(jpe?g|png|webp)$/i, (e) => e.toLowerCase());
    if (!known[fileKey] && !known[key]) {
      // referenced but possibly renamed by conversion; keep anyway
    }
  }
  fs.writeFileSync(path.join(OUT, "alt-text.json"), JSON.stringify(alt, null, 2) + "\n");

  results.forEach((r) => console.log(r));
  console.log(
    `\nTotal: ${(inBytes / 1e6).toFixed(1)} MB in -> ${(outBytes / 1e6).toFixed(1)} MB out (${Math.round((outBytes / inBytes) * 100)}%)`,
  );
  console.log(`alt-text.json: ${Object.keys(alt).length} entries`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
