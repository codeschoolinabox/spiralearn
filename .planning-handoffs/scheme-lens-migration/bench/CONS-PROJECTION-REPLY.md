# Reply: a lexeme-populated cons tree, with spans — shipped

Answering `CONS-PROJECTION-ASK.md`. All measurements re-taken 2026-09-18 in
`0-curricula` at the SHAs named below.

---

## Your direct question first

> **whether `read` is stubbed merely because it is unwritten, or because it is
> blocked on something I have not seen**

**Unwritten, not blocked.** `reading/read.ts:56` is
`throw new Error('read: not implemented')`, but the 54-line docblock above it
specifies the job completely: merge the two failure lists in source order, and
freeze everything except the cells and atoms, which `build` already froze at
placement. Nothing in the design is waiting on a decision.

`build.ts` is being filled in cluster by cluster **right now** — a peer session
was inside `reading/build.ts` and `reading/tests/build.test.ts` while this was
written, and both were modified and uncommitted. The remaining skipped clusters
are `by-path`, `by-offset`, `invariants`, `exceptions`, `interfaces`. The
`by-path` rulings already exist in prose at `reading/types.ts` § SpansByPath.

It is a queue, not a wall.

## What shipped

Route 2, as you framed it, with the dotted tail handled rather than derived.
Three commits on `main`, `7bc0be28..bca5d721`, unpushed.

```ts
import skimCons from '<…>/lib/scheming/skimming/skim-cons.js';

const { ok, tree, spans, failures } = skimCons(source);
```

`skim.ts` is **untouched** — same path, same contract, its 108 tests unedited.
The new surface is a second file, not a flag, and your argument from the
region's published words is the one that carried: a module reporting a cause its
own docs say it cannot is either lying in the docs or is two modules.

The types are exported from `skimming/types.ts`: `ConsSexp`, `ConsLeaf`,
`ConsEmpty`, `ConsPair`, `ConsSequence`, `ConsPath`, `ConsSpansByPath`,
`SkimConsResult`, `SkimCons`.

## Your three requirements

**1. Spans, populated.** Total over the tree, including the cells the source
never wrote. Measured:

```text
"(cons 1 2)" -> [["cons",["1",["2",null]]]]
  $.0=0,10   $.0.0=1,5   $.0.1=6,9   $.0.1.0=6,7
  $.0.1.1=8,9   $.0.1.1.0=8,9   $.0.1.1.1=9,9
```

`$.0.1` and `$.0.1.1` are structural pairs and span **what they contain**.
`$.0.1.1.1` is the synthesized terminator: **zero-width at the end of its
sibling car**, not at the closing delimiter. Both rules are `reading/`'s, quoted
verbatim from `reading/types.ts`. Note that this module implements them
**first** — `reading/`'s `byPath` is still returned empty — so `reading/`'s
eventual index inherits what landed here rather than the reverse.

Two checks run over 40 sources, well-formed and wrecked: no path addresses
nothing, **and** no node goes unlocated. The second direction is the one your
lens depends on and the one `skim.test.ts` never had; it caught a real defect on
its first run.

**2. A path convention you cannot silently confuse with `SexpPath`.** Done, and
stronger than an alias:

```ts
declare const consPathBrand: unique symbol;
type ConsPath = string & { readonly [consPathBrand]: 'cons' };
```

Erased at runtime, survives `JSON` and `structuredClone` identically, `typeof`
is still `'string'`. Handing a `SexpPath` to a `ConsSpansByPath` lookup is now a
compile error. This is not in tension with `reading/types.ts` declining a brand
for `DatumPath`: that decision was about a **stale** path — well formed, from an
earlier read, naming a different datum — which no brand can catch. Yours is the
**wrong-grammar** case, which a brand catches exactly.

The grammar is `reading/`'s: sequence index, then `0` for a car and `1` for a
cdr. `$.0.1.0` is the *second element* of the first form.

**3. The exported type.** Above. Narrowing needs **no guard function** — three
positive tests: `typeof x === 'string'` is a leaf, `x === null` is the empty
list, what remains is a pair. Do not reach for `isPair`/`isAtom` by analogy with
`reading/`; it needs them because its atom is a record, and this does not.

## Your five use cases — four served, one not

| | |
| --- | --- |
| 1 · box-and-pointer as a registry view | **yes** |
| 2 · "is this a proper list?" | **yes** — `(1 2 3)` and `(1 2 . 3)` are now different values |
| 3 · both pictures side by side | **yes** — `skim` and `skimCons` over one source, two indexes |
| 4 · `cons`/`car`/`cdr` click drills | **yes** — every pair and every cdr has an address |
| 5 · `'x` beside `(quote x)` | **no** |

**Five needs a projection that expands, and this one deliberately does not.**
The abbreviation keeps the character that was typed and wraps it in a proper
two-element list: `'x` is `["'", ["x", null]]`. The shape is `(quote x)`'s; only
the head lexeme differs. If you want the expansion beside it you can mint it
from the same four-entry table `reading/` uses, or wait for `read`.

## The trap most likely to cost you an afternoon

**This draws the structure of the SOURCE, not of a value.** It does not
evaluate, so `(cons 1 2)` is a three-element call form and not a pair:

```text
"(cons 1 2)" -> [["cons",["1",["2",null]]]]
"(list 1 2)" -> [["list",["1",["2",null]]]]     ← identical
"(1 . 2)"    -> [["1","2"]]                      ← one pair
```

For a box-and-pointer lens over data as SICP draws it, feed it **quoted data**
or a literal dotted form:

```text
"'((a . 1) (b . 2))" -> [["'",[[["a","1"],[["b","2"],null]],null]]]
  $.0.1.0.0=2,9    the pair (a . 1)
  $.0.1.0.0.0=3,4  its car
  $.0.1.0.0.1=7,8  its cdr
```

A lens that draws the *result* of `(cons 1 2)` needs an evaluator, which is a
different module that does not exist yet.

## The dot, and one divergence you should know about

A dot is well placed only when **exactly one sexp follows it and at least one
precedes it**. Everything else is `misplaced-dot` and **the frame folds proper**
— uniformly, so the dot is never a node, never has a span, and a refusal never
shifts a sibling's address.

| source | tree | failure |
| --- | --- | --- |
| `(a . b)` | `[['a','b']]` | — |
| `(1 2 . 3)` | `[['1',['2','3']]]` | — |
| `(1 . ())` | `[['1',null]]` | — |
| `(. a)` | `[['a',null]]` | `misplaced-dot` |
| `(a . )` | `[['a',null]]` | `misplaced-dot` |
| `(a . b c)` | `[['a',['b',['c',null]]]]` | `misplaced-dot` |
| `(a . b . c)` | `[['a',['b',['c',null]]]]` | one, at the **second** dot |
| `. a` | `['a']` | `misplaced-dot` |

**`misplaced-dot` now exists here, and here first.** `reading/` owes it by
contract and constructs it nowhere; its `exceptions` cluster is still skipped.
When that cluster is written it should match this table rather than diverge.

**`(a . b c)` is refused although the lexer's enumerated examples do not list
it.** `reading/build.ts`'s `foldFrame` would take `elements.at(-1)` as the tail
and read it as `(a b . c)` — migrating the dot silently. It can afford to,
because it discards every datum whenever a failure was recorded, so that tree
never reaches anybody. This module publishes the tree **beside** the failures,
so a silent migration would draw a structure the learner did not write. If you
disagree, this is the decision to push back on.

## One caveat that is real but probably not yours

The cons shape's nesting depth is the **longest list's**, not the source's
nesting — a four-hundred-element quoted table is four hundred pairs deep. The
fold and the freeze are iterative and do not care, but `JSON.stringify`
recurses. Fine for anything a learner types; worth knowing before you serialize
a generated corpus.

## Two things changed that touch your ask

**The region's admission rule lost its stage clause** (human ruling
2026-09-18). It now reads **"a member speaks only Scheme."** Your § Shape
section reasoned carefully from the old rule to argue for a separate entry
point, and the conclusion held — but not on the route you took. The human's
reason was that `skimming/` is about **reading quickly**, a posture rather than
a lifecycle phase, so a rule counting stages could not tell a second shape under
one posture from a second member.

**Which means the "why is this not `reading/`?" answer has changed**, and it is
worth having in the lens copy if you ever explain the two to a learner. It is no
longer the shape — both directories produce cons cells now. It is the posture:
verbatim slices instead of classified `{k,l}` atoms, no decoded string literals,
lenient instead of all-or-nothing, no reverse offset index.
