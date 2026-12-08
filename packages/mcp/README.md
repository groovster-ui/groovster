# @groovster/mcp

MCP server for Era Widgets. Compact replies by default (`detail: "full"` for more).

## Tools

| Tool | Default return |
|---|---|
| `list_eras` | id, oneLiner, fidelity bands (`whisper\|standard\|costume`; costume default), bestFit (2) |
| `get_era_spec` | 10–20 line era card + top neverDo |
| `get_component` | HTML snippet + CSS import + one a11y note |
| `install` | npm / registry / copy steps |
| `recommend` | era + fidelityBand (`whisper` \| `standard` \| `costume`) + dialect, plus a recipe id and card path when the description matches a website |
| `find_recipe` | ranked recipe ids, each with era, fidelity, and a card path inside this package |
| `validate` | `pass` + exact `change X to Y` fixes |

## Run

The published package includes `data/` (components, eras, tokens, and recipes). Paths resolve from the installed package, not the monorepo.

```bash
pnpm --filter @groovster/mcp start
# Cursor MCP config: command node, args [ "packages/mcp/src/server.js" ]
pnpm mcp:smoke    # in-repo tools plus a packed install outside the repo
```

Fidelity in tool replies is `fidelityBand`: `whisper`, `standard`, or `costume` (the default). `default` and `signature` remain CSS aliases of `standard`.
