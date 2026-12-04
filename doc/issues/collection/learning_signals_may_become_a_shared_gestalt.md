learning signals may become a shared gestalt

theadoc views report what a learner did as signal buckets synced through Olymp under `theadoc/signal/v1/` (see theadoc doc/signals.md): `{ v, source, ref, label, day, effort, scored, scoreSum, count, last }`, where a ref is `namespace:value`, e.g. `topic:bezier curves`, `vie-word:xin chào`, `wikidata:Q36`.

`topic:` values already follow the core name identity (NFC, White_Space collapsed, full case folding), so a `topic:` ref maps to a topic record ID. Once desktop or mobile read signals, consider a core schema for the ref syntax and the bucket shape. Until then they stay theadoc's own records.
