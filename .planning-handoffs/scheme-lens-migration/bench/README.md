# The Scheme lens bench, frozen

**READ-ONLY.** Nothing in this directory is edited, formatted or linted. It is a
byte copy of a disposable prototype bench, taken **2026-09-18**, so that the
migration into `src/lib/study-lenses/` has an immutable source to cite.

## Why it exists

The bench lives at
`/Users/master/Documents/0-teach-code/0---the-big-idea/0-fping/0-lispivot/00--sicping/0-lensing-for-me/`
and **is not a git repository**. It is ungoverned by design — disposable
prototypes, no tests, no READMEs, one file per exercise. That is what let it
answer design questions cheaply, and it is also why nothing in it is durable.

This migration is a **transport, not an authorship**, so it owes a loss ledger
per [DEV.md § Documentation migration discipline](../../../DEV.md) — *"Every
omission, merge, or reword is enumerated in a loss ledger… Silent loss is a
defect of the same severity as a failing test."* A ledger must cite something
that cannot change underneath it. A mutable path outside git is not that.

The same problem reaches the `twin-doc: user` artifacts: the surviving protos
are the wireframes in spirit, and a `ux/` document that a reviewer reads should
not cite a path that is not in version control.

Precedent: the `socratize`/`quiz` campaign froze its source the same way, at
`.planning-handoffs/socratize-quiz-reenrichment/lens-ddd/`.

## What is here, and what was left out

| kept | why |
| --- | --- |
| `harness/` (17 files, 8,482 lines) | the shared contract, the eight views, the shell, the invariant gate, the 14 fixtures |
| `protos/` — **all eleven**, not the nine that migrate | the ledger must enumerate what did *not* transport; `view-zoo` and `skim-dump` are two of those entries and cannot be cited if they are absent |
| `retired/` sources — the killed proto and the four cut views | the record of four kill decisions and the measurements behind them |
| the five root `*.md` and `protos/BRIEF.md` | `FINDINGS.md` is the wave report; `WAVE-2.md` and `UX-BRIEF.md` are the two contract extensions the handoff omitted |
| `package.json` | the bench's dependency set, for reproducing a render |

| left out | why |
| --- | --- |
| `node_modules/`, `package-lock.json` | recoverable from `package.json` |
| `retired/probes/*.mjs` (3 files, 96,210 lines) | esbuild bundles, not sources. Their `.tsx`/`.ts` inputs (49 lines) are kept and are the actual record |

`MANIFEST.txt` carries a sha256 prefix and line count for all 44 files.

## How to read it

Start with `FINDINGS.md` — the wave report, the three applied rulings, the four
contract gaps, and the kill predictions. Then `WAVE-2.md` (the view/exercise
split) and `UX-BRIEF.md` (the shell anatomy, `focus`, `legend`, declared knobs,
and the two-level projection picker). `protos/BRIEF.md` is the contract every
proto was built against.

`harness/views/contract.ts` (699 lines) and `harness/contract.ts` (147) hold the
17 pure functions the migration's first increment splits into one-per-file
modules. `harness/check.mjs` is the invariant gate whose six checks become
vitest tests.

## Navigation

The migration plan and its ledgers live beside this directory. The code lands in
`src/lib/study-lenses/lenses/lib/scheme/`, `…/lenses/lib/scheme-views/`, and one
lens directory per surviving exercise.
