# Playground deployment handoff

Image: `ghcr.io/groovster-ui/groovster-playground:main`

Rollback image: `ghcr.io/groovster-ui/groovster-playground:sha-<commit>`

Platform: `linux/amd64`

Visibility: the GHCR package is private until an owner sets it to public. A public image pulls without a login. A private image needs a GitHub credential with `read:packages` stored in Arcane.

Host port: `8085` (override with `PLAYGROUND_PORT`)

Container port: `8080`

Health: `GET /healthz` returns `ok`

Compose:

```yaml
name: groovster-playground

services:
  playground:
    image: ghcr.io/groovster-ui/groovster-playground:main
    ports:
      - "${PLAYGROUND_PORT:-8085}:8080"
    restart: unless-stopped
    security_opt:
      - no-new-privileges:true
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "-", "http://127.0.0.1:8080/healthz"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 5s
```

The same file is `playground/docker-compose.yml`. Arcane should watch the `main` tag and pull new images on its own. No inbound deploy webhook is required.
