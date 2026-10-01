# fitmacros development workflows

Use the workflow that matches where the authoritative repository is being edited.

## Workflow 1 — Online Repo

Use when an online repository workspace is authoritative. Work only in that workspace, preserve its current changes, validate the requested scope, and provide the complete updated artifact when delivery requires one.

## Workflow 2 — Local Mac

Use when a local checkout is authoritative and native/local tooling is required. Do not infer remote synchronization, deployment, or device evidence from local source checks.

## Workflow 3 — Direct Local Agent

Use when an agent edits the real local checkout directly. Preserve the working tree, make coherent local commits when authorized, and report exact local validation. A ZIP handoff is not implied.

This task uses Workflow 3. Workflow selection controls mechanics only; it does not weaken architecture, security, platform, validation, or source-of-truth rules.
