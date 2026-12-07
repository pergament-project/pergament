---
type: object
cluster: shell
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src-tauri/src/lib.rs
description: The Tauri shell: app state, the command surface the UI calls, and the sync and search workers.
---

# tauri commands

`pergament-app`: the Tauri shell that owns the open library, user data and settings, exposes the core crate to the UI as commands, and runs the background workers (`src-tauri/src/lib.rs`).

## Why this shape

`AppState` holds one `Library` and one `UserData` behind mutexes, plus the cache path, the catalog, the auto-backup and sync state (`:35-55`). `run()` opens both on the same root, `PERGAMENT_LIBRARY` or the app data dir (`:2026-2039`). Plain functions behind the commands live in `src-tauri/src/api.rs` "so they can be tested without a running app" (`api.rs:1-2`). A job counter makes the app updater wait for downloads and imports before restarting (`:49-50`, `:127-129`, `running_jobs`).

## Shape

- 96 commands (at `e2efbc3`), each `#[tauri::command]` and listed in `generate_handler!` (`:2157-`). `ui/src/lib/api.ts` wraps them with 96 typed `invoke<…>` calls.
- Capability files for the windows `main`, `display` and `note` (`src-tauri/capabilities/*.json`); `tauri.conf.json` declares only `main`.
- Workers: the search worker runs `Library::rebuild_search` (`:1535-1550`); the sync worker runs `sync_round` / `sync_write` and listens to the folder (`:1770-1900`), driven by the timing code in `src-tauri/src/auto.rs`.
- `auto.rs` holds backup and sync settings next to `userData.db`, the schedule, and `Auto::set_sync_folder` (`auto.rs:1-5`, `:464-496`).
- Images from the catalog and media catalog are fetched once, rate limited, and cached; publication images come from the library (`media_response`, `:1567-`).
- Events to the UI such as `user-data-changed`, `display-closed`, `note-closed` are emitted here (`:1860`, `:2075`, `:2079`).

Citations: `src-tauri/src/lib.rs:35-55`, `:1535-1550`, `:1770-1900`, `:2026-2039`, `:2157`; `src-tauri/src/auto.rs:1-5`, `:464-496`.

## Connected to

- **owns:** the command names and argument shapes, the window capability files (they grant core and dialog permissions to windows; no capability names an app command, `src-tauri/build.rs` has no app manifest), the `jwmedia:` image protocol and the CSP in `src-tauri/tauri.conf.json`.
- **owned-by:** none; it is the app entry.
- **joins:** everything in the core crate: [library](../publications/library.md), [user data](../userdata/userdata.md), [folder sync](../sync/folder-sync.md), [search](../search/search.md), [download](../network/remote.md), [catalog](../network/catalog.md); the UI through [ui state](../ui/state.md).
- **looks-like-but-is-not:** the CLI (`src/main.rs`): same core, no shell state, no sync or backups.

## If you change this

- **Hits:** `ui/src/lib/api.ts` and its types: a renamed command or changed argument. The Rust side is checked by the compiler through `generate_handler!`, but the UI refers to commands by string: `api.ts`, the `invoke` mocks in UI tests (for example `ui/src/components/notes.test.tsx:94` asserts on `"open_external"`) and `scripts/screenshots/mock.js` break at run time, not at compile time; `src-tauri/tests` fixtures; the lock order between `library`, `user`, `catalog` and `cache_gate`: the sync round takes the job guard then the user lock (`:1799-1801`); `auto.rs` settings JSON, which users already have on disk.
- **Does not hit:** the CLI, the core crate's behaviour, release scripts (except the `--features pergament-app/…` build flags in `scripts/package*.sh`).

## Surfaces

| Surface | Role |
|---|---|
| UI (webview) | calls commands, listens to events |
| Sync worker, search worker | threads started in `run()` |

## See

- Source: `src-tauri/src/lib.rs`, `src-tauri/src/api.rs`, `src-tauri/src/auto.rs`, `src-tauri/tauri.conf.json`
