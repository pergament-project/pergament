# scripts: the release and packaging chain

Run from the repository root inside `devenv shell`. Each script states its own
usage in its header comment; this file only fixes the order.

## Sequence

1. `release.sh X.Y.Z` creates branch `release/vX.Y.Z`, sets the version everywhere (checked by `versions.sh`) and opens a pull request.
2. After the merge, `release.sh --tag X.Y.Z` tags `main` and pushes the tag.
3. The tag runs `.github/workflows/release.yml`, which calls:
   - `package.sh`: zip with binaries, icons and `bundle-install.sh` (shipped as `install.sh`)
   - `package-bundles.sh`: deb, rpm, AppImage and `.zsync`
   - `package-flatpak.sh`: flatpak from `packaging/flatpak/`
   - the release notes: the workflow itself puts `docs/release-notes-latest.md` and the `<!-- changes -->` marker in front of the notes GitHub generates (`release.yml`, "Prepare release notes")
4. `collect-debs.sh` then `package-apt.sh` build the signed apt repository from the last releases.

## Inputs and outputs

- Inputs: version `X.Y.Z`, a release build in `target/release`, the built UI, `docs/release-notes-latest.md`.
- Outputs: files in `target/package/`, GitHub release assets, the apt repository on Pages.

## Check

- `versions.sh X.Y.Z` fails unless all four manifests carry the version.
- `test-deb-apt-files.sh DEB` runs in the `linux-packages` job; `test-apt-repo.sh` is run by hand and needs Docker. Both cover the deb and the apt repository.
- Everything else is checked by the jobs in `release.yml`.

## Not part of the chain

- `install.sh`: user-facing source install, see [README.md](../README.md).
- `release-notes.sh`: prints install text and the marker, but no workflow or script calls it any more.
- `i18n.ts`: translation coverage, see [docs/TRANSLATING.md](../docs/TRANSLATING.md).
- `screenshots/`: see [CONTRIBUTING.md](../CONTRIBUTING.md#screenshots).
