---
type: object
cluster: userdata
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/userdata.rs
description: Highlights, notes, tags, bookmarks, playlists and reading plans in a JW Library compatible database, with backup, restore and merge.
---

# user data

The personal study database `userData.db` (`DB_NAME`, `src/userdata.rs:25`), shaped like JW Library's so `.jwlibrary` backups round-trip. Code: `UserData`; product words: highlights, notes, tags, bookmarks, playlists, reading plans.

## Why this shape

Compatibility with JW Library backups is the constraint: Pergament creates the JW schema (`SCHEMA`, version `SCHEMA_VERSION = 16` in `PRAGMA user_version`, `:28-29`, `:4726`) and adds its own tables to it when missing: `InputField`, playlist tables, `ReadingPlan` (`open`, `:358-390`; "missing in JW Library backups", `:54`). Everything else that touches the data (backup, restore, merge, sync, fingerprint) works on the database file, not on an object model.

## Shape

- `UserData { conn, path }`: one SQLite connection; opened with `trusted_schema = OFF` and foreign keys on (`:304-307`, `:358-366`). A custom SQL function `normalize_timestamp` fixes iOS `+0100` offsets so `julianday()` can order `LastModified` (`:317-355`).
- `generation()`: database identity kept in the SQLite header `application_id`, set on first use; a replaced or recreated file gets a new one. Folder sync uses it to drop bases made for another database (`:395-418`).
- `fingerprint()`: SHA-256 over the rows of 17 tables, not over the database-wide `LastModified` clock; decides whether anything changed since the last write (`:34-52`, `:1625-1662`).
- `export_backup_with(dest, device, media)`: `VACUUM INTO` a copy, hash it, write a `.jwlibrary` zip; `media: false` for sync files (`:1688-`).
- `restore_backup` swaps the database file in, keeping the old as `userData.db.before-restore`, rolling back on any failed step, then installs the backup's playlist media and removes media only the old data used (`:1756-1835`).
- `merge_backup` merges by recency without a base; `sync_merge` is the three-way variant (see [snapshot](../sync/snapshot.md)); both go through `unpack_incoming`, `write_safety_copy`, `merge_file` which attaches the incoming file as `inc` (`:1841-1948`).
- Tag types: `TAG_USER = 1`, `TAG_PLAYLIST = 2`; type 0 is the built-in favorites list (`:88-91`).
- Playlist media live in `playlist_media_dir()`; unavailable media leave the item unavailable rather than failing the merge (`:1845-1850`, `:1993-2021`).

Citations: `src/userdata.rs:25-52`, `:304-418`, `:1625-1662`, `:1688`, `:1756-1948`.

## Connected to

- **owns:** the database file, its schema, the backup format code (`unpack_backup`, `check_database`, `backup_identity`: `:4154`, `:4193-4200`).
- **owned-by:** the shell holds one `UserData` behind a lock (`state.user()`, 22 call sites under `src-tauri/src`).
- **joins:** [folder sync](../sync/folder-sync.md), [snapshot](../sync/snapshot.md), [automatic backups](autobackup.md), [notes export](notes-export.md).
- **looks-like-but-is-not:** the publications [library](../publications/library.md) (imported `.jwpub` files and its own SQLite index); same app data root, different data.

## If you change this

- **Hits:** the schema or `SCHEMA_VERSION`: backups made here must still open in JW Library and old backups must still restore; `FINGERPRINT_TABLES`: a missing table makes edits invisible to `write_own` and rolling backups, an extra one writes files needlessly; `RowKey` and row hashing in `src/sync_snapshot.rs`, which read the same tables; `docs/FORMAT.md` "User data", "Merging" and "Sync"; the shell's commands that call `UserData` (`src-tauri/src/api.rs`, `src-tauri/src/lib.rs`); the CLI is not among them (`src/main.rs` does not use it). Every edit command ends in `edited` → `Auto::changed`, which schedules the own-file sync write, and only while a sync folder is set (`src-tauri/src/lib.rs:817-822`, `src-tauri/src/auto.rs:411-420`).
- **Does not hit:** the publication library, search index, catalog and downloads: none read `userData.db`. Notes export reads notes only through `all_notes`.

## Surfaces

| Surface | Role |
|---|---|
| Tauri commands | read and write through the locked `UserData` |
| Sync worker, rolling backups | read via `fingerprint`, `export_backup_*`, write via `sync_merge` |
| JW Library | reads and writes `.jwlibrary` files this module produces and merges |

## See

- Source: `src/userdata.rs`; spec: `docs/FORMAT.md` "User data (.jwlibrary backups)"
