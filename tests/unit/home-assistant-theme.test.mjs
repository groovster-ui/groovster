import assert from 'node:assert/strict';
import test from 'node:test';
import { homeAssistantTheme } from '../../scripts/export-home-assistant.mjs';

const roles = {
  'action-bg': '#D4AF37', 'action-fg': '#0C0B09',
  'fg-default': '#F4EAD8', 'fg-muted': '#CDB892',
  'bg-page': '#0C0B09', 'bg-elevated': '#211C16',
  'bg-surface': '#16130F', 'border-subtle': '#8A6F2E'
};
const theme = { version: 1, era: 'deco', mode: 'dark', fidelity: 'standard',
  colors: Object.fromEntries(Object.entries(roles).map(([key, srgb]) => ['--ew-color-' + key, {srgb}])) };
test('native HA theme maps semantic roles and retains status colors', () => {
  const yaml = homeAssistantTheme(theme);
  assert.match(yaml, /Groovster-deco-standard-dark:\n {2}modes:\n {4}dark:/);
  assert.match(yaml, /primary-color: "#D4AF37"/);
  assert.match(yaml, /ha-card-background: "#16130F"/);
  assert.doesNotMatch(yaml, /error-color:|success-color:/);
  assert.throws(() => homeAssistantTheme({...theme, era: 'invalid:\n'}), /identity/);
  assert.throws(() => homeAssistantTheme({...theme, colors: {}}), /Missing opaque/);
});
