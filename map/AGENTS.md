# Pergament map: entry file

A map of the Pergament repo for agents who will change it. The source tree stays the source of truth; cards cite it and never replace it. Status: all 19 object cards and 6 of 7 process cards verified against commit `e2efbc3` on 2026-12-07; the `release` process card is a pointer stub; [effects/](effects/CONTEXT.md) is written and its Hits claims were re-checked.

## Where things live

| Path | What |
|---|---|
| [CONTEXT.md](CONTEXT.md) | How to walk the map, universes, name collisions, outside consumers |
| [_meta/schema.md](_meta/schema.md) | The closed set of node types and statuses |
| [objects/](objects/CONTEXT.md) | Nouns, in seven clusters, one card per owning module |
| [processes/](processes/CONTEXT.md) | Verbs: movements that actually run |
| [effects/](effects/CONTEXT.md) | "If I change X, which cards do I open" |
| `_templates/`, `_tools/` | Card templates; `index.py` and `links.py` |

## Route by question

| If you are asking | Go to |
|---|---|
| What is X? | the cluster index in `objects/<cluster>/_index.md` |
| What else moves if I change X? | [effects/CONTEXT.md](effects/CONTEXT.md), then the card's "If you change this" |
| What does the release chain do? | [scripts/CONTEXT.md](../scripts/CONTEXT.md), not a card |
| Where is the format documented? | [docs/FORMAT.md](../docs/FORMAT.md), cited by cards, never copied |

## Rules

- A card is `verified` only with a date, a commit and `path:line` citations. Otherwise it is `stub` or `stale`.
- Regenerate indexes with `python -I map/_tools/index.py map/objects/<cluster>`; never hand-edit `_index.md`.
