import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { serveFixtures } from '../helpers/fixture-server.mjs';

test('fixture server serves static assets and rejects out-of-root paths', async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-fixtures-'));
  const root = path.join(temp, 'root');
  fs.mkdirSync(path.join(root, 'demo'), { recursive: true });
  fs.writeFileSync(path.join(root, 'demo/index.html'), '<h1>demo</h1>');
  fs.writeFileSync(path.join(root, 'demo/main.css'), 'body{}');
  fs.writeFileSync(path.join(root, 'demo/font.woff2'), 'test-font');
  fs.writeFileSync(path.join(temp, 'outside.txt'), 'private');
  fs.symlinkSync(path.join(temp, 'outside.txt'), path.join(root, 'outside-link'));
  const server = await serveFixtures(root, { directoryIndex: true });
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const html = await fetch(base + '/demo/');
    assert.equal(html.status, 200);
    assert.equal(await html.text(), '<h1>demo</h1>');
    const css = await fetch(base + '/demo/main.css?cache=1');
    assert.match(css.headers.get('content-type'), /^text\/css/);
    assert.equal(await css.text(), 'body{}');
    const font = await fetch(base + '/demo/font.woff2');
    assert.equal(font.headers.get('content-type'), 'font/woff2');
    assert.equal(await font.text(), 'test-font');
    for (const name of ['/missing', '/%zz', '/%00', '/..%2foutside.txt', '/outside-link']) {
      const response = await fetch(base + name);
      assert.equal(response.status, 404, name);
      await response.text();
    }
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
