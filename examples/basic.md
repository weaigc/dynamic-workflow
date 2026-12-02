# Basic workflow

## Task scope
originalRequest: Write a short project summary with supporting file paths.
subject: Current project
mode: analysis

```mermaid
flowchart TD
    START["Start"]:::start
    WORK["Summarize project"]:::exec
    CHECK{"Summary supported?"}:::judge
    FIX["Correct summary"]:::exec
    DONE["End"]:::end
    START --> WORK
    WORK --> CHECK
    CHECK -- pass --> DONE
    CHECK -- fail --> FIX
    FIX --> CHECK
```

## WORK
Inspect the current project within the user's authorized scope. Write a concise
summary to an authorized artifact path and cite the files supporting its claims.
Submit the artifact with a verification command and independent acceptance.

## CHECK
Review the submitted summary against the inspected files. Choose the branch
whose criteria are met and record the evidence.

### pass
The summary exists, describes the actual project, and its claims have file evidence.

### fail
The summary is missing, inaccurate, or lacks supporting file evidence.

## FIX
Correct only the defects identified by the review, preserve accurate content,
and submit the revised artifact with verification and acceptance.
