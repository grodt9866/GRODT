// Copy the pdf.js files the plan viewer loads at runtime into public/pdfjs/ (git-ignored):
// fonts for PDFs that don't embed them, and decoders for scanned sheets (JBIG2, JPEG 2000).
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve("node_modules/pdfjs-dist");
const OUT = path.resolve("public/pdfjs");
mkdirSync(path.join(OUT, "wasm"), { recursive: true });
cpSync(path.join(SRC, "standard_fonts"), path.join(OUT, "standard_fonts"), { recursive: true });
for (const f of readdirSync(path.join(SRC, "wasm"))) {
  if (/^(jbig2|openjpeg|qcms)/.test(f) || f.startsWith("LICENSE")) cpSync(path.join(SRC, "wasm", f), path.join(OUT, "wasm", f));
}
cpSync(path.join(SRC, "LICENSE"), path.join(OUT, "LICENSE"));
