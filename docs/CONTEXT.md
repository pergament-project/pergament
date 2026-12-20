# docs: reference and generated files

## Reference (stable, edit by hand)

- [FORMAT.md](FORMAT.md): the `.jwpub` format, download services, `.jwlibrary` backups, merging, sync, Markdown export.
- [TRANSLATING.md](TRANSLATING.md): how locales work and how to add one.

## Product (read by tooling, keep the path)

- `release-notes-latest.md`: read by `.github/workflows/release.yml` when it prepares release notes.
- `release-notes/<version>.md`: the finished `release-notes-latest.md` of each past release, archived when the next one starts.
- `screenshots/`: produced by `scripts/screenshots/run.mjs`, shown in [README.md](../README.md). They contain invented data only.
