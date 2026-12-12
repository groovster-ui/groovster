# Agent-native transformation checklist

This checklist tracks the transformation specified on 2026-12-11. A merged change is not equivalent to a verified aesthetic or runtime outcome.

| Workstream | Status | Evidence / outstanding work |
| --- | --- | --- |
| Mission and product positioning | Implemented | README and skill describe artistic knowledge, not component installation. |
| Legacy reference | Partial | `legacy-web-reference` exists at `61722a82cd9151f0084b4081c1297c53270f0f50`; historical README inspected. Reproduction and deployment migration remain to be tested. |
| Architecture audit and removal | Partial | Repository tree enumerated (2,461 entries at `88e1debae7121479a5114062a5dea26afbbb5df1`); [PR #95](https://github.com/groovster-ui/groovster/pull/95) standalone core bundle excludes legacy implementations. Complete file-level artistic extraction and physical removal from main remain outstanding. |
| Canonical design architecture | Partial | `design/catalog.mjs` owns era discovery; `spec/eras`, `spec/tokens` and portable design language remain canonical inputs. Further artistic/implementation separation required. |
| All eras and dialects | Partial | [PR #96](https://github.com/groovster-ui/groovster/pull/96) expands all 17 eras and 26 dialects, including inheritance, override and prohibition rules; independently reviewed examples and fidelity calibration remain outstanding. |
| Composition intelligence | Partial | PR #96 adds shared hierarchy, rhythm, density, restraint and validation and era-specific composition direction. Actual rendered aesthetic review remains outstanding. |
| Cross-platform transfer | Partial | Existing platform guidance and Home Assistant adapter; broader platform guidance and independently verified target applications remain outstanding. |
| Agent consumption | Partial | Design-only skill and standalone bundle, compact context. OpenClaw-specific installation, independent agent evaluation, and stronger selective retrieval remain outstanding. |
| Context export | Partial | [PR #94](https://github.com/groovster-ui/groovster/pull/94): compact/standard/comprehensive profiles, direct semantic token resolution and unsupported expression reporting. True dialect override resolution and actual model token measurement remain outstanding. |
| MCP | Outstanding | Existing component-oriented MCP remains a legacy implementation. |
| Assets | Partial | Existing font metadata and asset retention guidance; independent reusable assets, licenses, provenance and placement audit remain outstanding. |
| Playground | Outstanding | Existing web demo catalog remains; artistic encyclopedia and deployment migration remain outstanding. |
| CI | Pending verification | [PR #93](https://github.com/groovster-ui/groovster/pull/93) repairs two observed CI failures; PR #95's main run 48904243816 verified compatibility, visual and integration suites but exposed outdated web-first unit-test assumptions. The legacy benchmark and documentation tests are being separated; the latest full main-branch result must still pass. |
| Controlled aesthetic evaluation | Outstanding | Existing evaluation protocol and 30-run experiment manifest are not executed benchmark results. |

## Evidence standards

- Record merged PRs and CI run URLs.
- For every removed implementation, record extracted artistic rules or the canonical source that already preserves them.
- Distinguish resolved base tokens from dialect-specific values.
- Report actual model usage and actual rendered artifacts separately from deterministic tests and estimates.
- Do not mark an entire workstream complete until its remaining requirements have been verified.
