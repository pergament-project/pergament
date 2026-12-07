---
type: object
cluster: ui
universe: live
status: verified
verified_on: 2026-12-07
verified_at: e2efbc3
entity: ui/src/locales
description: Translation files keyed by the English text, and the tools and checks that keep them consistent.
---

# locales

The interface translations: one file per language in `ui/src/locales/`, registered in `index.ts`; English is the source language and has no file (`ui/src/locales/index.ts:6-8`).

## Why this shape

Texts are keyed by their English wording, so there are no ids to keep in step: a missing or empty translation stays English (`Locale.texts`, `index.ts:13-14`). The consequence is that the English text in `t("…")` is the key, and the tooling finds keys by scanning source for literal `t("…")` or `` t(`…`) `` calls; texts passed any other way (label props, lists of names) are invisible to it (`ui/src/locales/tools.ts:3-9`). Reading-plan and book names are therefore keyed literally (`ui/src/lib/reading-plans.ts`).

## Shape

- `locales: Locale[]` with `code`, own-language `name`, BCP 47 `tag`, `texts` (`index.ts:5-24`); currently `de`, `pt-BR`, `fr`, `it`.
- `bun run i18n` checks coverage and errors (duplicate codes, mismatched `{markers}`); `bun run i18n:new <code> <name> <tag>` scaffolds a file and registers it (`scripts/i18n.ts:1-5`). The logic lives in `tools.ts` so it can be tested without file access.
- `bun run format:locales` rewrites files to the fixed layout, one `"English": "translation",` per line, keys quoted (`CONTRIBUTING.md`, "Checks").
- Interface language and publication language are separate settings (`ui/src/lib/i18n.ts:3`).

Citations: `ui/src/locales/index.ts:5-24`, `ui/src/locales/tools.ts:3-9`, `scripts/i18n.ts:1-5`, `ui/src/lib/i18n.ts:3`.

## Connected to

- **owns:** the language list and the key convention.
- **owned-by:** `ui/src/lib/i18n.ts` (`t`, `setUiLang`).
- **joins:** [docs/TRANSLATING.md](../../../docs/TRANSLATING.md) (contributor guide), CI job `frontend` in `.github/workflows/frontend-checks.yml` (`bun run i18n`, locale format check, locale tests, `:17-23`), [ui state](state.md) for the strings that must match Rust error text.
- **looks-like-but-is-not:** the UI's `t()` of publication content: publication text comes in the publication's own language, not from these files.

## If you change this

- **Hits:** changing an English string changes its key: every translation of it silently falls back to English; `docs/TRANSLATING.md` and the `pergament-docs` copy of it; the frontend CI job; `scripts/i18n.ts` when the layout of a locale file changes.
- **Does not hit:** the Rust side, which has no translations; error texts from Rust arrive in English.

## Surfaces

| Surface | Role |
|---|---|
| Translators (contributors) | edit `de.ts`, `fr.ts`, … by pull request |
| CI | `frontend-checks.yml` on every pull request |

## See

- Source: `ui/src/locales/`, `scripts/i18n.ts`; guide `docs/TRANSLATING.md`
