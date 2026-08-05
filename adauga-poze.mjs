#!/usr/bin/env node
/**
 * Procesează fotografii noi pentru site-ul River Park Events.
 *
 * Utilizare:
 *   1. Pune fotografiile (jpg/jpeg/png) în folderul `poze-noi/`
 *   2. Rulează:  node adauga-poze.mjs
 *
 * Scriptul:
 *   - redimensionează la maximum 1600px pe latura mare (suficient pentru web,
 *     inclusiv ecrane retina, fără să umfle pagina)
 *   - salvează JPEG optimizat + WebP, în rădăcina proiectului
 *   - normalizează numele fișierului (fără diacritice/spații)
 *   - afișează la final markup-ul <picture> gata de lipit în galerie
 *
 * Nu suprascrie nimic: dacă un nume există deja, adaugă un sufix numeric.
 */

import { readdirSync, existsSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const SRC_DIR = "poze-noi";
const MAX_EDGE = 1600;
const JPEG_QUALITY = 84;
const WEBP_QUALITY = 82;

const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")   // scoate diacriticele
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

if (!existsSync(SRC_DIR)) {
  mkdirSync(SRC_DIR);
  console.log(`Am creat folderul "${SRC_DIR}/".`);
  console.log("Pune fotografiile acolo și rulează din nou scriptul.");
  process.exit(0);
}

const files = readdirSync(SRC_DIR).filter((f) => /\.(jpe?g|png)$/i.test(f));

if (files.length === 0) {
  console.log(`Folderul "${SRC_DIR}/" e gol.`);
  console.log("Pune acolo fotografiile (.jpg / .jpeg / .png) și rulează din nou.");
  process.exit(0);
}

console.log(`Am găsit ${files.length} fotografii. Procesez...\n`);

const sharp = (args) =>
  execFileSync("npx", ["--yes", "sharp-cli", ...args], {
    stdio: ["ignore", "pipe", "pipe"],
    shell: process.platform === "win32",
  });

const results = [];

for (const file of files) {
  const base = slug(path.basename(file, path.extname(file)));
  let name = base.startsWith("photo-") ? base : `photo-${base}`;

  // nu suprascriem fișiere existente
  let n = 2;
  while (existsSync(`${name}.jpg`) || existsSync(`${name}.webp`)) {
    name = `${(base.startsWith("photo-") ? base : `photo-${base}`)}-${n++}`;
  }

  const src = path.join(SRC_DIR, file);

  try {
    // JPEG optimizat, redimensionat proporțional (fără mărire peste original)
    sharp(["-i", src, "-o", ".", "-f", "jpeg", "-q", String(JPEG_QUALITY),
           "resize", String(MAX_EDGE), "--withoutEnlargement", "--fit", "inside"]);
    sharp(["-i", src, "-o", ".", "-f", "webp", "-q", String(WEBP_QUALITY),
           "resize", String(MAX_EDGE), "--withoutEnlargement", "--fit", "inside"]);

    // sharp-cli păstrează numele sursei; redenumim la numele nostru normalizat
    const producedJpg = path.basename(file, path.extname(file)) + ".jpeg";
    const producedWebp = path.basename(file, path.extname(file)) + ".webp";
    const { renameSync } = await import("node:fs");
    if (existsSync(producedJpg)) renameSync(producedJpg, `${name}.jpg`);
    if (existsSync(producedWebp)) renameSync(producedWebp, `${name}.webp`);

    const kbJpg = (statSync(`${name}.jpg`).size / 1024).toFixed(0);
    const kbWebp = (statSync(`${name}.webp`).size / 1024).toFixed(0);
    console.log(`  ✓ ${file}\n      → ${name}.jpg (${kbJpg} KB) + ${name}.webp (${kbWebp} KB)`);
    results.push(name);
  } catch (err) {
    console.error(`  ✗ ${file} — eroare la procesare:`);
    console.error(`    ${String(err.stderr || err.message).trim().split("\n")[0]}`);
  }
}

if (results.length === 0) {
  console.log("\nNicio fotografie procesată cu succes.");
  process.exit(1);
}

console.log(`\n${"─".repeat(72)}`);
console.log("Lipește blocurile de mai jos în index.html, în <div class=\"gallery-grid ...\">");
console.log("Înlocuiește textul din alt= cu o descriere reală a fiecărei fotografii —");
console.log("contează pentru accesibilitate și pentru Google.");
console.log(`${"─".repeat(72)}\n`);

for (const name of results) {
  console.log(`      <button type="button" aria-label="Vezi imagine mărită">
        <picture>
          <source srcset="${name}.webp" type="image/webp">
          <img src="${name}.jpg" alt="DESCRIE AICI - River Park Events" loading="lazy" decoding="async">
        </picture>
      </button>`);
}

console.log(`\nGata. Galeria se aranjează singură pe oricâte fotografii adaugi.`);
console.log(`Lightbox-ul le preia automat, nu trebuie modificat script.js.`);
