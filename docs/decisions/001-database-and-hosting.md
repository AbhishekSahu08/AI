# ADR 001: Database and hosting

## Context

The backend source currently uses PostgreSQL: the Maven runtime dependency, JDBC URL, and driver are PostgreSQL-based. Compose also declares PostgreSQL 17, while the schema, workflows, README, and free-hosting guide still describe MySQL. The CD workflow targets a Docker host and publishes images to GHCR; the free guide targets Render/TiDB.

## Decision

Treat PostgreSQL as the intended database because it is the backend’s actual runtime driver/configuration and is also the Compose service. Treat the Docker-host CD workflow as the current deployment path. Before relying on either path, make the schema, environment-variable binding, workflows, and free-hosting notes consistent with PostgreSQL.

## Alternatives

- Migrate the backend and Compose stack fully to MySQL, preserving the current MySQL schema/workflow intent.
- Use a managed PostgreSQL provider for the backend and deploy frontend/backend separately.
- Keep the current Docker-host deployment but use a managed PostgreSQL database instead of the Compose database.

## Consequences

PostgreSQL avoids changing the backend’s driver and JPA runtime, but requires replacing the MySQL DDL and repairing CI/CD/free-hosting instructions. The Docker-host workflow gives a simple Compose topology with persistent storage, while a free managed deployment adds provider-specific CORS, proxy, cold-start, quota, and secret-management concerns. No option should be considered production-ready while credentials remain hard-coded in source.
