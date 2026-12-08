import fs from 'node:fs';
import zlib from 'node:zlib';

export function compressedSize(file) {
  const bytes = fs.readFileSync(file);
  return { bytes: bytes.length, gzip: zlib.gzipSync(bytes).length, brotli: zlib.brotliCompressSync(bytes).length };
}

export function checkSizeBaseline(bundle, baseline) {
  if (!bundle || !Number.isFinite(baseline?.bundle?.gzip) || baseline.bundle.gzip <= 0) {
    throw new Error('Missing CSS bundle or invalid committed gzip baseline');
  }
  const limit = Math.ceil(baseline.bundle.gzip * 1.2);
  return { limit, failures: bundle.gzip > limit ? [`bundle.gzip: ${bundle.gzip} exceeds 20% over baseline ${baseline.bundle.gzip} (limit ${limit})`] : [] };
}
