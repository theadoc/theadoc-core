# Implementation plan

## First consumable slice

Use Draft 2020-12 schemas in `note/v1.json`, `topic/v1.json`, `artifact/v1.json`, `fact/v1.json`, `skill/v1.json` and `learning-event/v1.json`. They share the header and reference definitions in `common/v1.json`. Use the record's `kind` to select its schema in the pinned revision. Register all seven local schemas by their declared `$id` so relative `$ref` values resolve offline. The schema URIs serve as registry identifiers. This is a data dependency with no Thia runtime.

The rounding attempt, unscored Bézier engagement and image note are in [records.json](examples/v1/records.json), with the records they reference. The expected equal and distinct pairs are in [identity.json](examples/v1/identity.json). Producers and consumers implement the identity rules in [core.md](core.md).

## Validate offline

With CPython 3.14 and `jsonschema` 4.18 or later installed in the validation environment, run from this repository root.

```sh
python3.14 scripts/validate_examples.py
```

The command checks the schemas, validates the fixtures, resolves their typed record references from the local examples, and checks the identity vectors using Unicode 16.0.0. The attachment fixture validates the image reference shape. Consumers can also validate the JSON records with another Draft 2020-12 validator using the same local schema registry.

## Pin a revision

In a Git checkout of the source, obtain the full commit ID with `git rev-parse HEAD` after the schema slice is committed. In the consuming repository set `GESTALTS_URL` to the source repository URL and `GESTALTS_COMMIT` to that full ID. From its root, run the following once and commit the resulting submodule pin.

```sh
git submodule add "$GESTALTS_URL" vendor/thia-gestalts
git -C vendor/thia-gestalts checkout --detach "$GESTALTS_COMMIT"
git add .gitmodules vendor/thia-gestalts
```

Fetch pinned dependency files during setup. Once they are present, use the validation command in the vendored directory with network access disabled. The `v1.json` paths identify the representation. The full Git commit pins the exact file contents. When changing a published representation, add a new versioned path and schema ID.

For a source snapshot without Git metadata, vendor these files and verify the slice fingerprint `b30ad2b92d0e711fa362b113400569158fe9c8dd62727f4d3a796691a695f0b5` at the snapshot root. Save the verified fingerprint with the dependency pin.

```sh
LC_ALL=C sha256sum artifact/v1.json common/v1.json core.md examples/v1/*.json \
  fact/v1.json learning-event/v1.json note/v1.json scripts/validate_examples.py \
  skill/v1.json topic/v1.json | sha256sum
```

## Next slice

Add annotation, question, entity, claim, flashcard and task. Validate an annotation on an artifact and an offline-created flashcard. Keep academic records and FSRS scheduler state app-owned. Exercise the shared fixtures in the browser producer and desktop consumer once those integrations are available.
