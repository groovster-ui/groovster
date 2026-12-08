# Groovster Playground

The playground is a static site at `/playground/`. It lists the HTML demonstrations under `demos/` and opens them in isolated iframes. Groovster CSS skins the portal. The portal does not load a second UI framework.

## Architecture

| Piece | Role |
|---|---|
| `scripts/playground-catalog.mjs` | Discovers demos, reads `spec/eras/*/era.spec.json` for eras and dialects, writes `playground/catalog.json` and `playground/deploy.json` |
| `playground/overrides.json` | Optional `exclude` globs and per-path `title`, `description`, `category`, and `featured` |
| `playground/index.html` | Searchable catalog |
| `playground/compare.html` | Single and side-by-side previews |
| `playground/workbench.html` | One-axis comparison of a component or a website |
| `playground/specimen.html` | Isolated component preview used by the workbench |
| `playground/frame.html` | Full-screen demo with the controls outside the page |
| `Dockerfile` | `node:20-alpine` runs `pnpm install --frozen-lockfile`, `pnpm gen`, and the catalog script. `nginx:1.27-alpine` serves the result on port 8080 as user `nginx` |

Demo pages keep their own relative links to `packages/css` and `packages/elements`. The image preserves those paths. Screenshot baselines are not demos. The image omits `demos/**/baselines/`. It copies one thumbnail per demo into `playground/thumbs/` when a matching screenshot exists, and at most one light/dark pair per demo into `playground/review/` (48 images at most). That pair is the workbench's stored before-and-after plate. It is not a coverage matrix, and the baselines directory itself is not in the image.

The workbench reads eras, dialects, and components from `spec/` through `catalog.json`. A comparison varies one axis: era, dialect, fidelity, mode, density, or viewport. Other values stay shared, and any of them can be locked. The opening era comparison is three eras in a sideways row. Every era is an explicit choice, still one row, not a grid of every combination. The address bar is the shareable configuration. Full screen opens `frame.html`. Canonical HTML is the component spec's `canonicalHtml`. Stored plates support side-by-side, overlay, and a canvas difference. Live overlay compares the first two panes when no plates exist.

Appearance controls are separate from the iframe. Query parameters are added only for controls that demo already accepts (`shell.js`, `switch.js`, or a script that reads the same parameters). `embed=1` hides the in-page switcher on those demos. Reference sites that are authored for one era stay that way, and the workspace says so.

`deploy.json` carries the git SHA, branch, build time, demo count, and era count. The page polls it and offers a refresh when the SHA changes. It does not reload on its own. Nginx sends `Cache-Control: no-cache` so HTML, CSS, and JavaScript revalidate after a deploy.

## Local development

From the repository root, after `pnpm install`:

```bash
pnpm playground:catalog
python3 -m http.server 8085
```

Open `http://127.0.0.1:8085/playground/`. Serve the repository root, not the `playground/` directory, so demonstration assets resolve. `pnpm test:playground` regenerates the catalog and runs the browser checks. `pnpm test:unit` includes the catalog unit tests.

## Docker

```bash
docker build --platform linux/amd64 \
  --build-arg GIT_SHA="$(git rev-parse HEAD)" \
  --build-arg GIT_BRANCH="$(git rev-parse --abbrev-ref HEAD)" \
  --build-arg SOURCE_DATE="$(git log -1 --format=%cI)" \
  -t groovster-playground:local .
docker run --rm -p 8085:8080 groovster-playground:local
```

`GET /healthz` returns `ok`. `GET /` redirects to `/playground/`. Without build args the revision is `local`.

The published image is `linux/amd64`. Arcane on the HP should pull that image. It does not need a checkout, a Node process, or an inbound webhook.

## Adding a demo

Put a new HTML page under `demos/`. Run `pnpm playground:catalog`. The page appears in a category chosen from its path:

| Path | Category |
|---|---|
| `demos/apps/`, `demos/apps-dense/` | Applications |
| `demos/recipes/` | Recipes |
| `demos/reference/`, `demos/nouveau-sites/` | Reference websites |
| `demos/samples/` | Sample websites |
| `demos/showcase/` | Component showcases |
| anything else under `demos/` | Experimental designs |

To hide a page or replace its title, edit `playground/overrides.json`. Do not add screenshot baselines as HTML pages. Eras and dialects are read from `spec/eras`. Add an era there (and run `pnpm gen`); the portal picks it up on the next catalog build.

## GitHub Actions

`.github/workflows/playground.yml` publishes after `era-widgets-check` succeeds on a push to `main`. It can also be run with `workflow_dispatch`. The job builds the image, runs `scripts/playground-smoke.mjs` and `scripts/playground-browser.mjs` against the container, then pushes.

| Tag | Meaning |
|---|---|
| `sha-<commit>` | Immutable build of that commit. Pushed after the container checks pass. |
| `main` | The newest successful `main` build that was still the tip of `main` at publish time. |

An older run cannot move `main` onto an older commit. The workflow cancels an in-progress publish when a newer `main` run starts, and it checks `origin/main` again before pushing the `main` tag. Rollback is the `sha-<commit>` tag. Point Compose at that tag and redeploy. There is no `latest` tag.

The package is created on first push to `ghcr.io`. GitHub keeps a new GHCR package private until an admin changes its visibility. The HP can pull a public image anonymously. A private image needs a read credential in Arcane.

## Arcane

Use `playground/docker-compose.yml`. The host port is `8085` unless `PLAYGROUND_PORT` is set. The container listens on `8080`. Enable Arcane's image update for `ghcr.io/groovster-ui/groovster-playground:main`. The machine only needs outbound access to GHCR. No self-hosted runner, SSH deploy, or public webhook is required.

The exact pull instructions are in [playground-handoff.md](playground-handoff.md).
