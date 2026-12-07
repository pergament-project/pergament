---
type: object
cluster: publications
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/jwpub.rs
description: Opening a .jwpub archive, verifying its hashes and unpacking it with limits. All input is untrusted.
---

# jwpub archive

A `.jwpub` is a zip holding `manifest.json` and a `contents` zip. `JwPub` opens it, checks the contents hash and unpacks it safely (`src/jwpub.rs:1`, `:15-16`, `:39-44`).

## Why this shape

Files come from the user or the network, so every step is bounded: the manifest is read with a size cap, `contents` is spooled to an anonymous temp file while being hashed (never held in memory) and rejected over `max_contents_size` (`:54-85`). Unpacking rejects path traversal, links, duplicates and oversize input (`extract_to`, `:96-100`). Defaults are 4 GiB contents, 8 GiB expanded, 100,000 entries, far above real publications (`Limits`, `:18-35`).

## Shape

- `JwPub::open`, `open_with_limits`, `from_reader` (`:46-54`); `from_reader` fails unless the contents SHA-256 equals `manifest.hash` (`:86`).
- `extract_to(dest)`: `dest` must be an existing empty directory (`:98`).
- `verify_db_hash(manifest, db)`, `inspect_db(path) -> PublicationInfo`, `open_db(path)` (`:189-221`).
- The manifest parser is `src/manifest.rs`; the file format is documented in `docs/FORMAT.md` "Outer container", "manifest.json".

Citations: `src/jwpub.rs:1-100`, `:189-221`.

## Connected to

- **owns:** the safety limits for archives.
- **owned-by:** [library](library.md) (`import_checked` is the only caller in the core crate that unpacks).
- **joins:** `manifest.rs` (parse and size cap), [reader](reader.md) (reads the unpacked database via `open_db`).
- **looks-like-but-is-not:** `.jwlibrary` and `.jwlplaylist` backups, which are unpacked by `unpack_backup` in [user data](../userdata/userdata.md) with their own manifest.

## If you change this

- **Hits:** [library](library.md) `import`; downloads in [remote](../network/remote.md), which import through it; the unpacking limits (raising them widens what untrusted input can cost); `docs/FORMAT.md` "Outer container".
- **Does not hit:** rendering and search, which read the already unpacked database.

## Surfaces

| Surface | Role |
|---|---|
| CLI `pergament import`, UI import, downloads | all reach it through `Library::import` |

## See

- Source: `src/jwpub.rs`, `src/manifest.rs`; spec: `docs/FORMAT.md`
