<!-- cspell:ignore skimmed skimming datums -->

# scm — the Scheme embodiment module

**A Scheme program, scanned, read, skimmed and expanded, behind the module's own
mark.** This is the Scheme language's embodiment module: the passive object the
orchestrator — or a host standing in for it — asks whether it serves a snippet,
which then builds that program's embodiment and recognises its own facts. It is
the first module to implement the embodiment spine's generic contract [measured:
`git grep -l EmbodimentModule -- src` lists, besides this module, the spine's
`types.ts` and its type test, and the lenses' sandbox's `open-lens.ts` and its
test, which take a module as input — the test hands it the real one or a fake —
and are no module themselves]. It publishes three phases after `source`, one per
specification stage it derives — the tokens, the read and the expansion — with
the one barring edge their failures set, and it carries the skim beside them for
the lenses that draw it.

## Where this sits

The language's default module — the one named by the language id — under
[`languages/scm/`](../../README.md). It implements the embodiment spine's
`EmbodimentModule`
([`../../../../contracts/embodiments/`](../../../../contracts/embodiments/README.md)),
whose README owns the shared words — snippet, resolved snippet, embodiment,
phase, barring edge, stage, stage cause, framing, facts, guard, applicability,
roster. It consumes:

- the scanner, [`../../lib/lib/lexing/`](../../lib/lib/lexing/README.md) —
  `scan`, the one import from that nested shelf the shelf rule lets through
  ([`../../lib/lib/README.md`](../../lib/lib/README.md) § One consumer outside
  this region, by ruling);
- the reader, [`../../lib/reading/`](../../lib/reading/README.md) — `read` and
  its `ReadResult`;
- the skimmer, [`../../lib/skimming/`](../../lib/skimming/README.md) — `skim`
  and its `SkimResult`;
- the expander, [`../../lib/expanding/`](../../lib/expanding/README.md) —
  `expand` and its `ExpandResult`;
- the spine's types, type-only.

Its consumers are Scheme machine lenses — under
[`../../lenses/`](../../lenses/README.md) — which open its facts only through
its guard.

## Ubiquitous language

| term                     | means                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scheme facts**         | what this module knows about a program: its tokens, its read, its skim, its expansion, and the module's mark                                                                                                                                                                                                                                                           |
| **the tokens**           | the scanner's whole result for the snippet's source — every token and every lexical failure, both lists complete; a failure never cuts the tokens short                                                                                                                                                                                                                |
| **the read**             | the reader's whole result — the datums with their spans by path and by offset, or a refusal listing every failure, lexical and structural, and no datums                                                                                                                                                                                                               |
| **the skim**             | the skimmer's whole result for the snippet's source — the tree, its spans by path, and the failures; lenient, so a broken program still has one; its failures are facts, not stage causes                                                                                                                                                                              |
| **the expansion**        | the expander's whole result over the skim — its tree, in the skim's shape, with every derived form it admits rewritten into kernel forms and the `'` and `.` kept as leaves; its **provenance**, where each node came from; and its **flags**, the forms it passed through unexpanded — or nothing, where the read refused or the program is too deep for the expander |
| **the mark**             | the facts' `module` member, holding the module's own `id`, `scm`. A roster refuses a second module of the same id [read: `../../../../contracts/embodiments/README.md` § An embodiment module, the `id` row — "the roster refuses a collision loudly"], so no other module on it can carry this mark as its own id; the guard reads it                                 |
| **host**                 | the page or component that mounts the study for a snippet. The orchestrator asks the modules, resolves the goal and mounts the lenses; until it routes a generic embodiment, a page standing in for it does those itself                                                                                                                                               |
| **specification stages** | the stages a Scheme program passes through as the language's specification describes it — tokens, cons cells, macro expansion, evaluation; each is published as a phase once the module derives it, and the first three now are                                                                                                                                        |
| **lexical failure**      | a failure the scanner records — an unterminated string or block comment, an invalid escape, an unreadable token; it leaves the tokens complete around it                                                                                                                                                                                                               |
| **structural failure**   | a failure the reader's building records over complete tokens — an unclosed, unexpected or mismatched bracket, a dangling prefix, a misplaced dot                                                                                                                                                                                                                       |
| **kernel forms**         | the forms every expansion ends in — an application, `quote`, `lambda`, `if`, `define` of a variable, `set!`, `begin` ([`../../lib/expanding/README.md`](../../lib/expanding/README.md) § Ubiquitous language)                                                                                                                                                          |
| **read** (three senses)  | the reader's stage, the facts member holding its result, and the phase that studies it — one word on purpose; the context says which                                                                                                                                                                                                                                   |
| **the phases**           | `tokens`, `read`, `expansion`, in that order — where a learner studies the tokens, the cons cells the reader builds, and the kernel forms the expansion leaves                                                                                                                                                                                                         |

## What crosses the boundary

In: a snippet. **Applicability** — the module opts in exactly when the snippet
lists Scheme (`lang: 'scm'`), reading the snippet alone; a snippet that lists no
language does not opt it in, because nothing short of a parse tells Scheme
source from JavaScript source. **Build** — a resolved snippet in; out, directly,
the embodiment: the barring edge, or none, and the Scheme facts. A source that
cannot be read whole still builds — its failures are in the facts and its edge
bars the phases that needed what failed. A program too deep for the expander
builds too: its expansion is `null` and it sets no edge, the other stages as
ever. A consumer tells it from a refused read by `read.ok` — `true` for the
program too deep, `false` for the refusal — and the expansion phase, open, has
no expansion to show for it. **Guard** — any value in; whether it carries this
module's mark. Each rule is written into its function's JSDoc with its tests.

The module object: `id` `scm`, `label` `Scheme`, three `phases`, no `goals`.

| phase       | label                       | short label | studies       | barred when                         |
| ----------- | --------------------------- | ----------- | ------------- | ----------------------------------- |
| `tokens`    | "Tokens · the words"        | "Tokens"    | the tokens    | never                               |
| `read`      | "Pairs · the structure"     | "Pairs"     | the read      | the scan recorded a failure         |
| `expansion` | "Expanded · the core forms" | "Expanded"  | the expansion | the scan failed or the read refused |

The labels are learner copy. A barring edge's cause names the stage that failed
— `scan` or `read` — and takes that stage's first failure in its own source
order: the cause id as its message, the span's start as its offset and the
span's start position as its position, and a framing a learner reads. A read
that succeeds sets no edge, whatever its expansion holds. Each framing below
fits every cause of its stage — the scanner's four and the reader's five:

| stage  | framing                                     |
| ------ | ------------------------------------------- |
| `scan` | "something here is not a word Scheme knows" |
| `read` | "the pieces do not fit together here"       |

## Owns vs. excludes

**Owns** — whether a snippet is Scheme's; the facts a Scheme program's
embodiment carries; its phases and their copy; which phase a failure bars;
recognising its facts.

**Excludes:**

- **Scanning, reading, skimming and expanding** — the modules it calls; it
  carries their results unchanged, freezing only the tokens, which the scanner
  leaves to its caller.
- **The cons shape** (`skim-cons`) — not in the facts; a drawing that needs it
  waits for the module to publish it.
- **Evaluation** — no phase: the events belong to the evaluators, which consume
  the embodiment.
- **Levels and evaluators** — not this module's.
- **Which lens shows what** — a lens's applicability, over the snippet and this
  embodiment.
- **Rosters, the choice among opted-in modules, the goal's resolution** — the
  orchestrator's, or a host's standing in for it.

## Stated limits

- **One edge, the earliest.** A source whose scan failed has its read's
  structural failures too — `(a "x` is an `unterminated-string` and an
  `unclosed-list` — but its edge bars from `read`, so the structural ones are in
  the facts and shown in no open phase.
- **The expansion is the skim's, and the read is not its input.** The two phases
  can show one form two ways: the read draws `'x` as the pair `(quote x)` and a
  dotted tail as a pair, where the expansion keeps the `'` and the `.` as
  written. The expansion runs only over a read that succeeded, so a program the
  reader refuses — `(a . b c)`, which the skimmer reads — is never expanded.
- **Three lexical passes.** The scan, the read and the skim each lex the source
  themselves; each is linear.
- **No conformance suite exists to register against** —
  `contracts/embodiments/tests/conformance/` is not written [measured: `git
  ls-files src/lib/study-lenses/contracts/embodiments/tests/` lists only
  `type-contracts.test.ts`]. The module's own tests pin, of the join contract:
  clause 1 — applicability reads the snippet alone; clause 2 — the guard accepts
  its own build's facts and refuses other values, which here can only be
  hand-built stand-ins for another module's, since no other generic module
  exists and a language never imports another [read: `DEV.md` § Module
  Boundaries, tier 2]; clause 3 — the build never throws on a string source
  within the limits below; clause 4 — a failure is a stage cause on the edge,
  its offset in UTF-16 code units; clause 5 — every phase a cause bars is a
  published phase, and the cause carries its own stage and framing (here `scan`
  or `read`, the latter also a phase name, which the clause allows); clause 6 —
  at most one edge, on a published phase; clause 7 — the embodiment is frozen,
  and holds no `Map` or `Set`; clause 8 — the labels and framings carry no
  machine vocabulary, by the orchestrator's `has-machine-vocabulary` predicate.
  Clause 9 is the consumers'.
- **The skimmer's and the reader's limits are the build's; the expander's it
  catches.** A source that is not a string is outside the snippet's type, and
  the scanner's throw for it is not caught. The reader and the skimmer each
  overflow node's default stack between 100,000 and 120,000 datum comments
  (`#;`) before a form — the reader first, in the build's order. Quotes (`'`)
  before a form exhaust the heap instead, which ends the page rather than
  throwing: the reader's between 20,000 and 25,000, the skimmer's between 40,000
  and 50,000. The reader also exhausts it on a balanced nest 50,000 deep, where
  one 40,000 deep returns; an unclosed nest 50,000 deep returns [measured:
  `scan`, `read` and `skim` bundled with esbuild, node v22.18.0, default heap,
  each source in its own process — `'#;'.repeat(n) + '(a)'` returns at 100,000
  and throws `RangeError` in both at 120,000; `"'".repeat(n) + '(a)'` returns in
  both at 20,000, `read` runs out of heap at 25,000, `skim` returns at 40,000
  and runs out at 50,000]. The expander's walk is recursive and its ceiling is
  far lower, and it moves with the form's shape and the engine's state: on a
  source the reader accepts, a nest about 1,000 deep returns and the throw point
  lies between about 1,350 and 3,000 levels; a `cond` of 500 clauses returns and
  one of 1,000 throws; 2,000 quotes before a form return and 3,000 throw
  [measured: `expand` over `skim`, bundled with esbuild, node v22.18.0, in three
  runs this session — the throw point moved between runs and shapes, from 1,600
  to 2,000]. The ceiling is the engine's stack, and a browser's differs, as does
  the error: V8 and JavaScriptCore throw a `RangeError`, SpiderMonkey an
  `InternalError` ("too much recursion"), which is not a `RangeError` [relayed:
  a reviewer's probe in headless Firefox 109 and JavaScriptCore]. The build
  catches either — a `RangeError`, or an error whose `name` is `InternalError` —
  and no other class the expander throws, and publishes no expansion for such a
  program, with no edge and the other stages as ever, so a consumer that builds
  through this module never meets the expander's ceiling. The catch is by class,
  not by cause: an error of either class that is not an overflow would be caught
  as one too — among others, V8's and JavaScriptCore's `RangeError` for an
  invalid array length or a `Set` past 16,777,216 entries [measured: `node -e
  'const s=new Set();try{for(let
  i=0;;i++)s.add(i)}catch(e){console.log(e.constructor.name,e.message,s.size)}'`,
  node v22.18.0 — "RangeError Set maximum size exceeded 16777216"], and
  SpiderMonkey's `InternalError` for an allocation-size overflow. What the
  expander allocates is bounded by the program: one array of computed length,
  the rule's count of fresh names plus the names in the form being rewritten and
  the avoided ones [read: `../../lib/expanding/pick-fresh-names.ts` — "`wanted +
  Object.keys(avoid).length + Object.keys(written).length`"], and the `Set` that
  `freezeInPlace` keeps while freezing, one entry per object it freezes [read:
  `../../../../lib/utils/freeze-in-place.ts` — "`freezeRecursive(value, new
  Set<object>())`"]. The `Set` limit needs more than sixteen million objects in
  one expansion, a program of many megabytes; that no such program reaches the
  expander is reasoned from these bounds, not measured. The skimmer's and the
  reader's limits the build lets happen; lifting them is theirs, and lifting the
  expander's is the expander's.

## What lives here

```text
scm/
  README.md                 ← you are here — the module and its vocabulary
  DOCS.md                     the architectural sketch and the data flow
  index.ts                    the module object: phases, then three in-file functions
  types/scheme-facts.ts       the facts it publishes
  tests/                      the module's tests, through its object
```

## Navigation

- Up: [`../../README.md`](../../README.md) — the Scheme language directory.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch.
- [`../../../../contracts/embodiments/README.md`](../../../../contracts/embodiments/README.md)
  — the spine this module implements.
- [`../../lib/reading/README.md`](../../lib/reading/README.md) — the read.
- [`../../lib/skimming/README.md`](../../lib/skimming/README.md) — the skim.
- [`../../lib/expanding/README.md`](../../lib/expanding/README.md) — the
  expansion.
- [`../../lib/lib/lexing/README.md`](../../lib/lib/lexing/README.md) — the
  tokens.
