import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

test("classic world map catalog and procedural layout index stay in sync", async () => {
  const [catalog, layoutIndex] = await Promise.all([
    readJson("../map/maps.json"),
    readJson("../map/procedural-maps.json")
  ]);
  const names = catalog.map(entry => entry.name);
  const layouts = Object.keys(layoutIndex.maps ?? {});

  assert.equal(catalog.length, 52, "expected the 52-map classic catalog");
  assert.equal(new Set(names).size, names.length, "map names must be unique");
  assert.deepEqual([...layouts].sort(), [...names].sort(), "every catalog map needs exactly one layout");
  assert.equal(layoutIndex.source, "procedural-classic-map-layouts");

  for (const entry of catalog) {
    assert.match(entry.name, /^\d+-\d+$/);
    assert.ok(Number.isInteger(entry.n) && entry.n > 0, `invalid map number for ${entry.name}`);
    assert.ok(Number.isInteger(entry.level) && entry.level > 0, `invalid level for ${entry.name}`);

    const layout = layoutIndex.maps[entry.name];
    assert.equal(layout.name, entry.name);
    assert.equal(layout.mapId, entry.n);
    assert.ok(Number.isFinite(layout.pxW) && layout.pxW > 0, `invalid width for ${entry.name}`);
    assert.ok(Number.isFinite(layout.pxH) && layout.pxH > 0, `invalid height for ${entry.name}`);
    assert.ok(["islands.json", "maps52/islands.json"].includes(layout.islandDbFile));
    assert.ok(Array.isArray(layout.islands) && layout.islands.length > 0, `missing island records for ${entry.name}`);
    assert.ok(Array.isArray(layout.editorVisuals) && layout.editorVisuals.length > 0, `missing island visuals for ${entry.name}`);

    for (const island of layout.islands) {
      assert.ok(Number.isFinite(island.x) && island.x >= 0 && island.x <= layout.pxW, `island X outside ${entry.name}`);
      assert.ok(Number.isFinite(island.y) && island.y >= 0 && island.y <= layout.pxH, `island Y outside ${entry.name}`);
    }
  }
});

test("both island mask databases contain valid 16 by 16 masks", async () => {
  for (const path of ["../map/islands.json", "../map/maps52/islands.json"]) {
    const database = await readJson(path);
    assert.equal(database.source, "procedural-island-fallback-masks");
    assert.ok(database.islands && typeof database.islands === "object");

    for (const [id, island] of Object.entries(database.islands)) {
      assert.equal(island.rows, 16, `island ${id} must have 16 rows`);
      assert.equal(island.cols, 16, `island ${id} must have 16 columns`);
      assert.equal(island.mask.length, 16, `island ${id} mask row count mismatch`);
      for (const row of island.mask) {
        assert.equal(row.length, 16, `island ${id} mask column count mismatch`);
        assert.match(row, /^[01]{16}$/, `island ${id} mask contains invalid cells`);
      }
    }
  }
});
