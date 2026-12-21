# Dev Lib

A private, searchable library for small frontend components and backend concepts. The Angular client displays the catalog, the NestJS API separates searchable metadata from detailed library content, and both come from the versioned JSON files in `db/`.

## Prerequisites

- Node.js 20.19 or newer
- npm
- Docker with Docker Compose

Install the workspace dependencies once:

```bash
npm install
```

## Run in development

### Complete Docker stack

To build and run the API and the Angular client together:

```bash
docker compose up --build
```

Open `http://localhost:4200`. The API is available at `http://localhost:3000/api`.

Compose uses the development environments. The API reads its content from `db/` at startup.

### Local watch mode

Run these in separate terminals:

```bash
npm run start:dev --workspace server
```

```bash
npm run start:dev --workspace client
```

The local watch client reads `client/src/environments/environment.ts`, and the server reads `server/.env.development`. Keep the API port in those files aligned. Docker builds use `client/src/environments/environment.docker.ts` to call the API directly on port 3000.

The local client opens on `http://localhost:4400`. To use another client port, pass it after npm's `--` separator, for example `npm run start:dev --workspace client -- --port 4500`, and add that origin to `CLIENT_ORIGIN` in `server/.env.development`.

Stop foreground commands with `Ctrl+C`. To remove Compose containers afterward:

```bash
docker compose down
```

## Run in production mode

Before starting production mode:

1. Set the deployed API URL in `client/src/environments/environment.production.ts`.
2. Set `CLIENT_ORIGIN` in `server/.env.production`, or provide it as a deployment environment variable.

Build both applications:

```bash
npm run build --workspace server
npm run build --workspace client -- --configuration production
```

Start the compiled production server:

```bash
npm run start:prod --workspace server
```

In another terminal, serve the client using its production configuration:

```bash
npm run start:prod --workspace client
```

The client is available at `http://localhost:4200` unless Angular reports a different port. Production deployments should serve the generated files from `client/dist/client/browser` with a web server instead of using `ng serve`.

## Workspace

- `client/` — standalone Angular application using native Angular features and Sass only.
- `server/` — NestJS API split into catalog metadata and detailed library content.
- `db/` — versioned JSON source data, organized by collection.
- `docs/` — architecture, authoring rules, and conventions.

Environment configuration is documented in [docs/environments.md](docs/environments.md). Production files contain placeholders that must be replaced or overridden by deployment environment variables.

Two clearly marked example entries are included in `db/`. Replace them when adding real library entries. See [docs/adding-entries.md](docs/adding-entries.md).
