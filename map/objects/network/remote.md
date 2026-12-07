---
type: object
cluster: network
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/remote.rs
description: Looking up and downloading publications and recordings, verified, then imported.
---

# download

Fetches a publication or a recording: look up the file with the pub-media API, download it with verification, then import it like any user-supplied file (`src/remote.rs:1-2`, `:18`).

## Why this shape

The file is verified by everything available. Whether the result is what was asked for is checked only when the caller passes a `CatalogItem`; without one, the size, MD5 and identity checks that come from the catalog are skipped (`src/remote.rs:239-258`, `:273-296`). `download` sets expected size, MD5 (from pub-media) and SHA-1 (from the catalog item); a disagreement between catalog size and pub-media size is an error (`:231-262`). The download URL from the API passes `check_url` first (`:243`). The import validator then compares the imported symbol, language and issue with the catalog item, and refuses a mismatch (`import_download`, `:274-296`, via `Library::import_checked`).

## Shape

- `jwpub_links(client, req)`, `pub_media_url` build and read the pub-media lookup (`:59-80`).
- `download(client, library, download_dir, req, catalog_item, progress) -> Entry`; the temp `.jwpub` is removed afterwards (`:231-272`).
- Recordings: `media_links`, `media_url`, `download_media` verify size and MD5 against the catalog, save mp4, mp3 or m4a, and replace another quality of the same recording (`:137-230`, `:299-`).

Citations: `src/remote.rs:1-2`, `:59-80`, `:231-296`.

## Connected to

- **owns:** the lookup request and the pairing of catalog and pub-media metadata.
- **owned-by:** CLI `download` (`src/main.rs:181`), shell download commands (`src-tauri/src/lib.rs:305`, `:1394`).
- **joins:** [http client](net.md), [catalog](catalog.md), [media catalog](mediator.md), [library](../publications/library.md) (`import_checked`, media table), [jwpub](../publications/jwpub.md).
- **looks-like-but-is-not:** `src/updates.rs`, which only finds which installed publications have a newer catalog version; the actual update is a download again.

## If you change this

- **Hits:** the verification chain (changing which checks run changes what a bad file can do); `Library::import_checked` callers; the UI download progress; `docs/FORMAT.md` "Download links (pub-media)" and "Recordings".
- **Does not hit:** publications already imported; user data.

## Surfaces

| Surface | Role |
|---|---|
| CLI, UI | start downloads |

## See

- Source: `src/remote.rs`; spec: `docs/FORMAT.md`
