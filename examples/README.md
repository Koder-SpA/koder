# Examples

These files are the real output of koder on a small React (Vite) project. Nobody edits them.

| File | Command |
|---|---|
| [doctor-before.txt](doctor-before.txt) | `koder doctor`, in a project without the harness |
| [doctor-before.json](doctor-before.json) | `koder doctor --json`, in the same project |
| [add.txt](add.txt) | `koder add --agent claude-code,codex --yes` |
| [doctor-after.txt](doctor-after.txt) | `koder doctor`, after `koder add` |
| [doctor-after.json](doctor-after.json) | `koder doctor --json`, after `koder add` |

The two warnings that remain need a person: koder does not write your tests or describe your project.

To create them again:

```bash
pnpm install
pnpm examples
```

[`scripts/examples.ts`](../scripts/examples.ts) creates the project in a temporary folder, runs the CLI and saves what it prints. It needs no network. `pnpm examples:check` fails when the files are out of date, and `pnpm test` does the same.
