# Map schema: node types and statuses

## Node types (closed)

- `object`: a noun, one per owning module or file. Template: [object.md](../_templates/object.md).
- `process`: a verb, a movement that actually runs. Template: [process.md](../_templates/process.md).

## Frontmatter

| Key | Values |
|---|---|
| `type` | `object`, `process` |
| `cluster` | `publications`, `network`, `userdata`, `sync`, `search`, `shell`, `ui` (objects only) |
| `universe` | `live`, `leftover`, `ghost` |
| `status` | `stub`, `verified`, `stale` |
| `verified_on`, `verified_at` | date and commit of the last check (required when `status: verified`) |
| `entity` | repo path of the owning file or folder |
| `description` | one line, shown in the generated index |

`verified` requires a date, a commit and `path:line` citations in the card.
