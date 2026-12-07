---
type: object
cluster: publications
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/library.rs
description: The local library of imported publications and downloaded media, with a SQLite index.
---

# library

The on-disk store of imported publications plus an index. Code: `Library`; "Library" is also a screen in the UI, and it is not the user data database even though they share a folder.

## Why this shape

One root folder holds everything the app owns. `Library` manages `index.sqlite`, `publications/<dir_name>/` (the unpacked `contents` of each import) and `media/` (`src/library.rs:1-6`). The shell opens the same root for user data, so `userData.db`, `backups/` and the sync state dir `sync/` sit beside the library (`src-tauri/src/lib.rs:2026-2039`, `src-tauri/src/auto.rs:27`). `PERGAMENT_LIBRARY` and `PERGAMENT_CACHE` override the root and cache folder (`src-tauri/src/lib.rs:2026-2031`).

## Shape

- Index tables `publication` (unique on symbol, language, issue) and `media` (unique on key, language); columns added later (`lang_code`, `package_sha1`) are added by `ALTER TABLE` on open (`:70-127`).
- `import` runs `import_checked`: SHA-1 of the file, open and unpack into a staging dir inside `publications/`, verify the database hash, read `PublicationInfo`, then in one transaction replace the row and swap directories, restoring the old directory if anything fails before commit (`:174-290`).
- A re-import of the same symbol, language and issue keeps the existing `dir_name`; a clash gets `_1`, `_2`… (`:218-237`).
- After import, `search::invalidate_publication` marks that publication's search index stale (`:294`).
- `app_dir(base)` moves a folder named `jwlinux` to `pergament` once (`:54-64`).
- `Library` also forwards `search_status`, `search`, `rebuild_search` (`:137-148`).

Citations: `src/library.rs:1-6`, `:54-127`, `:174-295`.

## Connected to

- **owns:** `index.sqlite`, `publications/`, `media/`; media entries and file stems (`:364-560`).
- **owned-by:** the shell state and the CLI.
- **joins:** [jwpub](jwpub.md) (unpack), [reader](reader.md) (opens an entry through `db_path`), [search](../search/search.md) (index lives in the same SQLite), [remote](../network/remote.md) (download import, via `import_checked` with a validator, `src/remote.rs:278`); `src/updates.rs` compares entries with the catalog.
- **looks-like-but-is-not:** [user data](../userdata/userdata.md): same root folder, separate database; rolling backups and the sync folder must stay out of it (`Auto::in_library`, `src-tauri/src/auto.rs:498-505`).

## If you change this

- **Hits:** the folder layout and `dir_name` rule (published URLs of images use `publications/<dir_name>/`, see `file_url_for_dir` in `src/render.rs:767`); the index schema migrations; `Auto::in_library` and the backup and sync folders; everything that lists entries: catalog "downloaded" state in the UI, [search](../search/search.md) coverage, updates checks.
- **Does not hit:** `userData.db` content, sync files, the HTTP cache (`src/cache.rs`).

## Surfaces

| Surface | Role |
|---|---|
| CLI (`import`, `list`) | read and write |
| Tauri shell | one `Library` for the app |
| Search | reads publications through it |

## See

- Source: `src/library.rs`
