---
type: object
cluster: sync
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/sync_snapshot.rs
description: Id-independent row keys with content hashes, and the three-way rules that classify rows.
---

# sync snapshot

A `Snapshot` is every synced row under a key that does not depend on database ids, with a hash of what the user sees of it; `classify` compares base, incoming and local snapshots to decide each row.

## Why this shape

Database ids differ per computer, so rows are keyed by content identity (`RowKey`): guids for marks and notes, `Type`+`Name` for tags, `PlanKey` for reading plans, and so on (`src/sync_snapshot.rs:44-64`). Comparing three snapshots tells which side added, changed or deleted a row without comparing databases (`:1-4`).

## Shape

- `RowKey`: `Mark`, `Note`, `Tag`, `Bookmark`, `InputField`, `TagMap`, `ReadingPlan`, `ReadingPlanDay`, `Playlist` (`:45-64`). Adding a synced table means adding a variant here.
- `classify(base, incoming, local) -> Classified { plans, delete, kept }` implements the table in `docs/FORMAT.md` "Sync": new there adds; deleted there deletes unless changed here (edit wins); changed on both sides goes to `Side::Recency` with the greater hash as tie break, so both computers keep the same version (`:567-619`, `:465-479`).
- A tag map's hash is its rank, and it counts as unchanged while present (`same`, `:538-543`). Tag maps and ticked days are children of their note, tag or plan: tagging beats deleting the parent, and a kept parent keeps its tag maps (`parents`, `:545-563`, `:621-691`).
- `DeleteGuard::{Check, Apply, Skip}`: `Check` stops with `NeedsConfirmation` when, in any of six kinds of rows, deletions are more than half the local rows of that kind and more than 5 (`:450-463`, `:505-535`).
- `SyncOutcome::Merged(SyncMerge { report, deleted, snapshot })`: the returned snapshot becomes the next base (`:426-448`).
- `Resolver` maps incoming and local rows back to keys; a row with an invisible twin gets no plan and falls back to the manual merge rules (`:696-736`).

Citations: `src/sync_snapshot.rs:44-64`, `:426-535`, `:538-693`, `:696-736`.

## Connected to

- **owns:** the decision table in code; the spec stays in `docs/FORMAT.md`.
- **owned-by:** [folder sync](folder-sync.md) stores and loads the snapshots as bases.
- **joins:** [user data](../userdata/userdata.md): `UserData::sync_merge` builds snapshots, classifies, applies the guard, then runs `merge_file` with the resolver (`src/userdata.rs:1861-1906`); it imports `PLAYLIST_TABLES`, `TAG_USER`, `TAG_PLAYLIST`, `ANSWER_SIBLINGS` from `userdata.rs` (`src/sync_snapshot.rs:14-16`).
- **looks-like-but-is-not:** the content fingerprint (`UserData::fingerprint`, `src/userdata.rs:1625`), which hashes whole tables to decide whether to rewrite the own file, not to merge.

## If you change this

- **Hits:** every stored base (`state_dir/base/*.json`, serialized `RowKey` and hash strings): changing a hash recipe or a `RowKey` shape makes old bases disagree with fresh snapshots, so the next merge sees rows as changed; `UserData::sync_merge`; the guard thresholds and the UI's held-back dialog; the classification tests (`:1061`, `:1147`, `:1200`).
- **Does not hit:** `write_own`'s skip logic (uses the fingerprint, not snapshots, except the empty check); the manual `merge_backup` path, which has no base.

## Surfaces

| Surface | Role |
|---|---|
| `folder_sync.rs` | stores bases, passes them to `sync_merge` |
| `userdata.rs` | builds snapshots from rows, applies the plans |

## See

- Source: `src/sync_snapshot.rs`; spec: `docs/FORMAT.md` "Sync"
