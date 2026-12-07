---
type: object
cluster: shell
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: src-tauri/src/app_update.rs
description: Updating the app itself from GitHub releases: find, verify the signature, replace the files.
---

# app updater

Updates the running app from its GitHub releases: finds a newer signed release for the way the app was installed, checks its signature and puts it in place (`src-tauri/src/app_update.rs:1-3`). This is not Tauri's updater plugin; `tauri.conf.json` has no updater section.

## Why this shape

The app can only replace what it owns. `InstallKind` decides: `Nix` and `Manual` (packages, flatpak, macOS, root-owned prefix) never self-update and only show the release page; `AppImage(path)` replaces the image; `Zip { bin_dir }` replaces both binaries, the CLI first and the app last so a failure leaves the old app running (`:30-79`, `:299-322`). The version to install is fetched again in `install_app_update` and must equal what the page asked for, so nothing the page sends decides what is installed (`src-tauri/src/lib.rs:1462-1476`).

## Shape

- Source of truth: `RELEASES_URL = https://api.github.com/repos/pergament-project/pergament/releases/latest` (`:24-25`). The shell's client only allows `github.com` and `githubusercontent.com` hosts (`src-tauri/src/lib.rs:1418-1423`).
- Asset names: `pergament-<v>-linux-<arch>.zip` for zip installs; `Pergament-<v>-<arch>.AppImage`, falling back to `Pergament-<v>-linux-<arch>.AppImage` for releases up to 1.7.0; each needs `<name>.sig` beside it (`assets_for`, `:157-181`).
- Verification: minisign with `PUBLIC_KEY`, and the signature's trusted comment must name the file (`file:<name>`), so an older genuine release cannot be passed off as a newer one's file (`verify_file`, `:213-262`).
- Release notes shown in the UI are the text after the `<!-- changes -->` marker (`NOTES_MARKER`, `release_notes`, `:28`, `:150-154`).
- Non-unix targets: `install` always returns "cannot be updated" (`:323-325`).

Citations: `src-tauri/src/app_update.rs:1-3`, `:22-79`, `:150-262`, `:299-325`; `src-tauri/src/lib.rs:1418-1476`.

## Connected to

- **owns:** the install-kind detection and the signature check.
- **owned-by:** the commands `check_app_update`/`install_app_update` in [tauri commands](commands.md) (`lib.rs:1434`, `:1464`).
- **joins:** [http client](../network/net.md) (restricted host list), the release workflow that produces the assets and `.sig` files (`.github/workflows/release.yml`), `.github/workflows/release.yml` ("Prepare release notes" writes the marker, `:68-72`).
- **looks-like-but-is-not:** AppImageUpdate with `.zsync`, an external tool the AppImage can be updated with; `scripts/package-bundles.sh` writes that file separately.

## If you change this

- **Hits:** the release workflow (`.github/workflows/release.yml`) asset names and `.sig` upload, the marker step in `release.yml`, the repo owner or name (the URL is hardcoded), the signing key: `PUBLIC_KEY` must match the private key the workflow signs with; the UI's update dialog (`ui/src/components/app-update.tsx`).
- **Does not hit:** publication catalog updates (`src/updates.rs`), which update content, not the app.

## Surfaces

| Surface | Role |
|---|---|
| UI update dialog | asks, shows notes, starts the install |
| GitHub releases | the only source |

## See

- Source: `src-tauri/src/app_update.rs`; workflow `.github/workflows/release.yml`
