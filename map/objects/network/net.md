---
type: object
cluster: network
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src/net.rs
description: Rate-limited, host-restricted HTTP client with verified resumable downloads.
---

# http client

The one HTTP client for the public jw.org services: honest User-Agent, rate limiting, retries with backoff, resumable and verified downloads (`src/net.rs:1-3`). Code: `Client`, `HttpConfig`.

## Why this shape

Download URLs inside API responses are untrusted. `check_url` refuses anything that is not https (unless `allow_plain_http`, "only for tests"), carries credentials, or is not on an allowed host: `jw-cdn.org`, `jw.org`, `download-a.akamaihd.net` or their subdomains (`:26-29`, `:116-135`). The User-Agent says it is an unofficial personal-use reader with no telemetry (`:21-25`). Default: at least 1 s between request starts, 4 retries, backoff 1 s up to 60 s (`:32-58`).

## Shape

- `get_json` with a size cap (`MAX_JSON_SIZE` 16 MiB) and `download(url, dest, expected, progress)` into a `.part` file (`:72`, `:223-260`, `part_path`, `:396`).
- Resume only when an MD5 or SHA-1 is expected, otherwise a partial file is deleted and restarted (`:252-258`). Unknown size is capped at 4 GiB (`:70`).
- `Expected { size, md5, sha1 }`: every check present is enforced; `verify_file` computes MD5, SHA-1 and size (`:60-68`, `:458-`). `file_sha1` is what [library](../publications/library.md) stores as `package_sha1` (`:444`).

Citations: `src/net.rs:1-135`, `:223-260`, `:396`, `:444-470`.

## Connected to

- **owns:** the allowed host list and the request pacing.
- **owned-by:** callers create a `Client` per operation (CLI `src/main.rs:123`, `:158`; shell `src-tauri/src/lib.rs:241`, `:264`).
- **joins:** [catalog](catalog.md), [media catalog](mediator.md), [download](remote.md).
- **looks-like-but-is-not:** the in-app updater's own download in `src-tauri/src/app_update.rs`, which updates the app itself.

## If you change this

- **Hits:** every network feature: catalog refresh, media lists, publication and recording download. Adding a host to `DEFAULT_HOSTS` widens where untrusted API responses can send downloads; a faster `min_interval` changes how the app looks to jw.org; the User-Agent text (README promises no telemetry); `docs/FORMAT.md` "Download services".
- **Does not hit:** import and reading of already downloaded files.

## Surfaces

| Surface | Role |
|---|---|
| CLI and shell | all network access goes through it |

## See

- Source: `src/net.rs`; spec: `docs/FORMAT.md` "Download services"
