---
type: object
cluster: network
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/mediator.rs
description: The public media catalog: video and audio categories and recordings, cached with a ttl.
---

# media catalog

The public media catalog (`apis/mediator/v1/categories`): categories of video and audio recordings, fetched per language and cached locally (`src/mediator.rs:1-3`, `:18`). Code: `Category`, `Media`; roots `VideoOnDemand` and `Audio` (`:24-25`).

## Why this shape

A response replaces the cached file only after it parses, and it is fetched into its own temp file so concurrent refreshes never share a partial download. If a refresh fails, a stale copy is used and kept for five minutes (`RETRY_AFTER`) before the network is tried again, so the app stays usable offline (`:333-380`). Keys and image paths are validated before use (`valid_key`, `safe_image_path`, `:170`, `:280`).

## Shape

- `category(client, cache, lang, key, detailed, ttl)` is the entry point (`:311`); `parse` reads one response (`:289`).
- Images come from `IMAGE_BASE` and are chosen from size and ratio lists (`:21`, `:164-167`).
- `Media::map_images`, `Category::find` (`:58`, `:78`).

Citations: `src/mediator.rs:1-30`, `:164-170`, `:280-380`.

## Connected to

- **owns:** the cached category files.
- **owned-by:** shell commands that list media (`src-tauri/src/lib.rs:267`, `:291`).
- **joins:** [http client](net.md); [download](remote.md) (`remote::download_media` takes a `Media`).
- **looks-like-but-is-not:** the publication [catalog](catalog.md); and pub-media links (`remote::media_links`), which resolve a single recording by key from a publication link.

## If you change this

- **Hits:** the Media screens in the UI, recording download (`src/remote.rs:14`), the media table of the [library](../publications/library.md), cache key validation (`src/cache.rs:103`), the `jwmedia:` image URLs (`src-tauri/src/api.rs:1085-1105`), `docs/FORMAT.md` "Media catalog (mediator)".
- **Does not hit:** publication import, user data, sync.

## Surfaces

| Surface | Role |
|---|---|
| UI media views | read |

## See

- Source: `src/mediator.rs`; spec: `docs/FORMAT.md` "Media catalog (mediator)"
