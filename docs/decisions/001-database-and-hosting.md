# ADR 001: Database and hosting

## Context

The backend source, Compose stack, schema, and CI workflow use PostgreSQL. The CD workflow targets a Docker host and publishes images to GHCR; the free guide targets Render and a managed PostgreSQL provider.

## Decision

Treat PostgreSQL as the intended database because it is the backend’s actual runtime driver/configuration and is also the Compose service. Treat the Docker-host CD workflow as the current deployment path. Before relying on either path, make the schema, environment-variable binding, workflows, and free-hosting notes consistent with PostgreSQL.

## Alternatives

- Use a managed PostgreSQL provider for the backend and deploy frontend/backend separately.
- Keep the current Docker-host deployment but use a managed PostgreSQL database instead of the Compose database.

## Consequences

PostgreSQL matches the backend’s driver and JPA runtime. The Docker-host workflow gives a simple Compose topology with persistent storage, while a free managed deployment adds provider-specific CORS, proxy, cold-start, quota, and secret-management concerns. No option should be considered production-ready while credentials remain hard-coded in source.
