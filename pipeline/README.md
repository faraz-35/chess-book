# Pipeline status

The automated OpenCode/GLM drafting and repair pipeline is **obsolete**.
The old code and [prompt templates](../prompts/README.md) remain for
compatibility. An incomplete spec can still trigger that path, which can
call an external model and commit files.

The following tools remain active for [directly authored lessons](../docs/authoring.md).

| File | Current role |
| --- | --- |
| `generate.mjs` | Compile a section with `"hand-made": true` and `spec.fixedSteps` via `buildAuthored` |
| `queue.mjs` | Track sections and rebuild the contents index |
| `validate.mjs` | Check chess legality, visual lessons, narration references and PGN replay |
| `validate.test.mjs` | Check lesson behavior, historical positions and coverage |
| `log.mjs` | Append timestamped progress entries |
