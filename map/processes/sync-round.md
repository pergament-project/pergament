---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/sync/folder-sync.md, ../objects/sync/snapshot.md, ../objects/userdata/userdata.md]
produces: [../objects/userdata/userdata.md, ../objects/sync/folder-sync.md]
description: One round of folder sync: merge the other computers' files, then write this computer's file.
---

# sync round

The user data here and the files of the other computers are brought together, and this computer's file is rewritten if it changed.

## Input → Movement → Output

Triggers: a change in the watched folder, a timer, an edit, app close, "Sync now" or a choice about held-back deletions (`SyncMsg`). A round merges every peer file that changed, three-way against its stored base, then writes this computer's own file. The outcome is merged user data, updated bases and `state.json`, a status for the UI and a `user-data-changed` event.

## Why this shape

Merge first, write second, so this computer never publishes rows it has not yet reconciled. The whole round holds the job guard and the user data lock, so edits, restores and the close write cannot interleave (`src-tauri/src/lib.rs:1799-1813`). Deletions that would remove most of a kind of row stop and ask instead of applying ([snapshot](../objects/sync/snapshot.md)).

## Steps

1. `sync_round` returns early when sync is off or the schedule is closed (`src-tauri/src/lib.rs:1793-1813`).
2. If any choice is "Apply deletions", write a rolling backup first; if that fails the choices wait (`:1814-1826`, `src-tauri/src/auto.rs:343-345`, `:557`).
3. `SyncFolder::sync_peers`: reconcile the state with the database generation, then `sync_peer` for each file whose manifest hash changed or whose held-back choice arrived (`src/folder_sync.rs:225-338`).
4. `UserData::sync_merge` with the stored base and the `DeleteGuard`; store the new base and `PeerState` (`src/userdata.rs:1861-1906`, `src/folder_sync.rs:297-336`).
5. If the folder was readable, `write_own` (`:1829-1835`, `src/folder_sync.rs:184-220`).
6. Record results in the status, update the schedule, emit `user-data-changed` if anything changed (`:1838-1861`).
7. `update_watcher` and `watch_folder` start the filesystem watcher; the poll covers what it misses (`:1736-1781`).

## If you change this

- **Hits:** [folder sync](../objects/sync/folder-sync.md), [snapshot](../objects/sync/snapshot.md), the UI sync status and dialogs, `docs/FORMAT.md` "Sync".
- **Does not hit:** Markdown note export and publication code. Manual restore and merge do not run a merge round, but they do trigger a write of this computer's own file, which saves `state.json` (see [backup and restore](backup-restore.md)).

## Surfaces

| Surface | Role |
|---|---|
| Sync worker thread | runs rounds |
| UI | shows status, sends choices |
| Other computers' sync clients | move the files; not under our control |

## See

- Objects: [folder sync](../objects/sync/folder-sync.md), [snapshot](../objects/sync/snapshot.md)
- Source: `src-tauri/src/lib.rs:1793-1900`
