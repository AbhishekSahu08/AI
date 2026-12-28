# Operations

## Workflows

- `ci.yml`: runs on pushes to `master` and pull requests targeting `master`; starts PostgreSQL 17, loads `schema.sql`, builds/tests Maven, and builds the frontend.
- `cd.yml`: runs on pushes to `main` or manually; builds/tests, publishes backend/frontend images to GHCR, copies Compose files to a Docker host over SSH, logs into GHCR, pulls images, and runs `docker compose up -d --remove-orphans`.

The CI/CD database setup is currently inconsistent with the PostgreSQL backend. Treat workflow success as untrusted until the database choice is made consistent; see [troubleshooting](./troubleshooting.md).

## CD repository secrets

`SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`, `SERVER_APP_DIR`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `GHCR_USERNAME`, and `GHCR_TOKEN` are referenced by `cd.yml`. `GHCR_TOKEN` needs package-read access when images are private.

## Free hosting

`FREE_DEPLOY.md` describes Render plus a managed PostgreSQL provider and a separate frontend deployment. Render free services may sleep and have cold-start delays; managed database quotas and limits change. If using a separate frontend, set its build-time `VITE_API_BASE_URL` to the backend URL and update the Nginx proxy/CORS configuration consistently.

## Runtime safety

- Use placeholders and platform secret stores; never commit `.env` or credentials.
- Keep the PostgreSQL data volume persistent and back it up before destructive Compose changes.
- Inspect `docker compose logs backend postgres frontend` after deployment.
