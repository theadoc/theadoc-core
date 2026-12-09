# Plain-file folders

A learner's Olymp base can be mirrored to a folder of plain JSON files and back. Tools that know nothing of Olymp can then read and write the learner's records, and the folder is a readable copy of everything. Every Olymp key has exactly one path and every path at most one key.

## Keys and paths

| Olymp key | Path |
|---|---|
| `gestalt/["<kind>","<id>"]` (core records) | `<kind>s/<id>.json`, so `notes/`, `topics/`, `artifacts/`, `annotations/`, `cards/`. A `name:<hex>` ID is written `name-<hex>` |
| `vizint/progress/"<view>"/<id>` (progress events) | `progress/<view>/<id>.json` |
| any other key `a/b/c` | `a/b/c.json`, each segment encoded as below |

A segment of another key is encoded byte-wise on its UTF-8 bytes: `A–Z a–z 0–9 . _ -` stay, every other byte becomes `%XX` (uppercase hex), and a leading `.` becomes `%2E`. An empty segment is `%`. A key whose first segment is one of the folder names above (`notes`, `topics`, `artifacts`, `annotations`, `cards`, `progress`) is encoded with its first segment prefixed by `%`, so the two kinds of path never collide. A view name in a progress path is encoded the same way.

Files and folders whose name starts with `.` are not records, and neither are Syncthing-style conflict copies, whose names contain `.sync-conflict-`. Tools keep their own state in dotfiles.

## Content

A file holds the record's value as JSON, UTF-8, ideally indented with two spaces and ending in a newline. Mirrors compare values, not bytes, so formatting changes are not edits. A core record's `kind` and `id` must match its path.

Attachments are written one way, from Olymp to `<path without .json>.files/<i>`, numbered from 0 in the record's file order. Editing them in the folder changes nothing in Olymp.

## Conflicts and deletions

When the base and the folder changed the same record differently, or Olymp holds several versions of it, the mirror writes one version to the record's path and every other one beside it as `<name>.sync-conflict-<UTC YYYYMMDD-HHMMSS>-<source>.json`. Edit the record's file to the merged result and delete the copies. Saving the record's file resolves the conflict in Olymp.

Deleting a record's file deletes the record, and a deleted record's file is removed. A mirror that would delete many records in one pass stops and asks first.
