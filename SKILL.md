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
| `run --session <id> --budget '<json>' --reason "..."` | Raise a paused visit budget after the user authorizes it |
| `submit ...` | Deliver handoff + acceptance via CLI (agent never edits JSON directly) |
| `view <file.md\|session-id>` | Generate HTML flow preview or full session report |

## Node types

| Declaration | Type | Behavior |
|-------------|------|----------|
| `START["Start"]:::start` | `start` | Auto-advances |
| `READ["Read files"]:::exec` | `exec` | Pauses; outputs prompt; needs handoff + acceptance |
| `WORK["Parallel checks"]:::exec-parallel` | `exec-parallel` | Returns N slot assignments for the host to dispatch; retries failed slots |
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

## Budget
max_total_visits: 300
max_node_visits: 25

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
requiredText: ["## Findings", "## Sources"]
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
slotResults: results
requiredText: ["## Evidence"]
-->
```

- **`thinking`**: hints the dispatching agent to set reasoning effort accordingly
- **`inputs`**: keys this node reads from accumulated context. `doctor` checks all incoming paths; runtime refuses dispatch or a gate choice when required keys are absent, without persisting a partial transition.
- **`outputs`**: keys every passing handoff must supply in `--context`, including each parallel slot. Checked at submission and advancement; rejected submissions can be corrected on the same attempt. Accepted values merge into session context. Contracts check own-key presence, without imposing value types; an explicit JSON `null` counts as present.
- **`parallel`** sets the number of slots for `exec-parallel` (default 2).
- **`slotResults`** publishes an ordered array of `{slot, artifacts, context}` under the given key after all slots pass. The engine generates it; workers supply only their declared `outputs`. Downstream nodes can declare that key in `inputs` and use `{{results}}` to insert the JSON array into their prompt.
- **`requiredText`** declares case-sensitive literals that must appear across the submitted text artifacts. The engine runs these checks at submission and again before advancing. Use them for observable requirements such as a section heading. Use a judge to determine whether the evidence supports the conclusion.

### Acceptance coverage and declared checks

Execution nodes can declare observable criteria and verification commands:

````markdown
## WORK
Produce the authorized result and run its behavioral tests.

### Acceptance
- [behavior] The requested behavior is demonstrated.
- [regression] Relevant existing behavior still works.

### Checks
- [log] Test log exists :: verify: {"check":"test","args":["-f","/absolute/test.log"]}
````

Supply coverage through `submit --coverage '[{"id":"behavior","evidence":"..."},{"id":"regression","evidence":"..."}]'`. Missing, duplicate, unknown or empty evidence blocks a pass; each parallel slot supplies its own coverage. Without explicit `[id]`, IDs are `a1`, `a2`, etc. for acceptance and `c1`, `c2`, etc. for checks. `run` returns the resolved IDs in `output.acceptanceItems` and `output.checks`, and includes acceptance IDs in the worker prompt. A fail submission can omit coverage. Coverage is a completeness check; independently inspect whether each reference establishes the actual requested behavior.

The engine executes every declared check at submission and again before advancement, including revalidation of retained parallel successes. Results are sealed with `executedBy: "runtime"`; worker claims cannot replace them. The same command allowlist, argv handling and 10-second timeout as `--verify` apply. Supported JSON keys are `check`, `args`, `label`, `expected_exit`, `expected_min`, `expected_pattern`. Commands run in the CLI working directory; use absolute artifact paths. `--verify` is optional when the workflow supplies checks or `requiredText`. Run project test suites in the authorized worker environment and submit their logs and behavioral evidence.

`### Steps`, shell `:: run:`, inline acceptance `:: test:`, and `update` are unsupported. Doctor rejects unsupported control syntax, unknown or duplicate node metadata, and malformed lists/commands. Unknown top-level sections produce warnings. Other prose subsections on execution nodes remain in the dispatched prompt, including fenced examples. Session state is changed through CLI commands, not direct JSON edits.

### Visit budgets and plan view

The optional `## Budget` declares both `max_total_visits` and `max_node_visits` as nonnegative integers. Defaults are 300 total visits and 25 per node; `0` disables the corresponding limit. Start/end nodes and retry entries count as visits; polling a pending node does not. A limit is checked before entering the next node or opening its attempts.

An exhausted budget persists a pause with `output.type: "paused"`, `output.nextAction: "raise-budget"` and `finished: false`. Show the actual usage and limits to the user. After their authorization, resume with increased limits and a reason:

```bash
node "$DW_CLI" run --session <id> \
  --budget '{"max_total_visits":600,"max_node_visits":50}' \
  --reason "<actual user instruction>" --json
```

Both values are required; limits may only increase, and they must admit the pending visit. This records the decision, preserves counters and sealed history, and resumes without replaying accepted work. `--choice stop` ends the session. `--choice retry` cannot release a budget pause; `--budget` cannot release an execution or judge failure pause. Do not edit frozen workflows or create replacement sessions to evade a pause.

Each `run` returns a derived `plan` with node ID, label, type, visits and status: `doing`, `paused`, `blocked`, `done`, `todo`, or `skipped`. An unsealed passing draft remains pending work. Branches no longer reachable are marked skipped. The plan is derived from the graph and execution ledger, shown in text output and HTML reports, and never persisted as a second writable todo list.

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

Allowed commands are `grep wc ls cat head tail diff stat sha256sum md5sum test file echo true false`. Run repository tests in the authorized worker environment and submit their log as evidence. When the node declares `requiredText`, `--verify` is optional. A rejected pass can be corrected and resubmitted using the same attempt ID. To record a worker failure, submit `--verdict fail` with a summary and evidence. That submission can omit artifacts and verification.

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

`run` returns `parallelSlots` with stable zero-based slot numbers and attempt IDs for pending work. `parallelAttemptIds` is also available. Use the explicit slot number when dispatching a retry. Dispatch only where the host and user authorize it. Submit each slot independently:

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

All slots must pass before the engine advances. Successful slots carry over when a failed slot receives a fresh attempt. Before reusing retained successes, the engine compares artifacts against their sealed hashes and reruns evidence and output checks. Missing, unreadable, modified, or otherwise invalid results require a fresh attempt for that slot; unaffected slots remain retained and sealed history is preserved. Invalidation follows the same retry/pause rules as a failed parallel round. Legacy `outputs` retain their flat merge behavior. Use `slotResults` to preserve each slot’s values when keys repeat.

## Failure and pause

CLI commands that update a session are serialized. If a process is forcibly killed while holding the lock, verify that no command is still using the session before removing the empty `<session-id>.lock` directory reported by the CLI. Session files are written atomically.

After **2 consecutive failed rounds** at the same node (`verdict: fail`, or parallel slots failing validation/revalidation), the engine persists a pause
and returns `retry` and `stop`. Ask the actual user which action to take; do not
invent their response or retry automatically. Apply their choice through the CLI:

```bash
node "$DW_CLI" run --session <id> --choice retry --reason "<user instruction>" --json
# Or, if the user chooses to stop:
node "$DW_CLI" run --session <id> --choice stop --reason "<user instruction>" --json
```

Retry opens fresh attempts for outstanding work at the paused node. Stop records the decision and
finishes the session. Preserve previous attempts; never edit the session JSON.

Judge retry edges are detected by reachability: a branch whose target can return to that judge counts as a retry, regardless of label. The first retry follows the edge; the second pauses at the judge before dispatching repair. Its confirmation includes the pending branch. After the user chooses `retry`, the engine follows that saved branch with a fresh repair attempt. Execution success between judge visits does not reset this counter; leaving the cycle or an explicit paused retry resets that judge's consecutive count. A budget increase preserves judge retry counts.

## Reports

`view` writes an HTML report. Its diagram loads Mermaid from jsDelivr, so diagram
rendering requires network access; CLI execution and report generation do not.
Reports show the derived plan, declared check results and acceptance coverage; unsealed passes are labeled as drafts. Session rendering holds the session lock and atomically replaces HTML. Output destinations cannot overwrite session files, referenced artifacts or the workflow being previewed, including symlink/directory aliases and hardlinks. Reports cannot be written inside the session state directory. Runtime execution has no automatic updates, uploads or cloud synchronization.

## Doctor static checks

`doctor` catches:
- Missing `:::TYPE` on nodes
- Missing `## NodeId` prompt sections for exec/judge nodes
- Missing `### BranchLabel` criteria sections for judge nodes
- exec nodes with more than one outgoing edge
- judge/human nodes with fewer than 2 labeled outgoing edges
- Required input keys missing along any reachable incoming path
- Unknown/duplicate metadata, unsupported control syntax and malformed budgets/checks/coverage declarations
- Missing parallel prompts and duplicate or empty gate branch labels
- `:::end` / `:::start` class name collisions with Mermaid reserved keywords (warning; `view` auto-fixes)

## Environment variables

| Variable | Effect |
|----------|--------|
| `DW_SESSIONS_DIR` | Override sessions directory (default `~/.dynamic-workflow/sessions`) |
