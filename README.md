# `resume({ label, forEachIndex })` delivers the payload to `forEachIndex` and deletes that iteration's label

`npm install && npm run repro`

No API keys, LLM provider, database or Docker services are needed; the reproduction uses `InMemoryStore`.

## What it does

1. A `.foreach()` with `concurrency: 3` suspends all three iterations, each with its own resume label
   (`approve-10`, `approve-20`, `approve-30`).
2. The reproduction calls `resume({ label: 'approve-20', forEachIndex: 2, resumeData: { who: 'ALICE' } })`.
   The label names the iteration for `v=20` (index 1); `forEachIndex` names index 2 (`v=30`).
3. It reads the snapshot afterwards.

## Expected output

```
labels before   = {"approve-10":{"stepId":"item","foreachIndex":0},"approve-20":{"stepId":"item","foreachIndex":1},"approve-30":{"stepId":"item","foreachIndex":2}}
core version    = 1.91.0
resume status   = suspended (no error thrown)
calls           = ["suspend:v=10","suspend:v=20","suspend:v=30","v=30<-ALICE"]
labels after    = {"approve-10":{"stepId":"item","foreachIndex":0},"approve-20":{"stepId":"item","foreachIndex":1}}
approve-20 kept = true
approve-30 kept = false
foreachOutput   = [{"index":0,"status":"suspended"},{"index":1,"status":"suspended"},{"index":2,"status":"success","who":"ALICE"}]
```

## Why it is a bug

- `ALICE`'s approval reached `v=30` (index 2), the iteration `forEachIndex` named — not `v=20`, the
  iteration `approve-20` names.
- `approve-30`, the label of the iteration that actually resumed, was deleted from `resumeLabels`.
- `approve-20`, the label the caller passed, is still registered while its iteration is still
  suspended, so the caller has no way to tell the two apart from the labels alone.
- The call returned `suspended` with no error, so nothing reports the mismatch.
