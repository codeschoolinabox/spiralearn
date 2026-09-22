<!-- cspell:ignore embodiments scanme spellme socratize jej Legesher -->

# js

JavaScript: the package's first language, complete on every kind. Everything
under this directory knows JavaScript — acorn's tokens and syntax tree,
eslint-scope's scopes, the engine that runs a program in a worker — and nothing
outside it needs to. The language-agnostic contracts every member satisfies are
in [`../../contracts/`](../../contracts/README.md).

## What lives here

```text
js/
  README.md               this file
  embodiments/js/         the default JavaScript embodiment module (id `js`)
  lenses/                 the machine lenses that read the JS embodiment
  evaluators/             run and intercept, and the shelf they build on
  levels/                 jej and the scaffold exemplar
  translations/           keyword translation (a placeholder)
  lib/                    the language's private leaves
```

- [`embodiments/js/`](./embodiments/js/README.md) — the embodiment factory for
  JavaScript: given a snippet and a lens roster, derives the program's facts
  (source, tokens, syntax tree, the entwined source⇄tree binding, static scope
  structure, snippet type), works out which lifecycle phases those facts leave
  reachable, attaches the lenses that fit, and freezes the result. Its
  `notional-machine.md` is the reader's model — a lens on the language's canon,
  not the canon (see below).
- [`lenses/`](./lenses/README.md) — the five machine lenses:
  [`scanme/`](./lenses/scanme/README.md) (walks the learner through what the
  scanner did), [`spellme/`](./lenses/spellme/README.md) (the learner claims
  each input element before the machine confirms it),
  [`quiz/`](./lenses/quiz/README.md) (what kind of element is this — graded
  against a key), [`socratize/`](./lenses/socratize/README.md) (why is the code
  written this way — a human judges), and
  [`debug-props/`](./lenses/debug-props/README.md).
- [`evaluators/`](./evaluators/README.md) — [`run/`](./evaluators/run/README.md)
  (runs the program to completion, streaming its output) and
  [`intercept/`](./evaluators/intercept/README.md) (runs it and pauses at the
  seams a lens asks about), both built on the engine and on the shelf
  [`evaluators/lib/`](./evaluators/lib/README.md) (the guarded worker base, the
  iteration guard, step instrumentation).
- [`levels/`](./levels/README.md) — [`jej/`](./levels/jej/README.md), Just
  Enough JavaScript, the first level, with its own `notional-machine.md` and
  `.svg` (a projection of the language, moved as a strict copy — human ruling
  2026-09-21); [`scaffold/`](./levels/scaffold/README.md), the injected-only
  exemplar level.
- [`translations/`](./translations/README.md) — keyword translation for
  JavaScript, Legesher-style; strategy, architecture and implementation TBD.
- [`lib/`](./lib/README.md) — the private leaves:
  [`engine/`](./lib/engine/README.md) (the sandboxed streaming evaluator the
  evaluators drive), [`scanning/`](./lib/scanning/README.md) (the
  specification's own reading of a token stream),
  [`classifying/`](./lib/classifying/README.md) (one classified token per source
  token), [`scoping/`](./lib/scoping/README.md) (a per-declaration usage view),
  [`distilling/`](./lib/distilling/README.md) (an envelope-free reading of the
  parse and scope results), [`screening/`](./lib/screening/README.md) (the
  default-deny walk a level's allowlist describes),
  [`loop-guard/`](./lib/loop-guard/README.md) (the line-preserving loop-guard
  splicer — JavaScript-specific, "that implementation is js-specific", human
  ruling 2026-09-21), and [`questioning/`](./lib/questioning/README.md) (the
  questioner family: socratizing and quizzing).

## Notional machines under this directory

The language's canon — `languages/js/notional-machine.md` — is not yet written;
it is authored at the package-level Phase 0 or at this language's own, composed
from the reader's model and the engine's, never by transport. Until then three
notional machines sit under this directory, each a lens on the canon to come:
the reader's
([`embodiments/js/notional-machine.md`](./embodiments/js/notional-machine.md)),
jej's ([`levels/jej/notional-machine.md`](./levels/jej/notional-machine.md), a
projection — "they only provide a filter on static code for the orchestrator to
gate"), and the questioning family's
([`lib/questioning/notional-machine.md`](./lib/questioning/notional-machine.md)).
The evaluator **kind's** notional machine is the contract's, at
[`../../contracts/evaluators/notional-machine.md`](../../contracts/evaluators/notional-machine.md),
and models the kind, not JavaScript's execution. A module here without its own
inherits the canon (the inheritance clause the language axis's README states and
the first DEV.md amendment after the transport carries into the documentation
convention).

## Where this came from

Every member here sat elsewhere until the layout transport of 2026-09-21/22: the
leaves under the package's `lib/`, the module under `embody/js/`, the evaluators
under `evaluators/`, the levels under `language-levels/`, the lenses under
`lenses/`, translations at the package root. Each move is a path-only commit
with its own nullity proof, ledgered in
`.planning-handoffs/language-agnostic-study-lenses/ledgers/embody.md` § The
layout transport (rows 70–129). Edges into this directory from outside it,
measured at the authored follow-up: the three contract edges (ledger rows
112–114, U3/U4/U5); the orchestrator's imports of the module, its
lifecycle-phase order, `lib/distilling` and the level roster — by design until
the language table lands; one page, `src/pages/engine-script-axis-gate.tsx`,
reaching `lib/engine` from outside the package; and the quarry's imports of
`lib/engine` and `lib/loop-guard`, which its ruled deletion retires. The
language axis's README states the rule.

## Navigation

- Parent: [`../README.md`](../README.md) — the language axis and its rules.
- Package: [`../../README.md`](../../README.md).
- Contracts: [`../../contracts/`](../../contracts/README.md).
- Sibling language: [`../scm/`](../scm/README.md).
