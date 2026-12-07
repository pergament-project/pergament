---
type: process
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
consumes: [../objects/shell/app-update.md, ../objects/network/net.md]
produces: [../objects/shell/app-update.md]
description: Checking for, downloading, verifying and installing a newer app release.
---

# update the app

A newer signed release replaces the running app, for installs the app is allowed to replace.

## Input → Movement → Output

The UI asks `check_app_update`; the shell fetches the latest GitHub release and answers with the version, notes and whether this install can update itself. On confirm, `install_app_update` fetches the release again, downloads the file and its signature, verifies, replaces and the UI restarts the app.

## Why this shape

The page only says which version it saw; what gets installed is decided again from GitHub, and the signature must name the file it signs (`src-tauri/src/lib.rs:1464-1503`, `src-tauri/src/app_update.rs:213-262`).

## Steps

1. `current_install_kind`; Nix builds never ask GitHub (`src-tauri/src/lib.rs:1431-1436`).
2. `github_client().get_json(RELEASES_URL)`; `available` compares versions and checks assets (`:1448-1454`, `app_update.rs:183-211`).
3. `install_app_update`: same release tag as asked, `assets_for`, download `.sig` then file into the cache's `app-update` folder (`:1464-1498`).
4. `verify_file` with `PUBLIC_KEY` (`:1500`).
5. `install` per kind; the folder is removed whatever happens (`:1501-1503`).
6. `restart_app` goes through the exit events, so the close backup and sync write run first (`:1555`).

## If you change this

- **Hits:** [app updater](../objects/shell/app-update.md), the release workflow's asset names and signing, `running_jobs` (an update waits for downloads).
- **Does not hit:** publication updates ([download](download-publication.md) step 5).

## Surfaces

| Surface | Role |
|---|---|
| UI update dialog | asks and shows |
| GitHub | source |

## See

- Objects: [app updater](../objects/shell/app-update.md)
