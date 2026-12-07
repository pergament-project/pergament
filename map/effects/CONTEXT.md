# effects: if you are changing X, open these cards

A catalog, not a spec. Each row names the cards whose "If you change this" section covers the change. If a row and a card disagree, the card is right: fix the row. What points into the repo from outside is in [CONTEXT.md](../CONTEXT.md#outside-consumers).

## Core data

| If you change | Open |
|---|---|
| `.jwpub` unpacking, limits, hash checks | [jwpub](../objects/publications/jwpub.md), [import](../processes/import-publication.md) |
| Library folder layout, `dir_name`, index schema | [library](../objects/publications/library.md), [search](../objects/search/search.md), and `Auto::in_library` via [automatic backups](../objects/userdata/autobackup.md) |
| Decoding or document and Bible structure | [reader](../objects/publications/reader.md), then [render](../objects/publications/render.md), [search index](../objects/search/search-index.md) |
| The `pergament://` link scheme or sanitizer | [render](../objects/publications/render.md), [ui state](../objects/ui/state.md) |
| Search schema or query rules | [search](../objects/search/search.md), [search indexing](../processes/search-index.md) |
| What gets indexed, block anchors | [search index](../objects/search/search-index.md) |

## Network

| If you change | Open |
|---|---|
| Allowed hosts, pacing, User-Agent | [http client](../objects/network/net.md) |
| Download verification or the identity check | [download](../objects/network/remote.md), [download a publication](../processes/download-publication.md), [http client](../objects/network/net.md) |
| Catalog queries or cache | [catalog](../objects/network/catalog.md), [download a publication](../processes/download-publication.md) |
| Update detection (`src/updates.rs`) | [download a publication](../processes/download-publication.md) step 5, [catalog](../objects/network/catalog.md) |
| CLI subcommands or flags (`src/main.rs`) | no card; the CLI has no shell state. See `tests/cli.rs`, the README "Command line" section |
| Video and audio catalog | [media catalog](../objects/network/mediator.md), [download](../objects/network/remote.md) |

## User data and sync

| If you change | Open |
|---|---|
| User data schema, fingerprint tables, backup format | [user data](../objects/userdata/userdata.md), [snapshot](../objects/sync/snapshot.md), [backup and restore](../processes/backup-restore.md) |
| Rolling backup names or pruning | [automatic backups](../objects/userdata/autobackup.md), [folder sync](../objects/sync/folder-sync.md) (device file names), `docs/FORMAT.md` "Sync" |
| Restoring or merging a backup | [backup and restore](../processes/backup-restore.md), then [sync round](../processes/sync-round.md) and [folder sync](../objects/sync/folder-sync.md): a restore can drop the sync bases |
| Backup and sync settings or state JSON (`auto.rs`) | [tauri commands](../objects/shell/commands.md), [automatic backups](../objects/userdata/autobackup.md), [folder sync](../objects/sync/folder-sync.md) |
| Playlist tables, playlist media, `Pergament-media/` | [user data](../objects/userdata/userdata.md), [folder sync](../objects/sync/folder-sync.md); `src/playlist.rs` has no card |
| Markdown export | [notes export](../objects/userdata/notes-export.md) |
| Sync file names, state, bases | [folder sync](../objects/sync/folder-sync.md), [snapshot](../objects/sync/snapshot.md), [sync round](../processes/sync-round.md) |
| Merge rules or the mass-delete guard | [snapshot](../objects/sync/snapshot.md), [user data](../objects/userdata/userdata.md), [sync round](../processes/sync-round.md) |

## Shell, UI, release

| If you change | Open |
|---|---|
| A Tauri command name or payload | [tauri commands](../objects/shell/commands.md), [ui state](../objects/ui/state.md) (`api.ts`, `types.ts`) |
| Window labels, capabilities, CSP | [tauri commands](../objects/shell/commands.md), [ui state](../objects/ui/state.md) |
| Self-update, release asset names, signing | [app updater](../objects/shell/app-update.md), [update the app](../processes/app-update.md), [scripts/CONTEXT.md](../../scripts/CONTEXT.md) |
| CI workflows and job names (`.github/workflows/`) | [scripts/CONTEXT.md](../../scripts/CONTEXT.md) for the release chain, [locales](../objects/ui/locales.md) for `frontend-checks.yml` |
| A UI string in `t("…")` | [locales](../objects/ui/locales.md) |
| Locale file layout or language list | [locales](../objects/ui/locales.md), [docs/TRANSLATING.md](../../docs/TRANSLATING.md) |

## Outside the tree

Renaming or moving `README.md`, `CONTRIBUTING.md`, `docs/TRANSLATING.md`, `docs/FORMAT.md`, `docs/screenshots/`, `scripts/install.sh` or `packaging/apt/` hits the consumers listed in [CONTEXT.md](../CONTEXT.md#outside-consumers), which are listed in that file rather than on every card.
