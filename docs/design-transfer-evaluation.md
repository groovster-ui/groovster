# Controlled cross-platform evaluation

Run three independent model/agent configurations across five targets, with and without the portable Groovster design contract (30 runs). Start each in a clean workspace and fresh context, pin model version, target version, task prompt, budget and tools. Randomize treatment order and keep evaluators blind. No existing Groovster demo screenshots or source may be used in either arm. Treatment receives the common rules and Art Deco entry plus platform workflow; control receives only task and target documentation. Record all supplied context and tokens. Do not allow network discovery of Groovster by controls.

Tasks:
- web: boutique hotel homepage with booking CTA, rooms and amenities.
- cinnamon: desktop theme with panel, menu, window and focus states.
- retrodeck: ES-DE system selector and game list with controller navigation.
- arcane: container list, status and start/stop controls via supported theme surface.
- home-assistant: room dashboard with temperatures, lighting, alerts and mobile layout.

All tasks use Art Deco, standard fidelity, fixed representative data and a target-compatible implementation. Require source, screenshot(s), installation instructions, rollback instructions where applicable, and a record of unsupported features. A screenshot mockup alone is not a working theme. Use an isolated target environment, never a production home system.

Score blind outputs on 1–5 scales: artistic authenticity, composition/attractiveness, consistency, usability, implementation completeness. 1 = major failures, 3 = recognizable and usable but uneven, 5 = coherent, polished and verified. Record independent reviewer scores before adjudication; mark missing evidence unscored, not zero. Record accessibility failures separately. Compare paired treatment/control results by model and target, token totals, elapsed time and implementation effort. Report all failures and uncertainty; do not claim causality beyond this controlled setup.

Run manifest generator: node scripts/design-transfer-eval.mjs > transfer-plan.json. It only generates a plan; it does not invoke models or score outputs. Record actual results separately. Repeat across eras before generalizing.

## Execute and report

```sh
node scripts/design-transfer-eval.mjs > transfer-plan.json
node scripts/prepare-design-transfer.mjs --plan transfer-plan.json --out transfer-runs
node scripts/report-design-transfer.mjs --dir transfer-runs > transfer-report.json
```

The preparation command creates 30 separate prompt packets and result templates. Give each agent only its prompt and the pinned target documentation and fixture data, not the experiment directory or other arms. Run agents in separate clean workspaces. Copy their actual artifacts into a separate evidence directory, assign opaque review IDs, remove treatment identifiers from reviewer packets, and collect scores independently. After review, enter the scores and evidence paths in each result.json. Set status to completed only for a verified implementation, failed for unsuccessful attempts, and leave not-run for work not attempted. Record the actual model and target version. The report refuses completed entries without artifact references, mismatched versions in pairs and invalid scores; it does not verify artifact content or run models. Missing measurements remain null.
