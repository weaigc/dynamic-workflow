---
name: dynamic-workflow
description: >
  Author, validate, execute, and inspect Dynamic Workflow Markdown definitions
  using a bundled Node.js engine. Use when the user requests typed Mermaid
  workflows, staged execution with acceptance gates, or execution of an existing
  Dynamic Workflow definition.
---

# Dynamic Workflow

A workflow engine driven by **typed Mermaid flowcharts** in a single `.md` file.
Write the graph once; the CLI orchestrates execution, tracks state with verified
evidence, and generates HTML reports.

## CLI

The engine ships in `scripts/dw.cjs`, bundled with this skill. Resolve the
directory containing this `SKILL.md`, then set `DW_CLI` to the absolute path of
that script. Run it from the user's target directory so relative workflow and
artifact paths refer to the user's project. Node ≥ 18 is required; no npm install
is needed. The `.cjs` suffix also works inside projects using ES modules.

```bash
node "$DW_CLI" <command>
```

| Command | Purpose |
|---------|---------|
| `create "<description>"` | Generate a workflow-authoring prompt |
| `doctor <file.md>` | Validate structure; generate a local `workflowId` |
| `run <file.md>` | Start a new session |
| `run --session <id>` | Advance after submitting handoff + acceptance |
| `run --session <id> --choice "<branch>"` | Apply a branch at a `judge` / `human` gate |
| `submit ...` | Deliver handoff + acceptance via CLI (agent never edits JSON directly) |
| `view <file.md\|session-id>` | Generate HTML flow preview or full session report |

## Node types

| Declaration | Type | Behavior |
|-------------|------|----------|
| `START["Start"]:::start` | `start` | Auto-advances |
| `READ["Read files"]:::exec` | `exec` | Pauses; outputs prompt; needs handoff + acceptance |
| `WORK["Parallel checks"]:::exec-parallel` | `exec-parallel` | Forks N attempts; all must pass before advancing |
| `CHECK{"Quality ok?"}:::judge` | `judge` | Sub-agent adjudicates; apply exact branch + reason |
| `INPUT["Choose approach"]:::human` | `human` | Pauses; waits for the actual user to pick |
| `DONE["End"]:::end` | `end` | Terminates the session |

## Workflow file format

````markdown
# Title

## Task scope
originalRequest: "..."
subject: ...
targetRoot: /absolute/path
mode: analysis | implementation
workflowId: wf_<hash>   ← doctor writes this automatically

```mermaid
flowchart TD
    START["Start"]:::start
    ANALYZE["Analyse codebase"]:::exec
    CHECK{"Report complete?"}:::judge
    FIX["Fix gaps"]:::exec
    DONE["End"]:::end

    START --> ANALYZE
    ANALYZE --> CHECK
    CHECK -- pass --> DONE
    CHECK -- fail --> FIX
    FIX --> CHECK
```

## ANALYZE
<!-- thinking: high
outputs: [reportPath]
-->
<prompt text — dispatched verbatim to a sub-agent>

## CHECK
<!-- thinking: medium -->
<judge prompt>

### pass
Criteria for the pass branch.

### fail
Criteria for the fail branch.

## FIX
<!-- thinking: medium
inputs: [reportPath]
outputs: [reportPath]
-->
<prompt text>
````

### Node front-matter (optional HTML comment at top of `## NodeId` section)

```html
<!-- thinking: low|medium|high
inputs: [key1, key2]
outputs: [key3]
parallel: 3
-->
```

- **`thinking`**: hints the dispatching agent to set reasoning effort accordingly
- **`inputs`**: keys this node reads from accumulated context; `doctor` checks they are produced upstream
- **`outputs`**: keys this node's handoff must supply; engine merges them into session context on accept
- **`parallel`**: for `:::exec-parallel` nodes, number of concurrent slots (default 2)

## Execution loop

```
1. doctor workflow.md          # validate + generate workflowId
2. run workflow.md --json      # → { sessionId, stateFile, output.type, output.prompt, output.attemptId }
3. Dispatch output.prompt to a sub-agent (thinking level = output.thinking)
4. submit --session <id> --attempt <id> --summary "..." \
           --artifact /abs/file --verify 'grep:["-c","pattern","/abs/file"]:{"expected_min":1}' \
           --verdict pass --evidence "..." [--context '{"key":"val"}']
   # engine executes --verify commands; rejects if any fail
5. run --session <id> --json   # validate drafts → advance to next node
6. For judge/human nodes:
     run --session <id> --choice "<branch>" [--reason "..."] --json
7. Repeat until output.type == "end"
8. view <sessionId>            # required final HTML report
```

## submit command

The agent **never edits the session JSON directly**. Use `submit` instead:

```bash
node "$DW_CLI" submit \
  --session <id> \
  --attempt <id> \
  --summary "what was done" \
  --artifact /abs/path/output.md \
  --verify 'grep:["-c","## Introduction","/abs/path/output.md"]:{"expected_min":1,"label":"intro section"}' \
  --verify 'wc:["-l","/abs/path/output.md"]:{"expected_min":10,"label":"at least 10 lines"}' \
  --verdict pass \
  --evidence "independent review: scope matches, sections present, no unapproved writes" \
  --context '{"reportPath":"/abs/path/output.md"}'
```

**`--verify` format**: `"command:args_json[:opts_json]"`

```
grep:/abs/file                            → { check:'grep', args:['/abs/file'] }
grep:["-c","pattern","/abs/file"]         → with explicit args array
grep:["-c","pattern","/f"]:{"expected_min":1}
wc:["-l","/f"]:{"expected_min":10,"label":"desc"}
sha256sum:["/f"]:{"expected_pattern":"[0-9a-f]{64}"}
```

Allowed commands: `grep wc ls cat head tail diff stat sha256sum md5sum test find jq node python3`

## exec-parallel

```mermaid
flowchart TD
    START["Start"]:::start
    WORK["Three parallel checks"]:::exec-parallel
    MERGE["Combine results"]:::exec
    DONE["End"]:::end

    START --> WORK
    WORK --> MERGE
    MERGE --> DONE
```

```markdown
## WORK
<!-- parallel: 3
outputs: [checkResult]
-->
Prompt text — dispatched to all 3 slots simultaneously.
```

`run` returns `parallelAttemptIds` (array). Submit each slot independently:

```bash
# slot 0
node "$DW_CLI" submit --session <id> --attempt <id0> ...
# slot 1
node "$DW_CLI" submit --session <id> --attempt <id1> ...
# slot 2
node "$DW_CLI" submit --session <id> --attempt <id2> ...
# advance once all slots are submitted
node "$DW_CLI" run --session <id> --json
```

All slots must pass before the engine advances. Any failure triggers retry/pause logic.

## Failure and pause

After **2 consecutive** `verdict: fail` at the same node the engine persists a pause
and returns `retry` and `stop`. Ask the actual user which action to take; do not
invent their response or retry automatically. Apply their choice through the CLI:

```bash
node "$DW_CLI" run --session <id> --choice retry --reason "<user instruction>" --json
# Or, if the user chooses to stop:
node "$DW_CLI" run --session <id> --choice stop --reason "<user instruction>" --json
```

Retry opens a new attempt at the paused node. Stop records the decision and
finishes the session. Preserve previous attempts; never edit the session JSON.

## Reports

`view` writes an HTML report. Its diagram loads Mermaid from jsDelivr, so diagram
rendering requires network access; CLI execution and report generation do not.

## Doctor static checks

`doctor` catches:
- Missing `:::TYPE` on nodes
- Missing `## NodeId` prompt sections for exec/judge nodes
- Missing `### BranchLabel` criteria sections for judge nodes
- exec nodes with more than one outgoing edge
- judge/human nodes with fewer than 2 labeled outgoing edges
- `inputs` declared on a node but no upstream node declares them as `outputs` (data-flow BFS)
- `:::end` / `:::start` class name collisions with Mermaid reserved keywords (warning; `view` auto-fixes)

## Environment variables

| Variable | Effect |
|----------|--------|
| `DW_SESSIONS_DIR` | Override sessions directory (default `~/.dynamic-workflow/sessions`) |
