import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = async path => readFile(new URL(path, import.meta.url), "utf8");

test("local playground is opt-in and does not attach a live transport", async () => {
  const source = await read("./local-playground.js");
  assert.match(source, /params\.get\("local"\)\s*===\s*"1"/);
  assert.match(source, /import\("\/game\/local-combat-engine\.js"\)/);
  assert.doesNotMatch(source, /attachTransport\s*\(/);
  assert.match(source, /SUNUCUYA BAĞLI DEĞİL/);
});

test("local playground exposes movement, combat, loot, repair and map controls", async () => {
  const source = await read("./local-playground.js");
  for (const id of ["lp-world","lp-attack","lp-target","lp-loot","lp-repair","lp-map-select","lp-transfer","lp-close"]) {
    assert.ok(source.includes('id="'+id+'"'), "missing local control "+id);
  }
  for (const key of ["arrowup","arrowdown","arrowleft","arrowright"]) assert.ok(source.includes(key));
  assert.match(source, /pointerdown/);
  assert.match(source, /pointermove/);
});
