---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/publications/jwpub.md, ../objects/publications/library.md]
produces: [../objects/publications/library.md, ../objects/search/search.md]
description: Importing a .jwpub file into the library, atomically.
---

# import a publication

A `.jwpub` file becomes an entry in the library: unpacked, verified, indexed and ready to read.

## Input → Movement → Output

A path (picked in the UI, given to `pergament import`, or just downloaded) goes through `Library::import`, which unpacks into a staging folder inside `publications/`, verifies the database, and swaps the folder in together with the index row. The result is an `Entry` and a stale search index for that publication.

## Why this shape

An import must never leave half a publication visible. Staging is inside `publications/` so the final rename stays on one file system, the old folder is renamed aside and restored if the rename or the commit fails, and the index row is replaced in the same transaction (`src/library.rs:178-290`).

## Steps

1. SHA-1 of the file, then `JwPub::open_with_limits`: manifest, `contents` hash check (`src/library.rs:183-185`, `src/jwpub.rs:54-87`).
2. `extract_to` a `.import-*` staging dir; require the database file; `verify_db_hash`; `inspect_db` (`src/library.rs:188-203`).
3. Optional validator (`import_checked`), used by downloads to confirm symbol, language, issue (`:178-181`, `:216`, `src/remote.rs:273-296`).
4. In one transaction: reuse or choose `dir_name`, delete and insert the row; swap directories; commit (`:218-290`).
5. `search::invalidate_publication` (`:294`).
6. Shell: `import_files` runs it and reports per file (`src-tauri/src/lib.rs:447`).

## If you change this

- **Hits:** [search](../objects/search/search.md) coverage; the UI's downloaded list; [download](download-publication.md), which imports through step 3.
- **Does not hit:** user data and sync.

## Surfaces

| Surface | Role |
|---|---|
| UI import, CLI `import`, downloads | start it |

## See

- Objects: [jwpub](../objects/publications/jwpub.md), [library](../objects/publications/library.md)
- Source: `src/library.rs:174-296`
