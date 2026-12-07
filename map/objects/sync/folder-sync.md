---
type: object
cluster: sync
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/folder_sync.rs
description: Each computer writes its own file in a shared folder and merges the others three-way.
---

# folder sync

Each computer writes only its own `Pergament-<host>-<id>.jwlibrary` into a folder that something else (Nextcloud, Syncthing) syncs, and merges the other computers' files. Product word: "sync folder"; code: `SyncFolder`.

## Why this shape

The folder carries ordinary `.jwlibrary` backups, so nothing in it needs the app to be readable, and the sync state (`state.json`, `base/`) lives outside it in `state_dir` (`src/folder_sync.rs:1-6`, `:114-123`). A computer never writes another's file, so the file-syncing tool never has to resolve a conflict. The merge is three-way against the snapshot stored at the last merge of that peer ([snapshot](snapshot.md)); lose that base and the next merge only adds (`:76-83`, `:315-316`).

## Shape

- `SyncFolder { dir, own, state_dir }`: shared folder, this computer's file name, state location (`:116-123`).
- `SyncState { database, last_written, peers }` in `state.json`; `PeerState { merged_hash, pending }` per peer file (`:52-73`).
- File names: `device_file_name`, `is_device_file`; rolling backups of the same shape are rejected (`:126-128`, `:409-420`).
- `write_own` skips an empty snapshot unless this very database held synced rows and the user deleted them, so a reset or a new file can never publish an empty file that deletes the other computers' rows (`:184-194`). It also skips when the fingerprint is unchanged (`:202-205`) and exports without playlist media (`:209-210`).
- `sync_peers` binds the state to the database first (`reconcile_database`, `:233`, `:370-385`), then merges each peer whose manifest hash changed or whose held-back deletions now have a choice (`:285-294`).
- A peer is copied once per round so the identity hash and the merge read the same bytes (`:275-277`).
- `forget()` is "Stop syncing": drops `state.json` and `base/`, leaves the folder (`:400-404`).
- Playlist media travel in `Pergament-media/` and are only added, never deleted (`:22-24`).

Citations: `src/folder_sync.rs:1-6`, `:52-73`, `:116-128`, `:184-249`, `:263-338`, `:370-404`, `:409-420`.

## Connected to

- **owns:** [snapshot](snapshot.md) values stored as bases in `<state_dir>/base/<file>.json` (`:387-398`).
- **owned-by:** none; driven by the shell (see below).
- **joins:** [user data](../userdata/userdata.md) through `UserData::sync_merge`, `write_own`'s export, `generation`, `fingerprint` (`:184-210`, `:297`).
- **looks-like-but-is-not:** [automatic backups](../userdata/autobackup.md), which share the `Pergament-…jwlibrary` name shape but live in `backups/` and are excluded by `is_device_file`; and the manual merge `UserData::merge_backup` (`src/userdata.rs:1841`), which is what a merge does without a base.

## If you change this

- **Hits:** the shell's sync worker `sync_round`, `sync_write` and the close write (`src-tauri/src/lib.rs:1793-1900`, `:1635-1655`); `Auto::sync_folder` and `set_sync_folder` (`src-tauri/src/auto.rs:423-496`); the UI status and toasts (`ui/src/lib/sync.ts`, `ui/src/views/settings/data.tsx`); the file name format and `state.json` / `base/*.json` shapes, which other computers and older installs already hold; the "Sync" section of `docs/FORMAT.md`.
- **Does not hit:** rolling backup writing (`src/autobackup.rs`) and Markdown note export. Note that a manual restore or merge does reach this module indirectly: both finish through `edited` → `Auto::changed`, which schedules a write of this computer's own file (`src-tauri/src/lib.rs:817-822`, `:1280`, `:1297`; `src-tauri/src/auto.rs:411-420`), and `write_own` reads and saves `SyncState`.

## Surfaces

| Surface | Role |
|---|---|
| Tauri sync worker | calls `sync_peers`, `write_own`, `forget` |
| Settings > Data | sets or clears the folder, shows status and held-back deletions |
| Other computers | read this computer's file; never given write access |

## See

- Source: `src/folder_sync.rs`; spec: `docs/FORMAT.md` "Sync"
