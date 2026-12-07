---
type: object
cluster: network
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/catalog.rs
description: The public publication catalog, cached as a SQLite file, with queries over it.
---

# catalog

The public publication catalog (`catalogs/publications/v4`), downloaded as a gzipped SQLite database, cached, and queried by language, category, symbol and date (`src/catalog.rs:1-3`, `:57-380`). Product word: the catalog; code: `Catalog`, `CatalogItem`.

## Why this shape

`Catalog::load` reads the manifest for the current version only when the cache is missing, `refresh` is set, or the cache is older than `max_age`; when the version is already on disk it just marks the file as checked so the next run does not ask again (`:67-123`). The version string is accepted only if it is hex digits and `-`, since it ends up in file names and URLs (`:91-94`). The unpacked size is bounded (`MAX_CATALOG_SIZE` 4 GiB, `:22`) and older `catalog-*` files are deleted after a new one is in place (`:111-120`).

## Shape

- Cache file `catalog-<version>.db`; `open_cached` works offline (`:98-125`).
- Queries: `search`, `find`, `in_language`, `languages_of`, `categories`, `by_category`, `curated`, `whats_new`, `by_document`, `dated` (`:177-380`).
- Constants for categories and lists (`CATEGORIES`, `LIST_MEETINGS`, `DATED_DAILY_TEXT`, …) and `safe_image_path` for catalog image paths (`:381-432`).
- `language_code` / `meps_language` map between MEPS ids and codes (`:163-168`).

Citations: `src/catalog.rs:19-123`, `:163-180`, `:381-432`.

## Connected to

- **owns:** the catalog cache files in the cache directory (`PERGAMENT_CACHE`, size and removal in `src/cache.rs`).
- **owned-by:** shell commands and the CLI call `Catalog::load` (`src-tauri/src/lib.rs:490`, `:626`; `src/main.rs:124`).
- **joins:** [http client](net.md) (download), [download](remote.md) (`CatalogItem` supplies expected size and SHA-1), `src/updates.rs` (compares `CatalogItem.sha1` with `Entry.package_sha1`, `:47-50`), [library](../publications/library.md).
- **looks-like-but-is-not:** [media catalog](mediator.md): publications versus video and audio recordings, different API and cache.

## If you change this

- **Hits:** `remote::download` (size and SHA-1 checks), `updates::differs`, the UI catalog and Library screens, the cache size and clear feature (`src/cache.rs`), `docs/FORMAT.md` "Publication catalog".
- **Does not hit:** imported publications and user data.

## Surfaces

| Surface | Role |
|---|---|
| UI catalog, updates, "what's new" | read |
| CLI `search`, `download` | read |

## See

- Source: `src/catalog.rs`; spec: `docs/FORMAT.md` "Publication catalog"
