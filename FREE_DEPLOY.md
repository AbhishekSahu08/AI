# Free deployment guide

This project can be demonstrated at no charge with a free Render web service and a PostgreSQL database such as Neon or a managed Render PostgreSQL database. Free hosting is intended for demos: Render free services sleep after 15 minutes without inbound traffic, and the first request after sleeping can take about a minute. Do not use this setup for production data.

## Render + PostgreSQL

1. Create a PostgreSQL database with Neon or Render and copy its connection details. Create the `auth_demo` database if your provider requires it, then run [`schema.sql`](./schema.sql).
2. Push this repository to GitHub and create a Render **Web Service** from the repository. Select the **Free** instance type, Docker runtime, and `backend/Dockerfile` as the Dockerfile path. Set the service's port to `8080`.
3. Add these Render environment variables:

   ```text
   DB_HOST=<PostgreSQL host>
   DB_PORT=5432
   DB_NAME=auth_demo
   DB_USERNAME=<PostgreSQL username>
   DB_PASSWORD=<PostgreSQL password>
   ```

4. Deploy the frontend separately as another Render free Web Service using [`frontend/Dockerfile`](./frontend/Dockerfile), port `80`, and set `VITE_API_BASE_URL` to the public backend URL without a trailing slash, for example `https://auth-demo-api.onrender.com`.
5. Because the frontend Nginx configuration proxies `/api/` to a Compose hostname, a separately hosted frontend needs a small Nginx change: replace `proxy_pass http://backend:8080;` in [`frontend/nginx.conf`](./frontend/nginx.conf) with `proxy_pass https://<your-backend-host>;`, or configure the frontend to call the backend directly and allow CORS in Spring Boot.

The backend currently uses a hard-coded PostgreSQL connection in [`application.properties`](./backend/src/main/resources/application.properties), so the Render `DB_*` variables will not take effect until that configuration is changed. Do not copy credentials into source control.

Neon and Render free quotas, sleep behavior, and account requirements can change. Confirm the current limits before creating the services.
