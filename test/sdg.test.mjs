import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const module = new WebAssembly.Module(readFileSync(new URL("../build/sdg.wasm", import.meta.url)));

function run(event, more = {}) {
  const { memory, alloc, run } = new WebAssembly.Instance(module).exports;
  const input = new TextEncoder().encode(JSON.stringify({ event: { title: "", description: "", type: "Event", ...event }, api: 1, ...more, later: [1, { a: null }] }));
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
  const manifest = new TextDecoder().decode(m);
  assert.match(manifest, /name = "sdg-check"/);
  for (let n = 1; n <= 17; n++) assert.match(manifest, new RegExp(`^ziel${n} = "M`, "m"));
});

test("a title is enough", () => {
  const note = run({ title: "Repair-Café im Hof", description: "Bringt mit, was kaputt ist.", type: "SocialEvent" });
  assert.deepEqual(note.tags, [{ id: "sdg:12", label: "12 Nachhaltiger Konsum" }]);
  assert.equal(note.text, "Thema: Ziel 12 Nachhaltiger Konsum. Erkannt an: repair");
  assert.deepEqual(note.badge, { icon: "ziel12", text: "Weniger wegwerfen" });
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

const cafe = { title: "Repair-Café im Hof", description: "Bringt mit, was kaputt ist." };
const said = (answer) => run(cafe, { model: true, answer });

test("asks the model about every event if there is one", () => {
  for (const title of ["Repair-Café", "Techno im Keller"]) assert.deepEqual(run({ title }, { model: true }), { ask: true });
  assert.deepEqual(goals(cafe), ["sdg:12"]);
});

test("says what the model says", () => {
  const note = said({ goals: [12, 4], reason: "Hier wird \"Kaputtes\" repariert." });
  assert.deepEqual(note.tags.map((t) => t.id), ["sdg:12", "sdg:4"]);
  assert.equal(note.text, 'Thema: Ziel 12 Nachhaltiger Konsum, 4 Hochwertige Bildung. Hier wird "Kaputtes" repariert.');
  assert.deepEqual(note.badge, { icon: "ziel12", text: "Weniger wegwerfen" });
  assert.equal(said({ goals: [], reason: "" }), null);
});

test("does not trust the model", () => {
  assert.equal(said({ goals: [0, 18, -3, 99999999999], reason: "x" }), null);
  assert.deepEqual(said({ goals: [4, 4, 99, 7, 1], reason: "" }).tags.map((t) => t.id), ["sdg:4", "sdg:7"]);
  const long = said({ goals: [16, 9], reason: "Ein langer Satz über vieles. ".repeat(40) }).text;
  assert.ok(long.length <= 280 && long.endsWith("…"), long);
  for (const odd of [{}, { goals: null }, { goals: "zwölf" }, { goals: ["12"] }, { goals: [12.5] }, { goals: [[12]] }, { goals: [12], reason: null }, { goals: [12], reason: 7 }, { goals: { a: 1 } }]) {
    const note = said(odd);
    assert.ok(note === null || note.tags.length > 0, JSON.stringify(odd));
  }
});

test("badges fit", () => {
  for (let n = 1; n <= 17; n++) {
    const { badge } = said({ goals: [n], reason: "" });
    assert.ok(badge.text.length > 0 && badge.text.length <= 20, badge.text);
  }
});
