# Architecture

## Purpose

Dev Lib is a personal catalog of reusable frontend pieces and backend ideas. It deliberately keeps discovery data separate from implementation content so the list stays fast and the detailed material can evolve independently.

## Request flow

```text
Angular client
  ├─ GET /api/catalog?q=...      → metadata projection
  ├─ GET /api/catalog/:slug      → one metadata projection
  └─ GET /api/library/:slug      → detailed content projection
                                      │
                       db/component + db/feature (JSON, in memory)
```

The details page joins catalog metadata and library content in the browser. The API never leaks full library content through the search route.

## Client boundaries

- `pages/home` owns search and the catalog list.
- `pages/details` owns one entry's complete reading view.
- `services/library-api.ts` is the only HTTP boundary.
- `models/library-entry.ts` is the client-side API contract.
- Components use standalone Angular APIs, signals, built-in control flow, and Sass. Do not add a UI framework.

## Server boundaries

- `catalog/` owns titles, summaries, tags, types, and search.
- `library/` owns explanations, code snippets, dependencies, and implementation concepts.
- `storage/` loads the `component` and `feature` collections from `db/` into memory at startup.
- `db/` at the repository root is the data authoring source. It ships inside the server image.
- `health.controller.ts` is operational only and contains no library behavior.

Catalog and library modules may share primitive types, but neither should call the other's routes or return the other's document shape.

## Data ownership

`db/` contains one subdirectory per collection. The collections are:

- `component` — frontend pieces and their documentation.
- `feature` — backend concepts and their documentation.

Each stored document contains both searchable metadata and detailed content. The API preserves separation by projecting only metadata from catalog routes and only implementation content from library routes.

The `slug` is the stable identifier and must be unique across all managed collections. The server reads every `*.data.json` file once at startup, so content changes take effect on the next start or deployment.
