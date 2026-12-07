---
type: object
cluster: publications
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/reader.rs
description: Read access to one imported publication: documents, Bible books and chapters, notes and decoded content.
---

# reader

`Publication` is an open handle on one imported publication's SQLite database, with the key needed to decode its content (`src/reader.rs:13-19`, `:93-124`).

## Why this shape

Content columns are encrypted and compressed. The key is derived from the publication's identity, not stored: `ContentKey::new(meps_language, symbol, year, issue_tag)` (`:96-101`, `src/crypto.rs:63`), and `decode` inflates the result with a cap (`MAX_DECODED_SIZE`, `src/crypto.rs:23`). So an `Entry` is enough to read a publication, and a wrong entry fails to decode.

## Shape

- `Publication::open(library, entry)`; `is_bible` is true when the database has a `BibleChapter` table (`:93-117`).
- Documents: `documents`, `document`, `document_by_meps_id`, `key_symbol`, `toc`, `cover_image` (`:166-226`, `:419-483`).
- Bible: `bible_books`, `chapter`, `verse_ref`, `last_verse`, `outline`, `study_notes`, `footnotes_for_verses`, `citations_for_verses`, `guide_extracts`, `citation_extract` (`:297-420`, `:499-700`, `:827-892`).
- Daily text: `dated_text`; book video: `book_video` (`:242`, `:616`).
- Table semantics live in `docs/FORMAT.md`; the encoding in "Content encoding".

Citations: `src/reader.rs:13-124`, `src/crypto.rs:23`, `:63-90`.

## Connected to

- **owns:** the decode step and the structure types the UI shows (`DocumentInfo`, `Chapter`, `TocNode`, `StudyNote`).
- **owned-by:** none; opened per use from an `Entry`.
- **joins:** [library](library.md) (`db_path`, `publication_dir`), [render](render.md) (renders what `reader` decodes), [search](../search/search.md) (indexes decoded blocks), [notes export](../userdata/notes-export.md) (resolves note anchors).
- **looks-like-but-is-not:** [render](render.md): reader returns decoded HTML and structure, render makes it safe.

## If you change this

- **Hits:** `render.rs` (`Renderer` takes `&Publication`), `navigate.rs`, `search.rs` index building, `note_markdown.rs` anchors, the response shapes the UI reads (serde-serialized structs: field renames break `ui/src/lib/types.ts` and callers).
- **Does not hit:** download, catalog and sync code.

## Surfaces

| Surface | Role |
|---|---|
| Render, navigate | read |
| Search indexer, note export | read |
| UI (through shell commands) | read |

## See

- Source: `src/reader.rs`, `src/crypto.rs`; spec: `docs/FORMAT.md`
