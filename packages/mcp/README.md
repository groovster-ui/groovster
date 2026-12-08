# @groovster/mcp

MCP server for Era Widgets. Compact replies by default (`detail: "full"` for more).

## Tools

| Tool | Default return |
|---|---|
| `recommend` | era, fidelity, and a recipe brief: sections, components, layout, a11y, and hero HTML unless the page is whisper |
| `get_component` | HTML snippet + CSS import + one a11y note |
| `list_components` | ids only, or one HTML snippet when `query` is set |
| `find_recipe` | ranked recipes; only the first hit includes the brief |
| `validate` | `pass` + exact `change X to Y` fixes. `recipe` checks required widgets and one h1 |
| `list_eras` | id, oneLiner, fidelity bands (`whisper\|standard\|costume`; costume default), bestFit (2) |
| `get_era_spec` | 10–20 line era card + top neverDo |
| `install` | copy steps for CSS and `era-elements.js` |

## Run

The published package includes `data/` (components, eras, tokens, and recipes). Paths resolve from the installed package, not the monorepo.

```bash
pnpm --filter @groovster/mcp start
# Cursor MCP config: command node, args [ "packages/mcp/src/server.js" ]
pnpm mcp:smoke    # in-repo tools plus a packed install outside the repo
```

Fidelity in tool replies is `fidelityBand`: `whisper`, `standard`, or `costume` (the default). `default` and `signature` remain CSS aliases of `standard`.
