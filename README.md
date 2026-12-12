# Groovster

**Artistic design intelligence for AI agents.** Groovster describes how a visual interface should look, feel and behave, independently of how it is implemented. An agent can apply the same artistic language to an existing React application, a website, a Linux desktop, a gaming frontend or a dashboard.

Groovster does not require a component library, frontend framework, runtime package, or application rewrite. Keep the target's existing components and functionality.

## Start here

- [Agent skill](skills/groovster/SKILL.md): inspect, reskin, validate and iterate.
- [Design languages](skills/groovster/design-language.json): shared principles and era-specific composition, grammar and anti-patterns.
- [Canonical era metadata](spec/eras/): artistic identity, design axes, dialects, fidelity and typography.
- [Design tokens](spec/tokens/): palette and semantic roles.
- [Platform adaptation](skills/groovster/platforms.md): translate principles into the target's native styling system.

Read the skill and only the selected era. Or, with Node 20+ and no package installation, run:

```sh
node scripts/export-design-context.mjs --era deco --fidelity standard > design.json
```

Use `--list` to discover eras, dialects, modes and fidelity bands. Select
`--profile compact` for compact JSON without the raw token trees,
`--profile standard` (default) for canonical raw tokens plus portable semantic
values, or `--profile comprehensive` for additional platform and validation
guidance. Portable semantic values are explicitly base-era/mode values; selected
dialect overrides and unsupported color expressions are not resolved.

Give the resulting design.json to your agent together with your task. For example: "Reskin this existing React application using this Art Deco design language. Preserve the current components, routes, behavior and accessibility. Use the existing theme provider. Render and inspect the result."

## Independent design core

Create a standalone, dependency-free copy with only the artistic knowledge and its consumption tools:

```sh
node scripts/pack-design-core.mjs --out ../groovster-core
cd ../groovster-core
node scripts/export-design-context.mjs --list
```

The destination must be new. The bundle is derived from canonical sources and excludes web packages, demos, component references, build tools and font binaries. It includes font names and provenance references. No package manager installation is required.

## Core architecture

| Source | Responsibility |
| --- | --- |
| spec/eras and spec/tokens | Canonical era metadata and semantic tokens |
| skills/groovster/design-language.json | Portable composition and artistic guidance |
| skills/groovster/SKILL.md | Autonomous application and verification workflow |
| design/catalog.mjs | Canonical era discovery independent of the web generator |
| scripts/pack-design-core.mjs | Standalone design-only distribution |
| scripts/design-language.mjs | Select and combine the relevant design knowledge |
| docs/design-transfer-evaluation.md | Controlled cross-platform evaluation protocol |

The core has no runtime dependencies. The legacy web workspace has its own development dependencies and tests.

## Reference implementations

The historical component library, custom elements, React wrappers, website demos, registry, web MCP and playground are optional **reference implementations**, not the product or prerequisites. They remain in the repository during migration to preserve compatibility and test coverage. The [legacy web reference branch](https://github.com/groovster-ui/groovster/tree/legacy-web-reference) preserves the pre-pivot workspace. [Legacy web documentation](docs/legacy-web.md) describes existing usage. Do not import its components unless the user explicitly requests that implementation.

## Validation

```sh
node --test tests/unit/design-language.test.mjs tests/unit/design-transfer.test.mjs
```

The existing web reference checks remain available through pnpm check. A passing build does not prove aesthetic quality. The [design transfer evaluation](docs/design-transfer-evaluation.md) compares independent agent outputs with and without Groovster, using the same tasks and model versions. No completed independent benchmark is claimed.

## License

MIT for core. Bundled fonts are OFL.
