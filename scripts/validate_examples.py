"""Validate the v1 fixtures against local schemas and the identity contract."""

import json
import re
import unicodedata
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource


ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / "examples" / "v1"
WHITE_SPACE = re.compile(
    "[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a"
    "\u2028\u2029\u202f\u205f\u3000]+"
)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def identity(record):
    return record["kind"], record["id"]


def name_id(name):
    name = unicodedata.normalize("NFC", name)
    name = WHITE_SPACE.sub(" ", name).strip(" ")
    if not name:
        raise ValueError("A normalized name must be nonempty")
    folded = unicodedata.normalize("NFC", name.casefold())
    return "name:" + folded.encode("utf-8").hex()


def main():
    if unicodedata.unidata_version != "16.0.0":
        raise SystemExit("Identity fixtures require Unicode 16.0.0 (such as CPython 3.14)")

    schemas = {
        path.parent.name: read_json(path)
        for path in ROOT.glob("*/v1.json")
    }
    for schema in schemas.values():
        Draft202012Validator.check_schema(schema)
    registry = Registry().with_resources(
        (schema["$id"], Resource.from_contents(schema)) for schema in schemas.values()
    )
    validators = {
        kind: Draft202012Validator(schema, registry=registry)
        for kind, schema in schemas.items()
        if kind != "common"
    }

    def validate(record):
        kind, record_id = identity(record)
        validators[kind].validate(record)
        if kind in {"topic", "artifact"} and record_id != name_id(record["name"]):
            raise ValueError(f"{kind} {record_id} does not match its name")

    records = read_json(EXAMPLES / "records.json")
    for record in records:
        validate(record)
    events = [record for record in records if record["kind"] == "learning-event"]
    if not any(event["type"] == "attempt" and event.get("score") == 0 for event in events):
        raise ValueError("Expected an attempt with a measured zero score")
    if not any(event["type"] == "engagement" and "score" not in event for event in events):
        raise ValueError("Expected an unscored engagement")
    identities = {identity(record) for record in records}
    if len(identities) != len(records):
        raise ValueError("Duplicate identity in records.json")
    for record in records:
        for reference in record.get("targets", []) + record.get("related", []):
            if identity(reference) not in identities:
                raise ValueError(f"Unresolved reference in records.json: {reference}")

    vectors = read_json(EXAMPLES / "identity.json")
    for relation, pairs in vectors.items():
        for left, right in pairs:
            validate(left)
            validate(right)
            if (identity(left) == identity(right)) != (relation == "equal"):
                raise ValueError(f"Expected {relation} identities: {left}, {right}")

    print("Validated v1 schemas, example records, local references and identity vectors.")


if __name__ == "__main__":
    main()
