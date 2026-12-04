# levels

Language levels as passive, consultable libraries. A level is a curated slice of
a notation packaged as data and one pure function: a judgement over a whole
embodiment, and the catalogs that word what it reports. A level **answers when
consulted — it is never a plugin and never an actor** — and levels never ship
lenses.

The package [README](../../README.md) owns what a language level, a verdict, the
chosen level and warn/block mean; this document owns the level contract's
mechanics.

## What lives here

```text
contracts/levels/
  README.md       this file — the level contract's mechanics + navigation
  DOCS.md         the kind's architectural sketch
  types.ts        the contract every level satisfies
  tests/          the kind's type-level claims, and the conformance suite
                  every level's own tests register
```

The levels themselves live with the embodiment module whose embodiments they
judge, under `embodiments/<language>/<module>/levels/`. A level is a subset of
its notation: it defines a sub-language, not a different language — a filter on
the code a learner wrote, for the orchestrator to warn or block on. It only
subsets, and changes nothing of what a program means. It carries no events and
no machine; levels and evaluators are independent axes, many to many. A host or
a curriculum may pair a level with the evaluator whose applicability covers it —
by the lens it opens on, since it names no evaluator; the choice is theirs, and
no member of either contract states it.

## The level contract

Every level exports one object satisfying the contract:

- **id** — the level's identity, unique within its notation. A level's id is per
  embodiment module: two modules may each have a level of the same id, and they
  are two levels.
- **notation** — the id of the embodiment module it sits with, whose embodiments
  it judges.
- **label** — the level's display name, as a [message](../message/README.md) of
  the module it sits with, worded by the level's catalogs.
- **judge** — pure, synchronous and total: a whole embodiment in, a
  **judgement** out. It never reads the source again and never derives what the
  build already derived — one truth about the program, the embodiment's.
- **catalogs** — the catalogs of the embodiment module it sits with, for the
  level's label and for every message its report can carry, one per human
  language, the English one complete. The ids are that module's; the level
  carries the catalogs so that whoever runs it can word what it returns.

The shape, compactly (the full contract with its doc-comments is
[`types.ts`](./types.ts)):

```ts
type Level = {
	id: LevelId; // per embodiment module
	notation: ModuleId;
	label: Message;
	judge: (embodiment: Embodiment) => Judgement;
	catalogs: ReadonlyArray<Catalog>;
};
type Judgement = { verdict: Verdict; report: ReadonlyArray<ReportEntry> };
type Verdict = 'yes' | 'no' | 'cannot-judge';
type ReportEntry = Message & { span: Span };
```

## The judgement

A level's `judge` reads **a whole embodiment**: its features list, its canonical
source, and its module's facts, opened through the guard of the module that
built it. So a level can check more than which features appear — a function
defined below the top level, say.

It answers with a **verdict** and a **report**:

- **`yes`** — the program stays inside the level. The report may still carry
  entries, or be empty.
- **`no`** — the program steps outside the level. The report says where.
- **`cannot-judge`** — the level cannot tell. That is its answer for an
  embodiment whose barring edge bars what the judgement needs — a program that
  cannot be read has no reading to judge — and for an embodiment whose facts no
  guard the level reads opens — another module's, one that reads the same
  notation included. A typo never reads as a level violation.

The three answers are the level's own to return: nothing upstream decides
"cannot judge" for it, and `judge` is total — it returns one of the three for
every embodiment it is handed, and never throws. No level held is an absence,
not a fourth answer: with no level held nothing is judged.

A **report entry** is where the program meets the level's edge: a message id of
the module it sits with, with typed slots, and the span of canonical source it
is about. An entry is returned **unworded**. The orchestrator resolves it
through the level's catalogs, in the code's human language, and projects its
span onto what the learner wrote through the embodiment's text map. An entry
carries no severity: it never blocks execution — what the orchestrator does on a
"no" is global and its own, never a property of one entry.

## Consulted, never in charge

A level is stateless and pure: the same embodiment produces the same judgement,
and callers own all memoization. **The orchestrator runs it** — over an
embodiment `build` returned or a lens raised, never inside `build` — and the
verdict is session state, never on the embodiment. It runs the one level the
learner holds, and no other.

A level is present, never imposed. A verdict is never a lifecycle stage, never a
build input and never the barring of a phase: a program that breaks the
learner's level is still built whole, it reads, and its evaluations are carried.
Lens and evaluator applicabilities never see a verdict or the chosen level. And
a level is a slice, never a rung: nothing here ranks levels or moves a learner
between them; progression belongs to the curriculum around the package. Nothing
guarantees that a notation's levels nest — a verdict speaks for the level judged
and for no other.

## What a level ships — and never ships

A level ships its judgement and its catalogs. **Levels never ship lenses**: a
lens gates on what a program is — its features, its facts — never on a level. No
level gets anything special from the architecture; each is simply one of its
notation's.

What a module attaches to its levels beyond this contract — reference
documentation, data for an editor — is that module's, typed in its own
directory, and no contract member names it.

## Conformance

What no type holds is checked by the level conformance suite, a registering
factory under `tests/` that every level's own tests call with the level and
embodiments its module builds: `judge` returns one of the three answers and
never throws; it leaves the embodiment untouched and answers the same twice;
every entry's id is in the level's English catalog and every slot its template
names is on the entry; every entry's span lies inside the embodiment's canonical
source; an embodiment whose facts none of the level's guards opens is answered
`cannot-judge`.

## Adding a level

A level is one directory exporting one object:

```text
embodiments/<language>/<module>/levels/<level id>/
  README.md      what this level curates, and for whom
  index.ts       the Level object (default export)
  …              its judgement, its catalogs, its types — the level's business
```

A level imports the embodiment module it sits with, for its guard and types. It
sits under `embodiments/`, so that axis's rule is its rule
([`embodiments/`](../../embodiments/README.md)). It imports any embodiment
module or evaluator of any language by public surface, never a sibling's shelf,
and no lens or the orchestrator. Until `eslint-rules/study-lenses-axes/` is
wired, the lint holds the older, closed rule. It is listed in the orchestrator's
registry by the orchestrator; a host adds none.

## Glossary — the kind's terms

The package glossary owns the shared meanings; these entries add the mechanics
this kind owns.

- **level id** — a level's identity within its notation.
- **judge** — a level's one function: a whole embodiment in, a judgement out;
  pure, synchronous, total.
- **judgement** — what `judge` returns: a verdict and its report.
- **verdict** — one of three answers: `yes`, `no`, `cannot-judge`. The word is
  the package's for a level's answer, and is used for nothing else.
- **cannot judge** — the answer of a level that cannot tell: the program could
  not be read as far as the judgement needs, or the embodiment's facts are ones
  no guard the level reads opens.
- **report** — the entries a judgement carries; it may be empty under any
  verdict.
- **report entry** — one place the program meets the level's edge: a message of
  the module it sits with, with typed slots, and a canonical span. Unworded, and
  without severity.

## Navigation

- Package root: [`../../README.md`](../../README.md) — the domain model and the
  package glossary.
- [`DOCS.md`](./DOCS.md) — this kind's architectural sketch.
- [`types.ts`](./types.ts) — the contract: `Level`, `LevelId`, `Judgement`,
  `Verdict`, `ReportEntry`.
- What a level reads: [`../embodiments/`](../embodiments/README.md) and
  [`../features/`](../features/README.md). What its report is made of:
  [`../message/`](../message/README.md) and [`../map/`](../map/README.md).
- Each level's own directory documents that level.
