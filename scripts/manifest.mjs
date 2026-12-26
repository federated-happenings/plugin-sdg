// Puts the manifest into the module, so that a plugin is one file: a custom section named
// "happenings". Usage: node manifest.mjs manifest.toml plugin.wasm
import { readFileSync, writeFileSync } from "node:fs";

const [, , manifest, module] = process.argv;
const number = (n) => {
  const out = [];
  do {
    out.push((n & 127) | (n > 127 ? 128 : 0));
    n >>= 7;
  } while (n);
  return Buffer.from(out);
};
const name = Buffer.from("happenings");
const body = Buffer.concat([number(name.length), name, readFileSync(manifest)]);
writeFileSync(module, Buffer.concat([readFileSync(module), Buffer.from([0]), number(body.length), body]));
