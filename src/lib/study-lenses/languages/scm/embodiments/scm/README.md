<!-- cspell:ignore skimmed skimming -->

# scm — the Scheme embodiment module

**A Scheme program, skimmed, behind the module's own mark.** This is the Scheme
language's embodiment module: the passive object the orchestrator — or a host
standing in for it — asks whether it serves a snippet, which then builds that
program's embodiment and recognises its own facts. It is the first module to
implement the embodiment spine's generic contract [measured: `git grep -l
EmbodimentModule -- src` lists only the spine's `types.ts` and its type test
besides this module], and it is minimal: it derives one thing, the skim, which
is not a phase, and publishes no phase after `source` yet.

## Where this sits

The language's default module — the one named by the language id — under
[`languages/scm/`](../../README.md). It implements the embodiment spine's
`EmbodimentModule`
([`../../../../contracts/embodiments/`](../../../../contracts/embodiments/README.md)),
whose README owns the shared words — snippet, resolved snippet, embodiment,
barring edge, stage, facts, guard, applicability, roster. It consumes:

- the skimmer, [`../../lib/skimming/`](../../lib/skimming/README.md) — `skim`
  and its `SkimResult`;
- the spine's types, type-only.

Its consumers are Scheme machine lenses — under
[`../../lenses/`](../../lenses/README.md) — which open its facts only through
its guard.

## Ubiquitous language

| term                     | means                                                                                                                                                                                                                                                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scheme facts**         | what this module knows about a program: its skim, and the module's mark                                                                                                                                                                                                                                                                |
| **the skim**             | the skimmer's whole result for the snippet's source — the tree, its spans by path, and the failures; its failures are facts, not stage causes                                                                                                                                                                                          |
| **the mark**             | the facts' `module` member, holding the module's own `id`, `scm`. A roster refuses a second module of the same id [read: `../../../../contracts/embodiments/README.md` § An embodiment module, the `id` row — "the roster refuses a collision loudly"], so no other module on it can carry this mark as its own id; the guard reads it |
| **host**                 | the page or component that mounts the study for a snippet. The orchestrator asks the modules, resolves the goal and mounts the lenses; until it routes a generic embodiment, a page standing in for it does those itself                                                                                                               |
| **specification stages** | the stages a Scheme program passes through as the language's specification describes it — tokens, cons cells, macro expansion, evaluation; each is published as a phase once the module derives it                                                                                                                                     |

## What crosses the boundary

In: a snippet. **Applicability** — the module opts in exactly when the snippet
lists Scheme (`lang: 'scm'`), reading the snippet alone; a snippet that lists no
language does not opt it in, because nothing short of a parse tells Scheme
source from JavaScript source. **Build** — a resolved snippet in; out, directly,
the embodiment: no barring edge, and the Scheme facts. A source the skimmer
cannot fully read still builds — its failures are in the skim, beside the tree
it could build. **Guard** — any value in; whether it carries this module's mark.
Each rule is written into its function's JSDoc with its tests.

The module object: `id` `scm`, `label` `Scheme`, `phases` empty, no `goals`.

## Owns vs. excludes

**Owns** — whether a snippet is Scheme's; the facts a Scheme program's
embodiment carries; recognising them.

**Excludes:**

- **The reader** (`../../lib/reading/`) — datums, and a refusal of the whole
  source on any failure [read: `../../lib/reading/README.md`, its opening — "or
  refuses"]. Its stage becomes this module's phase when the module derives it.
- **The cons shape** (`skim-cons`) — not in the facts; a drawing that needs it
  waits for the module to publish it.
- **Levels and evaluators** — not this module's.
- **Which lens shows what** — a lens's applicability, over the snippet and this
  embodiment.
- **Rosters, the choice among opted-in modules, the goal's resolution** — the
  orchestrator's, or a host's standing in for it.

## Stated limits

- **No phase after `source` yet, so no barring edge.** The language's phases are
  the stages of its specification — the **specification stages**: the tokens,
  the cons cells the reader builds, the macro expansion, the evaluation — each
  published as a phase once the module derives it; this module derives none of
  them yet. The skim is not a phase: it is an internal utility — a lenient
  reading that helps a learner and a lens see the source and its cons structure
  — and the input the expander reads today [read:
  `../../lib/expanding/README.md` on the base branch — "its input is a skim and
  its output is a tree"]. A broken program still has a skim. ⚠ The language's
  README ("`skim` before `read`") still describes the skim as an early phase.
- **No conformance suite exists to register against** —
  `contracts/embodiments/tests/conformance/` is not written [measured: `git
  ls-files src/lib/study-lenses/contracts/embodiments/tests/` lists only
  `type-contracts.test.ts`]. The module's own tests pin, of the join contract:
  clause 1 — applicability reads the snippet alone; clause 2 — the guard accepts
  its own build's facts and refuses other values, which here can only be
  hand-built stand-ins for another module's, since no other generic module
  exists and a language never imports another [read: `DEV.md` § Module
  Boundaries, tier 2]; clause 3 — the build never throws on a string source
  within the limit below; clause 7 — the embodiment is frozen, and holds no
  `Map` or `Set`. Clauses 4–6 and 8 have nothing to check here — no stage cause,
  no phase, no edge, and the one learner string is the label; clause 9 is the
  consumers'.
- **The skimmer's own limits are the build's.** A source that is not a string is
  outside the snippet's type, and the skimmer's throw for it is not caught. And
  a source holding more than about 100,000 datum comments (`#;`) before a form
  overflows the skimmer's stack on node's default stack — the ceiling is the
  engine's stack, and a browser's differs [measured: `skim` bundled with
  esbuild, node v22.18.0 — `'#;'.repeat(120000) + '(a)'` throws `RangeError`,
  `'#;'.repeat(100000) + '(a)'` returns; between 105,000 and 110,000 relayed
  from a review's probe]; about 200,000 quotes (`'`) before a form exhaust the
  heap instead, which ends the page rather than throwing [relayed: a review's
  probe, node v22.18.0]. The build lets either happen, since with no phase there
  is no edge for the failure to ride on. Lifting the ceiling is the skimmer's.

## What lives here

```text
scm/
  README.md               ← you are here — the module and its vocabulary
  DOCS.md                   the architectural sketch and the data flow
  index.ts                  the module object — applicability, build and guard, in-file
  types/scheme-facts.ts     the facts it publishes
  tests/                    the module's tests, through its object (written in its slice)
```

## Navigation

- Up: [`../../README.md`](../../README.md) — the Scheme language directory.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch.
- [`../../../../contracts/embodiments/README.md`](../../../../contracts/embodiments/README.md)
  — the spine this module implements.
- [`../../lib/skimming/README.md`](../../lib/skimming/README.md) — the skim.
