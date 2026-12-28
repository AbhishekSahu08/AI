# Troubleshooting

## Database dialect and port mismatch

**Observed:** `backend/pom.xml` and `application.properties` use PostgreSQL and port 5432. `docker-compose.yml` uses `postgres:17-alpine`, but `schema.sql`, both workflows, the README, and `FREE_DEPLOY.md` use MySQL syntax/port 3306 or MySQL variables. The backend properties also hard-code a PostgreSQL URL, username, and password, so the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD` environment values passed by Compose are not currently used.

**Fix:** choose one database. For the current backend choice, replace `schema.sql` with PostgreSQL-compatible DDL, parameterize `application.properties` with `${DB_HOST}`, `${DB_PORT:5432}`, `${DB_NAME}`, `${DB_USERNAME}`, and `${DB_PASSWORD}`, remove the hard-coded credential, and update CI/CD/free-hosting docs and workflow services to PostgreSQL. Alternatively, deliberately migrate the backend dependency, JDBC URL/driver, JPA settings, Compose service, and schema together to MySQL; changing only one file will not fix the project.

## Compose initialization fails

The PostgreSQL container will reject MySQL statements such as `CREATE DATABASE IF NOT EXISTS`, `USE`, and `AUTO_INCREMENT`. Apply a PostgreSQL schema to a new volume after making the database choice consistent. Existing volumes are not reinitialized automatically; back up data before removing or recreating one.

## CI/CD database failures

The workflows provision MySQL and pass MySQL JDBC URLs, but the project has only the PostgreSQL runtime driver. Align the workflow service, JDBC properties, driver dependency, and schema before treating CI or CD as a valid deployment gate.

## CORS or API calls fail

The backend allow-list contains only `http://localhost:5173` and the existing Vercel origin. Add the exact deployed frontend origin to `CorsConfig`, or serve the frontend and backend behind the Compose Nginx proxy. Do not add a trailing slash or a path to a CORS origin.

## Wrong `VITE_API_BASE_URL`

`VITE_API_BASE_URL` is compiled into the frontend build. Use `http://localhost:8080` for Vite local development, `/api` for the Compose/Nginx image, or the public backend origin for a separately hosted frontend. Rebuild after changing it. The current Nginx file still proxies to the Compose-only hostname `backend:8080`, so a separately hosted frontend needs a matching Nginx change or direct API calls plus CORS.

## Slow first request

The free Render setup described in `FREE_DEPLOY.md` can sleep after inactivity; the first request may take about a minute. Wait for the service to wake, then retry while checking deployment logs.

## Credential exposure

The local properties file contains a database credential. It is not reproduced here. Rotate it, remove hard-coded secrets from source, use environment/secret-store injection, and ensure `.env` remains ignored.
