---
type: object
cluster: ui
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: ui/src/lib
description: The React UI's logic layer: typed command wrappers, shared types, settings, navigation, notes, player and sync status.
---

# ui state and logic

`ui/src/lib` is the logic the views and components share; `ui/src/views` holds the screens (reader, library, settings, playlist, search, …), `ui/src/components` the pieces, `ui/src/app.tsx` (1,389 lines) the shell that routes between them. Tests sit beside the code as `*.test.ts(x)`.

## Why this shape

The webview talks to the Rust shell only through `ui/src/lib/api.ts`: typed wrappers over `invoke("<command>")`, 96 of them, one per command in [tauri commands](../shell/commands.md) (`ui/src/lib/api.ts:1-2`). Rust data crosses as serde JSON, so `ui/src/lib/types.ts` and `api.ts` repeat the field names and cases of Rust structs by hand: `SyncSettings { folder, deviceId, host }` mirrors the sync settings of `auto.rs`, while `TocNode` uses snake case because that Rust struct is not renamed (`api.ts:11-16`, `types.ts:6-12`, `src/reader.rs:64-66` unrenamed, `src-tauri/src/auto.rs:57-59` camelCase). No generated bindings exist, so the two sides only agree by convention and tests.

## Shape

- Preferences that must survive restarts and be followed by other windows (theme, interface language) live in `localStorage` through `settings.ts`, with every read and write wrapped in try/catch (`settings.ts:1-24`).
- Windows: `display.ts` and `note-window.ts` hard-code the labels `display` and `note` and the events exchanged; the shell defines the same labels (`display.ts:4-5`, `src-tauri/src/lib.rs:337`, `:393`).
- `marks.ts` maps highlights to the user data model: text is addressed by block and token index, `BLOCK_PARAGRAPH = 1`, `BLOCK_VERSE = 2`, the same constants as `src/userdata.rs` (`marks.ts:1-7`).
- `sync.ts` turns a `SyncStatus` into toasts and translates the shell's "sync folder inside the library" error by matching its exact English text (`sync.ts:12-17`).
- Rendered pages are parsed with `page.ts`, `bible.ts`, `parallel.ts`, which read the `pergament://` links [render](../publications/render.md) writes.

Citations: `ui/src/lib/api.ts:1-16`, `ui/src/lib/types.ts:1-12`, `ui/src/lib/settings.ts:1-24`, `ui/src/lib/marks.ts:1-7`, `ui/src/lib/sync.ts:12-17`, `ui/src/lib/display.ts:4`.

## Connected to

- **owns:** UI-only state (view, scroll, settings) and the client side of the link scheme.
- **owned-by:** `ui/src/app.tsx`.
- **joins:** [tauri commands](../shell/commands.md) (all data), [render](../publications/render.md) (link scheme), [locales](locales.md) (`t()`), [folder sync](../sync/folder-sync.md) (status display).
- **looks-like-but-is-not:** `docs/screenshots` mock backend `scripts/screenshots/mock.js`, which replaces `invoke` with invented data for screenshots only.

## If you change this

- **Hits:** a command or struct field renamed on the Rust side: `api.ts` and `types.ts` have to follow, and nothing fails to compile if they do not; the exact error text in `sync.ts`; `scripts/screenshots/mock.js`, which fakes the commands the screenshot run calls; `*.smoke.test.tsx` view tests, which use `fixtures.ts`.
- **Does not hit:** the core crate and the CLI.

## Surfaces

| Surface | Role |
|---|---|
| Webview windows `main`, `display`, `note` | run this code |
| `scripts/screenshots/` | drives the same UI with a mock backend |

## See

- Source: `ui/src/lib/`, `ui/src/views/`, `ui/src/components/`, `ui/src/app.tsx`
