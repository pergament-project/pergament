---
type: object
cluster: publications
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/render.rs
description: Decoded publication HTML rewritten and sanitized into safe HTML with pergament:// links.
---

# render

Turns decoded publication HTML into clean, sanitized HTML. Decoded content is untrusted: it is rewritten (links, images, footnote and cross-reference markers) and then passed through an allow-list sanitizer, as is everything else in the output (`src/render.rs:1-8`).

## Why this shape

The UI never receives raw publication HTML. Links are rewritten to the `pergament:` scheme so the viewer can route them without knowing publication internals; anything not recognised is dropped (`rewrite_href` returns `None`) (`:10-11`, `:683-728`). A publication's own `<style>` is cleaned and scoped to its page (`scope_stylesheet`).

## Shape

- `Renderer::new(&Publication, RenderOptions { media_base, standalone })`: images are dropped when `media_base` is `None` (`:26-40`, `:106`).
- Link forms: `pergament://bible/{b}:{c}:{v}[-…]`, `pergament://pub/{lang}:{meps_document_id}/…`, `pergament://verse/…`, `pergament://note/…` (a `jwpub://c/…$…` link), http(s) kept, `#fragment` kept if alphanumeric, `-`, `_` (`:683-728`).
- `links::Link::parse` is the reverse: it parses these targets and media links (`src/links.rs:26-60`).
- Study-pane structures: `ChapterStudy`, `VerseStudy`, `BookOverview` (`:44-95`).
- `file_url_for_dir` builds the `media_base` URL (`:767`).

Citations: `src/render.rs:1-40`, `:683-728`, `:767`; `src/links.rs:26-60`.

## Connected to

- **owns:** the `pergament://` link scheme (writer side).
- **owned-by:** `navigate::render` (`src/navigate.rs:169`), `src-tauri/src/api.rs:118`.
- **joins:** [reader](reader.md) (input), `links.rs` (reader side of the scheme), the UI which parses the same scheme (`ui/src/lib/bible.ts`, `page.ts`, `parallel.ts`, `markdown.ts`, `app.tsx`).
- **looks-like-but-is-not:** `search_index.rs`, which strips HTML into blocks for indexing rather than rendering.

## If you change this

- **Hits:** `links.rs` `Link::parse` and its tests; every UI file that matches `pergament://`; note text, which can contain `pergament://` links (`note_markdown::strip_app_links`, `src/note_markdown.rs:22`), so a scheme change would change existing notes' exports; the sanitizer allow-list (what the UI can ever display).
- **Does not hit:** publication import and decoding.

## Surfaces

| Surface | Role |
|---|---|
| UI | displays the output; routes the links |
| CLI `show` | prints the output |

## See

- Source: `src/render.rs`, `src/links.rs`, `src/navigate.rs`
