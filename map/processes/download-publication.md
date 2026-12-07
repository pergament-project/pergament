---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/network/catalog.md, ../objects/network/net.md, ../objects/network/remote.md]
produces: [../objects/publications/library.md]
description: Looking up, downloading, verifying and importing a publication, and finding updates.
---

# download a publication

A catalog item or a key symbol becomes an imported publication, after every available check.

## Input → Movement → Output

The caller gives a request (symbol, language, issue) and usually the matching `CatalogItem`. `remote::download` asks the pub-media API for the file, checks the URL host, downloads with size, MD5 and SHA-1 expectations, imports with a validator that compares what arrived to what was asked for, and deletes the temp file.

## Why this shape

Download URLs from API responses are untrusted, and a correct hash of the wrong file is still wrong. So the host list guards the URL, the hashes guard the bytes, and the import validator guards the identity, but only when a `CatalogItem` was passed; without one that check is skipped (`src/net.rs:116-135`, `src/remote.rs:231-296`).

## Steps

1. `jwpub_links` for the request; first file wins; `check_url` (`src/remote.rs:236-243`).
2. Build `Expected` from catalog size and SHA-1 and pub-media MD5; a catalog and pub-media size mismatch fails (`:245-258`).
3. `Client::download` into `<symbol>_<lang>_<issue>.jwpub` with resume only when a hash is known (`:260-268`, `src/net.rs:241-258`).
4. `import_download` → `Library::import_checked` with the validator, then remove the temp file ([import](import-publication.md)) (`:269-296`).
5. Updates: `updates::available` compares each installed entry's `package_sha1` with the catalog's `Signature`, or sizes for older entries; some publication types are never checked (`src/updates.rs:47-80`).
6. Shell: `download_publication` (`src-tauri/src/lib.rs:1378`), `check_updates` (`:615`); CLI `download` (`src/main.rs:181`).

## If you change this

- **Hits:** the verification chain; the UI download and updates screens; `catalog` queries that supply `CatalogItem`.
- **Does not hit:** recordings, which use `download_media` with a separate flow.

## Surfaces

| Surface | Role |
|---|---|
| UI catalog and updates, CLI | start it |

## See

- Objects: [catalog](../objects/network/catalog.md), [http client](../objects/network/net.md), [download](../objects/network/remote.md)
