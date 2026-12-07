---
type: object
cluster: search
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/search_index.rs
description: Extracting indexable text blocks with anchors from decoded publication HTML.
---

# search index

Turns decoded HTML into `IndexedBlock`s: plain text plus the anchor a hit should open (`src/search_index.rs:9-17`).

## Why this shape

A hit must open at the right spot, so every block carries its anchor: `document` and `paragraph` for ordinary documents, `book`, `chapter` and `verse` for Bible chapters (`:9-17`). Blocks whose anchor cannot be read are counted in `unanchored` instead of silently dropped, and the count is stored per publication in `search_coverage` (`:19-23`, `src/search.rs:69-80`).

## Shape

- `extract_document_blocks(html, document)`: elements `p, div, h1…h6` anchored by paragraph number (`:143-154`).
- `extract_chapter_blocks(html, book, chapter)`: `span.v` verse spans anchored by verse id, only for the requested book and chapter (`:156-168`).
- The rewrite uses `lol_html`, the same HTML rewriter as [render](../publications/render.md) (`:4`).

Citations: `src/search_index.rs:5-23`, `:143-168`.

## Connected to

- **owns:** what counts as a block and how its anchor is read.
- **owned-by:** [search](search.md) (`index_publication`, `src/search.rs:371`).
- **joins:** [reader](../publications/reader.md) decodes the HTML first.
- **looks-like-but-is-not:** [render](../publications/render.md): that makes display HTML; this makes plain text.

## If you change this

- **Hits:** [search](search.md) result anchors and the UI's navigation from a hit; `tests/search_index.rs`; the markup assumptions (`span.v`, paragraph anchors) tie it to the publication HTML described in `docs/FORMAT.md` "Decoded HTML". A publication that is already `ready` with an unchanged `contents_hash` is not re-indexed (`begin_rebuild`, `src/search.rs:291-312`), so a changed extraction does not reach existing indexes by itself.
- **Does not hit:** display rendering, downloads.

## Surfaces

| Surface | Role |
|---|---|
| Search indexer | only caller |

## See

- Source: `src/search_index.rs`
