import { VERSION } from '../paths.js';
import { loadEras } from '../load-spec.js';

export function pin(payload) {
  return { version: VERSION, ...payload };
}

export function eraIds() {
  return loadEras().map((e) => e.id);
}
