# Environments

## Client

Angular environment files are selected at build time:

- `client/src/environments/environment.ts` is used by `npm run start:dev --workspace client` and sends browser requests directly to the local API. Set its `apiUrl` port to match `PORT` in `server/.env.development` when changing the API port.
- `client/src/environments/environment.docker.ts` is used by Docker builds and calls the API exposed on local port 3000 directly.
- `client/src/environments/environment.production.ts` is used by production builds and points to the deployed API.

Update `apiUrl` in the production file before deploying the client. Do not place secrets in Angular environment files: every value is included in the browser bundle.

Run the local client on port 4400 with `npm run start:dev --workspace client`, or use `npm run start:prod --workspace client` for the production build. To override the local client port, pass `-- --port <port>` after the workspace argument and update `CLIENT_ORIGIN` in the server environment.

The client Dockerfile accepts a `BUILD_CONFIGURATION` build argument. It defaults to `production`; local Docker Compose selects `docker` so the browser calls the API exposed on local port 3000.

## Server

Nest loads one runtime file according to `NODE_ENV`:

- `server/.env.development` permits the local Angular client.
- `server/.env.production` contains a placeholder for the deployed client origin.

Deployment environment variables override values loaded from the files.

Server development commands:

- `npm run start:dev --workspace server` starts the local watch server.
- `npm run start:prod --workspace server` starts the compiled server with the production environment.

Required server variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | API listening port |
| `CLIENT_ORIGIN` | Comma-separated origins allowed by CORS |

The API allows 120 requests per minute per address (the health check is exempt), identifying visitors by the `X-Real-IP` header Railway's edge sets, and lets clients cache catalog and library responses for five minutes. Catalog and library content is read from `db/` once at startup.

## Deployments

Vercel builds and serves only the Angular client. The server image includes `/db` and needs no database, so it opens no outbound connections while idle and Railway Serverless can put it to sleep. The server fails to start if a data file is missing or malformed.
