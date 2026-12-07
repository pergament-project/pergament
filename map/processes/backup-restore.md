---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/userdata/userdata.md, ../objects/userdata/autobackup.md]
produces: [../objects/userdata/userdata.md]
description: Writing, restoring and merging .jwlibrary backups, with the safety copies each step keeps.
---

# back up, restore, merge

User data leaves as a `.jwlibrary` file, and comes back by replacing the database or merging into it.

## Input → Movement → Output

A path goes to `export_backup_*`, `restore_backup` or `merge_backup`. Restore swaps the whole database; merge keeps rows from both sides and settles shared rows by recency. Both keep the previous database as `userData.db.before-restore`, which does not survive the next merge or restore.

## Why this shape

JW Library compatibility means a backup is a zip with a manifest and a copy of the database; the app must be able to open one from another device. Safety first: the old database is renamed, not deleted, and every failure path puts it back (`src/userdata.rs:1756-1835`).

## Steps

1. Export: `VACUUM INTO` a temp copy, hash it, zip with a manifest and, optionally, playlist media (`:1688-`).
2. Restore: unpack and check the database, normalize `user_version`, open it once to validate, then rename old → `.before-restore`, new → live, reopen; roll back on any failure; then install the backup's media and delete media only the old data used (`:1756-1835`).
3. Merge: `unpack_incoming`, `write_safety_copy`, `merge_file` (attach as `inc`), then media (`:1841-1948`).
4. Rolling backups: `autobackup::write_rolling` skips when the fingerprint is unchanged and prunes to `keep` ([autobackup](../objects/userdata/autobackup.md)).
5. Shell: `restore_backup` writes a rolling backup of the current data first, restores, then sends `WriteNow` so the restore reaches the other computers when sync is on (`src-tauri/src/lib.rs:1262-1281`). `merge_backup` (`:1289`) ends in `edited`, which marks the data changed and so schedules a write of the own file (`:817-822`, `:1297`).

## If you change this

- **Hits:** [user data](../objects/userdata/userdata.md), [sync round](sync-round.md) (a restore is followed by a write of this computer's file; a restore swaps the whole database file in (`src/userdata.rs:1812-1830`) and `generation()` is that file's `application_id` (`:395-418`), which `VACUUM INTO` keeps and nothing resets. So restoring a backup this database made keeps the generation; a backup from another computer, or one with no id (JW Library), changes it, and the next round's `reconcile_database` then calls `forget()`, dropping the bases so the following merges only add (`src/folder_sync.rs:370-385`). Read from code, not run), [automatic backups](../objects/userdata/autobackup.md), the UI's merge toast (`ui/src/lib/merge.ts`).
- **Does not hit:** publications.

## Surfaces

| Surface | Role |
|---|---|
| UI Settings > Data, CLI | start it |
| JW Library | produces and consumes the files |

## See

- Objects: [user data](../objects/userdata/userdata.md), [automatic backups](../objects/userdata/autobackup.md)
