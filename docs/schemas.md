# JSON formats

koder writes two JSON formats that other programs can read. Each one has a [JSON Schema](https://json-schema.org) in the 2020-12 version, and the tests check the real output of the CLI against it.

| Format | Schema |
|---|---|
| `.koder/harness.json` | [`schemas/harness.schema.json`](../schemas/harness.schema.json) |
| `koder doctor --json` | [`schemas/doctor-report.schema.json`](../schemas/doctor-report.schema.json) |

## `.koder/harness.json`

koder writes this file and you commit it. It records the framework, the agents, the skills, the MCP servers added from the catalog and a hash of each official file, so that a later `koder add` can tell an outdated file from one that your team edited. Do not edit it by hand.

`schema` is the version of the format. koder stops when it finds a higher one than it knows.

## `koder doctor --json`

The report has the score, a count for each severity and every finding. `rule` is one of the [rules of doctor](doctor.md). There is a complete one in [`examples/doctor-before.json`](../examples/doctor-before.json).

```bash
npx @koder-spa/koder doctor --json | jq -r '.diagnostics[] | select(.severity == "error") | .fix'
```

The exit code is 0 even when there are errors. Add `--min-score` to make it fail. New versions of koder can add rules, so do not depend on a closed list.
