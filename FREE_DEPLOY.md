# Free deployment guide

This project can be demonstrated at no charge with a free Render web service and a MySQL-compatible free database. Free hosting is intended for demos: Render free services sleep after 15 minutes without inbound traffic, and the first request after sleeping can take about a minute. Do not use this setup for production data.

## Render + TiDB Cloud

1. Create a free TiDB Cloud database and copy its MySQL connection details. TiDB is MySQL-compatible; create the `auth_demo` database and run [`schema.sql`](./schema.sql). Keep the host, port, username, password, and database name.
2. Push this repository to GitHub and create a Render **Web Service** from the repository. Select the **Free** instance type, Docker runtime, and `backend/Dockerfile` as the Dockerfile path. Set the service's port to `8080`.
3. Add these Render environment variables:

   ```text
   DB_HOST=<TiDB host>
   DB_PORT=<TiDB port>
   DB_NAME=auth_demo
   DB_USERNAME=<TiDB username>
   DB_PASSWORD=<TiDB password>
   ```

4. Deploy the frontend separately as another Render free Web Service using [`frontend/Dockerfile`](./frontend/Dockerfile), port `80`, and set `VITE_API_BASE_URL` to the public backend URL without a trailing slash, for example `https://auth-demo-api.onrender.com`.
5. Because the frontend Nginx configuration proxies `/api/` to a Compose hostname, a separately hosted frontend needs a small Nginx change: replace `proxy_pass http://backend:8080;` in [`frontend/nginx.conf`](./frontend/nginx.conf) with `proxy_pass https://<your-backend-host>;`, or configure the frontend to call the backend directly and allow CORS in Spring Boot.

## GitHub secrets for the existing SSH CD workflow

The repository's SSH workflow is for a Docker host and is not required for Render. If you later use a free self-managed host, configure these repository secrets:

```text
SERVER_HOST
SERVER_USER
SERVER_SSH_KEY
SERVER_APP_DIR
DB_NAME
DB_USERNAME
DB_PASSWORD
MYSQL_ROOT_PASSWORD
GHCR_USERNAME
GHCR_TOKEN   # GitHub PAT with read:packages
```

Render and TiDB Cloud free quotas, sleep behavior, and account requirements can change. Confirm the current limits before creating the services.
