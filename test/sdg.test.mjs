import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const module = new WebAssembly.Module(readFileSync(new URL("../build/sdg.wasm", import.meta.url)));

function run(event) {
  const { memory, alloc, run } = new WebAssembly.Instance(module).exports;
  const input = new TextEncoder().encode(JSON.stringify({ event: { title: "", description: "", type: "Event", ...event }, api: 1, later: [1, { a: null }] }));
  const at = alloc(input.length);
  new Uint8Array(memory.buffer).set(input, at);
  const out = BigInt.asUintN(64, run(at, input.length));
  const bytes = new Uint8Array(memory.buffer, Number(out >> 32n), Number(out & 0xffffffffn));
  return JSON.parse(new TextDecoder().decode(bytes));
}
const goals = (event) => (run(event)?.tags ?? []).map((t) => t.id);

test("needs nothing from outside and carries its manifest", () => {
  assert.deepEqual(WebAssembly.Module.imports(module), []);
  const [m] = WebAssembly.Module.customSections(module, "happenings");
  assert.match(new TextDecoder().decode(m), /name = "sdg-check"/);
});

test("a title is enough", () => {
  const note = run({ title: "Repair-Café im Hof", description: "Bringt mit, was kaputt ist.", type: "SocialEvent" });
  assert.deepEqual(note.tags, [{ id: "sdg:12", label: "12 Nachhaltiger Konsum" }]);
  assert.equal(note.text, "Thema: Ziel 12 Nachhaltiger Konsum. Erkannt an: repair");
  assert.deepEqual(goals({ title: "Großer KLEIDERTAUSCH!" }), ["sdg:12"]);
});

test("several goals, the strongest first", () => {
  const e = { title: "Klimaschutz im Quartier", description: "Vortrag zu Klimawandel, Balkonkraftwerk und Photovoltaik" };
  assert.deepEqual(goals(e), ["sdg:13", "sdg:7"]);
});

test("a word in passing is not enough, and nothing is guessed", () => {
  for (const e of [
    { title: "Lotte Fluss & Band", description: "Danach Flohmarkt" },
    { title: "Techno im Keller", description: "" },
    { title: "Lesung", description: "" },
    { title: "Konzert in der Solawiese" , description: "\"Zitat\" \\ \n 🎷" },
    { title: "" },
  ]) assert.equal(run(e), null, e.title);
});

test("long texts are fine", () => {
  assert.equal(run({ title: "x", description: "lang und länger ".repeat(5000) }), null);
});
