const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const chunkSize = 256 * 1024;
const wasmSourceDirectory = path.join(
  __dirname,
  "..",
  "node_modules",
  "@jsquash",
  "avif",
  "codec",
  "enc",
);
const outputDirectory = path.join(__dirname, "..", "dist", "avif-wasm");

if (fs.existsSync(outputDirectory)) {
  fs.rmSync(outputDirectory, { recursive: true, force: true });
}
fs.mkdirSync(outputDirectory, { recursive: true });

const manifest = {};
for (const wasmName of ["avif_enc.wasm", "avif_enc_mt.wasm"]) {
  const wasmBytes = fs.readFileSync(path.join(wasmSourceDirectory, wasmName));
  const chunks = [];

  for (let offset = 0, index = 0; offset < wasmBytes.length; offset += chunkSize, index += 1) {
    const bytes = wasmBytes.subarray(offset, Math.min(offset + chunkSize, wasmBytes.length));
    const hash = crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    const file = `${wasmName.replace(".wasm", "")}.${hash}.${index}.bin`;

    fs.writeFileSync(path.join(outputDirectory, file), bytes);
    chunks.push({ file, size: bytes.length });
  }

  manifest[wasmName] = { byteLength: wasmBytes.length, chunks };
}

fs.writeFileSync(
  path.join(outputDirectory, "manifest.json"),
  JSON.stringify(manifest),
);
