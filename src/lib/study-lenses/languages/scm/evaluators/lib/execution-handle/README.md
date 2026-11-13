# scm/evaluators/lib/execution-handle

The factory every Scheme evaluator builds its handle with: it wraps a source —
what the evaluator supplies — into a handle that keeps the kind's laws, so no
evaluator re-implements them.

It is a port of JavaScript's
[`languages/js/evaluators/lib/execution-handle/`](../../../../js/evaluators/lib/execution-handle/README.md),
member for member and law for law; that README states the laws, the source seam
and the widening mechanism, its
[`DOCS.md`](../../../../js/evaluators/lib/execution-handle/DOCS.md) the phases,
structural constraints and decisions the code is held against, and this module
keeps every one of them. The port changes exactly one thing: the handle shapes
it returns are Scheme's own, from [`../../types/`](../../types/), not the
package contract's, whose spec carries JavaScript's facts. A language never
imports another, so the two copies stand apart until the factory moves to a
shelf both languages reach.

## What lives here

```text
execution-handle/
  README.md            this file
  create-execution.ts  the factory: a streaming or a result-only source in, its handle out
  types/               the source seam: the source shapes, the controls, the widening types
```

No DOCS.md: no data crosses this module's files.

## What it guarantees

The handle it returns is inert until the first consumption touch; `start` is
called at most once, with the mode the touch engaged (`'iterate'` or `'batch'`);
the memoized result is the source's own `result` promise, and a source that
throws or rejects is answered by its `sourceDefectResult`, so the result never
rejects; `cancel` is idempotent, calls the source's `stop` at most once and only
after ignition, and before ignition settles with the source's
`inertCancelResult`; a settled handle does not stream again. Extras the
evaluator builds — its echoes and its own controls — are installed on the handle
and may not shadow `result`, `cancel`, `then` or the iterator.

The batch drainer awaits the source's events on microtasks only. A source that
runs long gives the browser its turns itself, between steps: the factory does
not.

## Glossary

The JavaScript module's glossary holds, term for term: **source**,
**`start(mode)`**, **`stop()`**, **`result`**, **`events`**, **consumption
mode**, **ask posture**, **the drainer**, **controls**, **start latch**,
**teardown latch**, **one-shot**, **inert-cancel result** and **source-defect
result**.

## Navigation

- Up: [`../../README.md`](../../README.md) — the Scheme evaluators.
- The module this ports:
  [`languages/js/evaluators/lib/execution-handle/`](../../../../js/evaluators/lib/execution-handle/README.md).
