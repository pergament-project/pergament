# Pergament: entry file for agents

Pergament is a desktop and command line reader for JW publications. A Rust
core library with a CLI (`pergament`), a Tauri shell (`pergament-app`) and a
React UI. Layout is fixed by Cargo, Vite and the flake; do not move folders.

## Where things live

| Path | What |
|---|---|
| `src/` | Core library and CLI (`pergament` crate): jwpub, catalog, search, sync, notes |
| `src-tauri/` | Tauri shell (`pergament-app`): commands in `api.rs`, updater in `app_update.rs`, config in `tauri.conf.json` |
| `ui/src/` | React UI: `views/`, `components/`, `lib/` (logic, tests beside it), `locales/` |
| `tests/` | Rust integration tests |
| `docs/` | Reference docs, see [docs/CONTEXT.md](docs/CONTEXT.md) |
| `scripts/` | Release and packaging chain, see [scripts/CONTEXT.md](scripts/CONTEXT.md) |
| `packaging/` | apt repo key and sources, flatpak manifest |
| `.github/` | Workflows, issue and PR templates, release note categories |

## Where to go for a task

| Task | Read |
|---|---|
| Build, run, check, commit rules | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Format of `.jwpub`, backups, sync | [docs/FORMAT.md](docs/FORMAT.md) |
| Add or fix a translation | [docs/TRANSLATING.md](docs/TRANSLATING.md) |
| What is X | [map/AGENTS.md](map/AGENTS.md) |
| What else moves if I change X | [map/effects/CONTEXT.md](map/effects/CONTEXT.md) |
| Cut or debug a release | [scripts/CONTEXT.md](scripts/CONTEXT.md) |
| Windows or Scoop packaging | [MAINTAINERS.md](MAINTAINERS.md) |
| User-facing behavior | [README.md](README.md) |

## Rules

- Changes reach `main` by pull request, with conventional commit titles.
- The checks are listed in [CONTRIBUTING.md](CONTRIBUTING.md#checks); run them inside `devenv shell`.
- Screenshots and test fixtures must not contain real publication text.
