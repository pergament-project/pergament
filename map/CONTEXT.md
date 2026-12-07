# Pergament map: how to walk it

## Walk

1. Entry file [AGENTS.md](../AGENTS.md), then [map/AGENTS.md](AGENTS.md).
2. Pick the cluster in [objects/](objects/CONTEXT.md), open its `_index.md`, then one card.
3. Follow the card's `See` link to source. Source wins over the card.

## Universes

- **live**: in force; implement and cite against it.
- **leftover**: still present, no longer the main path.
- **ghost**: named or filed but not wired; do not implement against it.

Every card starts `live` and `stub`. Universe is only changed after reading the code.

## Name collisions (to confirm while filling cards)

- `pergament` is the core crate and CLI (`src/`), `pergament-app` is the Tauri shell (`src-tauri/`), Pergament is the product.
- "Library" is both the on-disk store of imported publications (`src/library.rs`) and a screen in the UI; `.jwlibrary` is the backup and sync file format, not that store.

## Outside consumers

Found by searching one machine and this repo, not by asking the owner; the repo has no file that names them, and some (the `pergament-docs` repo) cannot be checked from the tree. A few are also noted on the card they hit (the updater, the locales).

| Consumer | What it depends on | Hits |
|---|---|---|
| apt clients of released `.deb`s | `https://pergament-project.github.io/pergament/apt/` in `packaging/apt/pergament.sources` and the signing key | `scripts/package-apt.sh`, `release.yml` `apt-repo` job |
| `pergament-project/pergament-docs` (separate repo) | copies content from `README.md`, `CONTRIBUTING.md`, `docs/TRANSLATING.md`, `docs/FORMAT.md` and `docs/screenshots/` by hand | those files' paths and headings |
| `scripts/install.sh` piped from `raw.githubusercontent.com/.../main/` | that script's path on `main` | `scripts/install.sh` |
| In-app updater | `RELEASES_URL` (repo owner and name), asset names `pergament-<v>-linux-<arch>.zip` and `Pergament-<v>-<arch>.AppImage` with `.sig` files, the signing key, the `<!-- changes -->` marker | [app updater](objects/shell/app-update.md), `scripts/package-bundles.sh`, `.github/workflows/release.yml` |
| AppImageUpdate (external tool) | the `.zsync` file next to the AppImage and its embedded update information | `scripts/package-bundles.sh` |
| `gst-plugin-tauri` git dependency | tag `gst-plugin-tauri-v0.0.1`, output hash in `flake.nix` | `src-tauri/Cargo.toml`, `flake.nix` |
| Future Scoop bucket | Windows portable zip name and SHA-256 | [MAINTAINERS.md](../MAINTAINERS.md) |
| `edurbs/pergament` remote | a fork configured as git remote `edurbs` | none in tree |
| Local scratch | untracked `.superpowers/sdd/` (iOS port notes), `.claude/worktrees/` | none; not part of the repo |

Not found: cron jobs, systemd timers, or agent configs that hardcode a path into this repo. Claude session history under `~/.claude/projects/` mentions it, but is not a consumer.
