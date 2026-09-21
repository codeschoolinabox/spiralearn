# lib/distilling

An envelope-free reading of a program's **parse and scope-analysis results**.
Given a snippet's facts — embody's per-stage record, where each stage is tagged
as trustworthy or failed — produces one frozen bundle of the four parse
artifacts a static consumer reads: the **token stream**, the **set-aside
comments**, the **syntax tree**, and the **escape list** of references no
program scope resolves. When any stage the bundle needs did not complete, it
produces **nothing at all**.

Distilling **reduces**; it never judges and never derives. It hands a consumer
four values that embody already computed, stripped of the staging machinery that
carried them — it does not parse, does not walk the syntax tree, and does not
resolve a scope. Whether a program is admissible, whether a reference is a
mistake, what any of it means: all of that is the consumer's.

**Two properties make this a leaf rather than a helper**, and both are why it is
named for distillation:

- **Many-to-one.** Four separately-failable stages collapse into one flat
  bundle. A consumer that read the stages itself would carry four narrowings and
  four failure branches.
- **All-or-nothing.** A distillation yields the essence or it yields nothing.
  There is no partial bundle — a consumer never receives three of four
  artifacts, so it never has to ask which one is missing.

## Glossary

**Facts** — embody's per-stage record for one settled snippet (`Facts` in
`study-lenses/embody`). This leaf reads four stages — `tokens`, `ast`,
`entwined`, `environment` — and reads no others.

**Stage envelope** — the tagged wrapper embody puts around each derived stage:
`{ ok: true, value }` when the stage is trustworthy, and on failure
`{ ok: false, cause }` **which may also carry `value`** — the stage's _account_.
⚠ **The failure arm is not value-free, and assuming it is would be a defect
here.** Embody's failure grammar lets a failed stage publish partial or
recovered data under the same `value` key its success arm uses, distinguished
only by `ok: false` (human rulings 2026-09-01, the same-key design, and
2026-09-02, permanently optional); the `ast` stage's failure additionally
enumerates the **invented** nodes of a recovered tree. "**Values, never
envelopes**" is the rule this leaf exists to enforce at one place instead of at
every consumer: no envelope, no cause, no account, and no embody type crosses
out of here.

**The undetermined signal** — the package's name for this leaf's `null`, and for
the branch a caller takes on it: there was nothing here to distil, so no
language level is consulted and the caller answers undetermined by its own hand.
It is a **signal, not an error**. "Did not parse" is a legitimate fact about a
program, and what it means is the caller's to decide.

**Escape list** — the references that no scope in the program resolves, read off
the root scope's **`through`** list. Those are the names a program reaches for
and does not itself declare: globals, both the admitted and the unrecognised.
(The term is the language-levels region's.)

**Root scope / `through`** — embody's scope environment is a tree of lexical
scopes; its root is the program's own scope, and each scope's `through` holds
the references that escaped it unresolved. At the root, escaping means escaping
the program.

**`UnresolvedReference`** — one entry of the escape list: the reference's
`name`, the identifier `node` it occurs at, and that node's `nodePath`.

**`nodePath`** — the canonical, dot-delimited path rooted at the `Program` node,
carried here as a plain `string`. It is read from the **entwined graph**,
embody's offset-and-path index over the syntax tree: `byOffset` resolves the
deepest node at a source offset, and its **no-hole contract** — every offset in
`[0, source.length)` resolves at least to the root — is what makes this leaf's
read unconditional and its totality claim true.

**`ParseFacts`** — the bundle: `{ ast, comments, tokens, unresolvedReferences }`
and nothing else. Exactly four keys, no envelope residue. Declared here and
**re-exported** by `language-levels/types.ts`, so the shape a level consumes and
the shape this leaf produces are one contract with one source.

**Freeze-what-you-own** — the bundle and its reference entries are frozen here,
because this leaf built them. The carried values — the token stream, the
comments, the syntax tree — and the borrowed identifier nodes are the
embodiment's, and are left exactly as they arrived.

## The distil rule

One pure pass over four stages:

- **Guard.** If any of `tokens`, `ast`, `entwined` or `environment` is not `ok`,
  the answer is `null` and nothing else is read. This is first, and it is what
  makes every read below unconditional.
- **Unwrap** the token stream, the set-aside comments and the syntax tree from
  their stage values.
- **Project the escape list.** Each of the root scope's `through` references
  becomes an `UnresolvedReference`: its identifier's `name`, that identifier
  `node`, and the `nodePath` the entwined graph holds at the identifier's start
  offset. A through-reference's identifier is an identifier node by
  construction, and an identifier has no children — so the deepest node at its
  start offset is itself.
- **Freeze what is owned.** Deep-freeze the bundle and the reference entries;
  except the carried values and the borrowed nodes.

## What lives here

```text
lib/distilling/
  README.md                  (this — orientation + glossary + the distil rule)
  DOCS.md                    architectural sketch + Mermaid data flow
  types.ts                   ParseFacts, UnresolvedReference
  assemble-parse-facts.ts    the single public export
  tests/
    assemble-parse-facts.test.ts
```

⚠ **The export keeps the name its callers already know.** The directory is named
for what this leaf does to the facts; the function stays `assembleParseFacts`
because it arrived here by transport, and renaming it across its call sites
would be authorship rather than a move. A directory verb differing from its
export's is ordinary here: `scoping/` holds `derive-scope-usage.ts` and
`scanning/` holds `derive-input-elements.ts`.

⚠ **The suite here is the leaf's own half.** The reduction's contract tests live
beside it; the tests that cross into a **language level** — the ones pinning
that two independent walks stamp the same node-path dialect — stay in
`orchestrate/lib/validating/tests/`, where a region may legally hold both halves
of a seam. This leaf is level-blind, and its tests are too.

## Public API

```ts
import assembleParseFacts from './assemble-parse-facts.js';

const distilled: ParseFacts | null = assembleParseFacts(facts);
```

`facts` is embody's `Facts` — the whole per-stage record, taken **wrapped**.
Unlike this tier's other leaves, the narrowing is not the caller's one-line
boundary: deciding whether four stages completed **is** this leaf's subject, so
taking the unwrapped values would leave the caller holding exactly the work this
exists to remove.

⚠ **This leaf publishes no alias for the nullable result**, deliberately: an
alias here would hide from every caller the one decision the leaf hands back.
`orchestrate`'s `AssembledParseFacts` is a different thing and stays — it is
that region's word for its own caller-side undetermined branch, not a name for
this return.

Behavior:

- **Total.** Every `Facts` yields either a bundle or `null`; nothing throws.
- **Pure.** No mutation of the facts or any AST node — safe on deep-frozen
  input.
- **Frozen.** The returned bundle and its reference entries are frozen; the
  carried values and borrowed nodes are left as they arrived.
- **Deterministic.** Same facts, same output. No config, no randomness.
- **No second parse.** The syntax tree and token stream are carried by
  **reference** from the facts — this leaf never re-reads source text.
- **Source-ordered.** The escape list follows the root scope's `through` order.

## Edge cases

- **A failed stage's account is never distilled.** Embody's failure grammar lets
  a failed `tokens` or `ast` stage carry partial or recovered data under the
  same `value` key; this leaf narrows on `ok` alone and never reads an account.
  **A recovered tree is not a parse** — distilling one would hand a level an
  invented program to answer about — and a consumer that wants the account reads
  the facts itself.
- **The empty program distils.** Empty is parsed, not undetermined — an empty
  program yields a bundle whose escape list is an empty frozen array.
- **A grammar-only failure is still nothing.** A program that tokenizes but does
  not parse fails the `ast` stage, and the answer is `null` — the guard is over
  all four stages, not over the parse alone.
- **A fully resolved program carries an empty escape list**, which is a bundle,
  not a `null`. "Nothing escaped" and "nothing distilled" are different answers
  and a consumer must not conflate them.
- **Unfrozen input stays unfrozen.** Values that arrive unfrozen are carried out
  unfrozen; this leaf freezes only what it built.

## Where this leaf stops

- **The snippet type is not in the bundle.** It is not a parse artifact. A
  consumer whose question depends on it — an admission gate's type axis, where a
  program read as a script has different semantics from the same text read as a
  module — reads `facts.type` itself.
- **Judgment.** Whether a program is admissible to a language level, whether an
  escaped name is a mistake, whether a lens should be offered: the consumer's.
- **Deriving anything.** Parsing, walking the tree, resolving a scope: embody's,
  computed once, and only read here.

## Conventions

- **Pure and synchronous**, with no module-level execution and no configuration.
- **`types.ts` imports `acorn` only, and that is load-bearing.**
  `language-levels/types.ts` re-exports these declarations, so **anything that
  file imports becomes a type edge of the level spine.** An embody import there
  would silently break the language-levels region's stated invariant that no
  type edge runs from levels into embody — and **the repo's existing
  subsystem-boundary zones do not reach this tier**, because this tier sits
  outside the subsystem-boundary zones, which is the very reason the leaf lives
  here. `nodePath` is a plain `string` for this reason, not by accident. ⚠ This
  is also why the four stages are not taken as a `Pick<Facts, …>`: a declared
  subset would put `Facts` in this file, and the constraint above forbids it.
  The narrowing is documented instead, one entry up.
- **Type-only coupling to embody in the function file, and the charter argument
  is stated rather than assumed.** The tier charter widens to admit "embody's
  **structural fact-types** (a scope graph, an AST) … type-only when that
  structure is the leaf's own subject" [read:
  [`../../../../lib/README.md`](../../../../lib/README.md)]. ⚠ **This leaf
  stretches that sentence further than its siblings do**, and the stretch is
  deliberate: `scoping` consumes `Environment`, a scope graph, squarely inside
  the widening, whereas this leaf consumes `Facts` — the **staging record**
  rather than a structural fact. The stretch is admissible on the widening's own
  stated ground, because the staging decision **is** this leaf's subject: a leaf
  that took the unwrapped values would be a leaf with no reason to exist. The
  properties the widening protects all hold — the import is type-only, no
  runtime edge is created, and no cycle can arise in either direction.
- **No level knowledge, in source or in tests.** The leaf names no level,
  imports none, and its suite imports none.
- **`ParseFacts` is a cross-consumer contract**, declared here and re-exported
  by `language-levels/types.ts` rather than mirrored — one shape, one source.
  This is the mechanism that file already applies to the screening leaf's
  `Violation` and `SourceRange`, which it re-exports on the stated ground that
  "a second declaration would be a second source".

## Consumers

- **`orchestrate/derive-study.ts`** — distils once per settle and hands the
  bundle to the validating library's memoized validate, which consults each
  registered level.
- **`lenses/quiz/core.ts`** — its applicability gate distils the facts to ask a
  language level whether the program is one it can pose trustworthy questions
  about.

Both hand the bundle to a language level. The leaf does not know that, and does
not need to: it publishes a shape, and the level region re-exports it.

## Why this module exists

Two consumers in different regions need the same four values out of the same
staged facts, and each of them hands the result to a language level. Doing that
work at each call site would mean four stage narrowings and four failure
branches written twice, and — worse — **two independent answers to "did enough
of this program derive?"** that nothing forces to agree.

**Why the leaf tier, and not the two homes a reader will think of first:**

- **`orchestrate/`'s region root** is the cheapest option and it is _legal_ —
  the eslint zone bars `lenses/**` from `orchestrate/lib/**` only, so a
  region-root file would be importable by a lens. It is rejected on design, not
  on tooling: a lens reaching into the orchestrator inverts the layering, since
  the orchestrator is what composes lenses.
- **`language-levels/`** looks the most natural, since it already published this
  vocabulary and both consumers hand the result to a level. It is rejected
  because the reduction reads embody's `Facts`, and that region holds a stated
  invariant that **no type edge runs from levels into embody**. Putting the
  reduction there would break it; publishing the vocabulary from here and
  letting the region re-export preserves it.

**Why "distilling", when the package already had three words for this.**
_Assemble_, _project_ and _reproject_ were all in use before this leaf existed,
and every one of them is ambiguous here: _project_ is the tier's universal verb
(every leaf projects something), and _Assemble + freeze_ is a standing phase
name in three sibling sketches on this very tier. `distil` had no prior use
anywhere in the package, so it has no prior collision — and it carries the two
properties that actually separate this leaf from its neighbours, many-to-one and
all-or-nothing.

The split is strict: **distilling reduces; consumers judge.** Whether the
program is admissible to a level, whether an escaped name is a mistake, whether
a lens should be offered — never this leaf's.

## Navigation

- [`DOCS.md`](./DOCS.md) — the architectural sketch and the decisions.
- [`types.ts`](./types.ts) — `ParseFacts` and `UnresolvedReference`.
- Tier index: [`../../../../lib/README.md`](../../../../lib/README.md); package
  root: [`../../../../README.md`](../../../../README.md).
- Consumers:
  [`../../../../orchestrate/lib/validating/`](../../../../orchestrate/lib/validating/README.md)
  holds the memoized validate over this bundle, and the seam tests that cross a
  real level; [`../../../../lenses/quiz/`](../../../../lenses/quiz/README.md)
  distils inside its applicability gate.
