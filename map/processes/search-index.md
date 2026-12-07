---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/search/search.md, ../objects/search/search-index.md]
produces: [../objects/search/search.md]
description: Keeping the full-text index in step with the library.
---

# search indexing

Publications become searchable after a background pass that indexes whatever is not ready.

## Input → Movement → Output

An import or a library change marks the publication `pending`; the shell's search worker runs `Library::rebuild_search`, which indexes every publication that is not `ready` with its current hash. The UI sees coverage grow through `SearchStatus`.

## Why this shape

Indexing a Bible takes long, so it runs off the UI thread, publication by publication, and failures are recorded per publication instead of stopping the pass (`src/library.rs:148-161`).

## Steps

1. `invalidate_publication` on import (`src/search.rs:354`, `src/library.rs:294`).
2. The worker wakes and opens its own `Library` on the same root (`src-tauri/src/lib.rs:1535-1550`).
3. `begin_rebuild`, `rebuild` (drop rows of removed publications) (`src/search.rs:291-342`).
4. `index_publication` per entry: documents via `extract_document_blocks`, Bible chapters via `extract_chapter_blocks`, then `commit_index` (`:371-458`).
5. Errors: `index_error` (`:459`).

## If you change this

- **Hits:** [search](../objects/search/search.md), [search index](../objects/search/search-index.md), [import](import-publication.md).
- **Does not hit:** user data.

## Surfaces

| Surface | Role |
|---|---|
| Search worker thread | runs it |
| UI search view | shows progress |

## See

- Objects: [search](../objects/search/search.md)
