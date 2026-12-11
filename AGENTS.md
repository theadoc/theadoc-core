# theadoc-core

The record formats theadoc apps share: JSON schemas for notes, topics, artifacts, annotations, cards and learning events (`gestalts/`, `common/`), the rules around them (`doc/core.md`, `doc/folder.md`) and fixtures (`examples/`). Apps vendor this repository by commit, with their own `scripts/vendor-gestalts.sh`.

## Changing formats

- Never edit a released schema version: add the next one (`gestalts/<kind>/v<n+1>.json`) and point `scripts/validate_examples.py` at it.
- Add fixtures for what changed under a new `examples/v<n>/`.
- Check with `uv run --with jsonschema --with referencing --python 3.14 python scripts/validate_examples.py`.

## Access

Other theadoc repos are checked out as sibling projects. Feel free to read them, ask for access if lacking. Do not guess at their contents.

## Git

- Always commit cleanly to main. Never create feature branches or leave branches lying around.
