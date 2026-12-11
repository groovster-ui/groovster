// Deterministic experiment manifest. No fabricated model outputs or scores.
const tasks = {
  web: 'Boutique hotel homepage with booking CTA, rooms and amenities',
  cinnamon: 'Desktop theme with panel, menu, window and focus states',
  retrodeck: 'ES-DE system selector and game list with controller navigation',
  arcane: 'Container list, status and actions via supported theme surface',
  'home-assistant': 'Room dashboard with temperatures, lights, alerts and mobile layout'
};
const runs = [];
for (let model = 1; model <= 3; model++) {
  for (const [target, task] of Object.entries(tasks)) {
    const arms = (model + Object.keys(tasks).indexOf(target)) % 2
      ? ['control', 'groovster'] : ['groovster', 'control'];
    for (const arm of arms) runs.push({
      id: `model-${model}-${target}-${arm}`, modelSlot: model,
      target, arm, prompt: `Create an Art Deco, standard-fidelity implementation: ${task}. Supply source, screenshots, validation and installation instructions.`,
      context: arm === 'groovster' ? ['skills/groovster/design-language.json#common', 'skills/groovster/design-language.json#eras/deco', 'skills/groovster/platforms.md'] : [],
      modelVersion: null, targetVersion: null, inputTokens: null, outputTokens: null,
      elapsedSeconds: null, artifacts: [], reviewerScores: [], status: 'not-run'
    });
  }
}
if (runs.length !== 30 || new Set(runs.map(r => r.id)).size !== 30) throw new Error('Invalid matrix');
console.log(JSON.stringify({version: 1, protocol: 'docs/design-transfer-evaluation.md', runs}, null, 2));
