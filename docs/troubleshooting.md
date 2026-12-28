# Troubleshooting

## Database configuration binding

**Observed:** `backend/pom.xml`, `application.properties`, `docker-compose.yml`, `schema.sql`, and CI use PostgreSQL. The backend properties still hard-code a PostgreSQL URL, username, and password, so the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD` environment values passed by Compose are not currently used.

**Fix:** parameterize `application.properties` with `${DB_HOST}`, `${DB_PORT:5432}`, `${DB_NAME}`, `${DB_USERNAME}`, and `${DB_PASSWORD}`, then remove the hard-coded credential. This is intentionally not changed in this cleanup.

## Compose initialization fails

The PostgreSQL container applies `schema.sql` only when initializing a new volume. Existing volumes are not reinitialized automatically; back up data before removing or recreating one.

## CI/CD database failures

CI provisions PostgreSQL and passes PostgreSQL JDBC settings. The CD workflow uses the unchanged Compose topology; verify its runtime environment before treating a deployment as a valid gate.

## CORS or API calls fail

The backend allow-list contains only `http://localhost:5173` and the existing Vercel origin. Add the exact deployed frontend origin to `CorsConfig`, or serve the frontend and backend behind the Compose Nginx proxy. Do not add a trailing slash or a path to a CORS origin.

## Wrong `VITE_API_BASE_URL`

`VITE_API_BASE_URL` is compiled into the frontend build. Use `http://localhost:8080` for Vite local development, `/api` for the Compose/Nginx image, or the public backend origin for a separately hosted frontend. Rebuild after changing it. The current Nginx file still proxies to the Compose-only hostname `backend:8080`, so a separately hosted frontend needs a matching Nginx change or direct API calls plus CORS.

## Slow first request

The free Render setup described in `FREE_DEPLOY.md` can sleep after inactivity; the first request may take about a minute. Wait for the service to wake, then retry while checking deployment logs.

## Credential exposure

The local properties file contains a database credential. It is not reproduced here. Rotate it, remove hard-coded secrets from source, use environment/secret-store injection, and ensure `.env` remains ignored.
