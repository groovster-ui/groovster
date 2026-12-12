import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../../tools/gen/src/era-catalog.js';
import { loadDesignLanguages, selectDesignLanguage } from '../../scripts/design-language.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const catalog = loadEraCatalog(root);
test('portable design languages cover canonical eras, bands and dialects', () => {
  const source = loadDesignLanguages(root, catalog);
  for (const era of catalog) {
    for (const band of era.fidelity.bands) {
      for (const dialect of [undefined, ...(era.dialects ?? []).map(d => d.id)]) {
        const result = selectDesignLanguage(source, era, { dialect, fidelity: band.id });
        assert.equal(result.fidelity.description, band.description);
        assert.equal(result.dialect?.id, dialect);
        assert.ok(result.guidance.artDirection.historicalCharacter && result.guidance.artDirection.composition);
        if (dialect) {
          assert.deepEqual(result.dialect.guidance, source.dialects[era.id][dialect]);
          assert.ok(result.dialect.guidance.inherits && result.dialect.guidance.overrides && result.dialect.guidance.prohibits);
        }
        assert.deepEqual(result.axes, era.axes);
        assert.deepEqual(result.neverDo, era.neverDo);
        assert.ok(result.guidance.good && result.guidance.bad);
        assert.equal(result.guidance, source.eras[era.id]);
      }
    }
  }
});
test('rejects mismatched catalogs and invalid selections', () => {
  assert.throws(() => loadDesignLanguages(root, catalog.slice(1)), /coverage mismatch/);
  const source = loadDesignLanguages(root, catalog);
  assert.throws(() => selectDesignLanguage(source, catalog[0], { fidelity: 'invalid' }), /Invalid/);
  assert.throws(() => selectDesignLanguage(source, catalog[0], { fidelity: catalog[0].fidelity.bands[0].id, dialect: 'invalid' }), /Invalid/);
});
