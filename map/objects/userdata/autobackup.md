---
type: object
cluster: userdata
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/autobackup.rs
description: Rolling timestamped .jwlibrary backups in one folder, newest N kept.
---

# automatic backups

Timestamped `Pergament-YYYY-MM-DD-HHMMSS.jwlibrary` files in the `backups` folder of the app data directory; only the newest `keep` survive (`src/autobackup.rs:1`, `:9-10`, `:23-40`).

## Why this shape

A write is skipped when the content fingerprint matches the last one, so an idle app does not fill the folder (`write_rolling`, `:46-58`). Pruning only touches files whose name passes `is_rolling_name`, so anything else the user puts in the folder is safe (`prune`, `:69-92`). A failed prune is logged but does not make the caller export again (`:59-63`).

## Shape

- `ROLLING_DIR = "backups"`, name format and exact-match check (`:9-40`).
- `write_rolling(ud, dir, keep, last) -> Option<Written { path, fingerprint }>` (`:46-66`); `keep` is clamped to at least 1 (`prune`).
- The shell decides when to call it and stores the last fingerprint in its own state file (`src-tauri/src/auto.rs:557-575`).
- Sync uses the same function for the safety backup before applying deletions (`write_safety_backup`, `src-tauri/src/auto.rs:557`; `needs_safety_backup`, `:343-345`).

Citations: `src/autobackup.rs:9-96`, `src-tauri/src/auto.rs:343-345`, `:557-575`.

## Connected to

- **owns:** the rolling file name format.
- **owned-by:** `Auto` in the shell (settings: `keep`, timers).
- **joins:** [user data](userdata.md) (`fingerprint`, `export_backup_as`, `local_stamp`); [folder sync](../sync/folder-sync.md) rejects these names as device files (`src/folder_sync.rs:419-420`).
- **looks-like-but-is-not:** sync files, which have a host and a 6-hex id in the name.

## If you change this

- **Hits:** `is_rolling_name`: `is_device_file` calls it, so changing the name format can make rolling backups look like peers or the reverse; `Auto::in_library`, which forbids a sync folder inside the backups folder (`src-tauri/src/auto.rs:498-505`); the "backups" folder users may already hold: `prune` only touches names that pass `is_rolling_name`, so files in an old format stop being pruned and are never deleted by the app; `docs/FORMAT.md` states the name format too ("Sync", near `Pergament-YYYY-MM-DD-HHMMSS.jwlibrary`).
- **Does not hit:** sync state and bases; `userData.db.before-restore`, which is a different safety copy.

## Surfaces

| Surface | Role |
|---|---|
| Shell timers and settings | decide when to write and how many to keep |
| Sync deletions | trigger a safety backup first |

## See

- Source: `src/autobackup.rs`
