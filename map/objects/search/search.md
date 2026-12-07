---
type: object
cluster: search
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/search.rs
description: Full-text search over imported publications: FTS5 index, coverage tracking, query parsing.
---

# search

Full-text search over the imported publications, kept in the library's own `index.sqlite` as an FTS5 table plus a per-publication coverage table (`src/search.rs:69-113`).

## Why this shape

The index is derived data, so it is rebuildable and tracked per publication. `search_coverage` records `contents_hash` and a `state` (`pending`, `indexing`, `ready`, failed) for each `dir_name`; a publication is searchable only when its coverage is `ready` with the hash of the current entry (`is_ready`, `:314-323`). Importing a publication calls `invalidate_publication`, which deletes its rows from `search_fts` and sets it back to `pending` (`:354-369`, `src/library.rs:294`). SQLite without FTS5 is tolerated: creating `search_fts` failing sets `search_meta.available = 0` and the app carries on without search (`:94-110`); the CLI says so (`src/main.rs:227`).

## Shape

- `search_fts(text, dir_name, document_id, paragraph_id, book, chapter, verse, title, publication_title, is_bible)`, tokenizer `unicode61 remove_diacritics 2`; only `text` is indexed (`:94-107`).
- `search(conn, request)`: `fts_query` turns user input into an FTS5 query, quoting phrases, joining terms with AND, and rejects unmatched quotes and empty queries; limit default 50, max 100 (`:10-12`, `:177`, `:241-286`).
- Rebuild: `begin_rebuild` marks changed or new publications `indexing`, `rebuild` removes rows of publications that are gone, `Library::rebuild_search` then indexes every publication that is not `ready` and records `index_error` on failure (`:291-342`, `src/library.rs:148-161`).
- Hits point at a `navigate::Target`, so a result opens the same way a link does (`:4`).

Citations: `src/search.rs:10-12`, `:69-113`, `:177`, `:241-369`; `src/library.rs:137-161`.

## Connected to

- **owns:** the `search_*` tables inside `index.sqlite`.
- **owned-by:** [library](../publications/library.md), which opens the connection and forwards `search`, `search_status`, `rebuild_search`.
- **joins:** [search index](search-index.md) (what gets indexed), [reader](../publications/reader.md) (`index_publication` opens each publication), `navigate::Target`.
- **looks-like-but-is-not:** catalog search (`Catalog::search`, `src/catalog.rs:177`), which looks up titles in the publication catalog, not content.

## If you change this

- **Hits:** the shell's search worker, which runs `rebuild_search` off the UI thread (`src-tauri/src/lib.rs:1535-1550`); `Library::import` (invalidation) and publication removal; the UI search view (`ui/src/views/search.tsx`); the CLI `grep`; the FTS schema: `SCHEMA_VERSION` (1) is stored in `search_meta` (`:10`, `:69-84`); a different stored version makes `status` report search as unavailable (`:116-126`); there is no migration.
- **Does not hit:** catalog, downloads, user data.

## Surfaces

| Surface | Role |
|---|---|
| UI search view | queries, shows coverage and progress |
| CLI `grep` | queries |
| Search worker thread | rebuilds |

## See

- Source: `src/search.rs`
