---
type: object
cluster: userdata
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/note_export.rs
description: Notes exported to a folder as Markdown files, mirrored on each export.
---

# notes export

Writes every note as a Markdown file into a folder and keeps the folder in step with the data on each export (`src/note_export.rs:1-3`). Product word: "Markdown export"; the note-to-Markdown text conversion is `src/note_markdown.rs`.

## Why this shape

The folder may belong to the user (a notes vault). A manifest, `.pergament-export.json`, lists the files an earlier export wrote; only those are ever updated or removed, every other file is left alone (`:3-4`, `:19-20`). `dry_run` reports what would change (`export`, `:224`, `export_notes`, `:398-405`).

## Shape

- `export_notes(library, user, folder, dry_run)`: reads `user.all_notes(None)`, resolves each note against the publication [library](../publications/library.md) via `Publications`/`note_body_in`, builds `NoteFile`s, then `export` (`:398-415`).
- File names are limited to 80 characters and 200 bytes, with `Note` as fallback (`:22-26`).
- `ExportReport` is serialized camelCase for the UI (`:29-31`).

Citations: `src/note_export.rs:1-31`, `:224`, `:398-415`.

## Connected to

- **owns:** the export manifest format.
- **owned-by:** the shell command that calls it (`src-tauri/src/lib.rs:1245`).
- **joins:** [user data](userdata.md) (read only: `all_notes`), the publications [library](../publications/library.md) for note anchors; the format is documented in `docs/FORMAT.md` "Markdown export".
- **looks-like-but-is-not:** `.jwlibrary` backups; this export is one way and cannot be imported.

## If you change this

- **Hits:** the manifest version and file naming: users re-exporting into an existing folder depend on them to avoid duplicates or orphans; `docs/FORMAT.md` "Markdown export"; `tests/note_export.rs` and `tests/note_markdown.rs`; the single-note copy as Markdown, which uses `note_markdown::body` (`src-tauri/src/api.rs:1032`).
- **Does not hit:** sync and backups: they never read the export folder.

## Surfaces

| Surface | Role |
|---|---|
| Tauri command | runs the export, or a dry run |
| User's folder | receives files |

## See

- Source: `src/note_export.rs`, `src/note_markdown.rs`; spec: `docs/FORMAT.md` "Markdown export"
