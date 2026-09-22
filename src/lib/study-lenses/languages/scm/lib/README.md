<!-- cspell:ignore scheming datums -->

# lib/scheming

**A shelf of Scheme machinery**, not a module. It holds a family of one subject
— machinery that knows the language and nothing of the package built on it — and
adds nothing of its own. There is no entry point here, no dispatch, no
`types.ts`, and no runtime file of any kind: **this directory is documentation
and subdirectories.** An member is reached by its own path, never through
anything here.

It sits under the shared [`lib/`](../../../lib/README.md) tier, so the tier's
bar is inherited whole: every member is lifecycle-blind, level-blind and
lens-blind. Knowing a language is not knowing the package's domain, which is the
same ground the tier's `scanning/` and `classifying/` stand on — they carry
JavaScript knowledge where these carry Scheme's.

**Why a folder rather than a leaf.** Scheme names its own stages —
`source → read → import → expand → evaluate` — and a leaf named for the one
stage that exists today would have to be renamed or displaced the moment a
second arrives. The stage list is also what a reader needs in view to understand
why a member stops where it does: the reader hands on datums because the next
stage, whichever it turns out to be, is a different stage.

## The region's boundary

The admission rule: **a member speaks only Scheme.** Something needing the
package's lifecycle payload, a language level, or a lens is not admissible here,
and relocating it would be the honest move rather than widening this bar.

**The stage clause is gone** (human ruling 2026-09-18). It read _a member owns
one named Scheme stage — or one named projection of one — and speaks only
Scheme_, and it was struck because it had begun refusing work it had no quarrel
with. `skimming/` is about **reading quickly** — a posture, not a lifecycle
phase — and when a second shape under that one posture was wanted, a rule
counting stages could answer only by making it a second member or by being
widened again. Neither answer was about Scheme, which is what the bar is for.

**What goes with it.** The stage list was the organizing principle; it is now
the **map**. It still says why the reader stops where it does, and still names
four stages nothing here builds — but it no longer decides admission, and this
shelf is organized by the one thing the rule still names.

**One exclusion does the work the stage clause used to.** A directory producing
only an **intermediate** — something no consumer receives on its own — is not an
member; it belongs in [`lib/`](./lib/README.md). That clause is what keeps the
rule closed, and since 2026-09-18 it is the **only** thing keeping the lexical
seam out: lexing speaks only Scheme, so it meets the rule in full [read:
[`./lib/lexing/DOCS.md` § Why this module is not a member](./lib/lexing/DOCS.md#why-this-module-is-not-a-member)].

### What a projection is, and why the rule names one

> **SUPERSEDED as a rule, kept for its reasoning** (2026-09-18). The heading is
> unchanged because other documents link to it.
>
> What follows was written for the struck stage clause and no longer decides
> admission. It is kept rather than dropped because the reasoning is still this
> shelf's: what a projection is, and why an INTERMEDIATE belongs in `lib/`.

**The rule was widened here** (human ruling 2026-09-17). It read _a member owns
one named Scheme stage_, full stop, and it is recorded as widened rather than
presented as what it always said, because a second member arrived owning no
stage at all.

A **projection** is a **whole second answer to the same source text** — a value
a consumer receives on its own, derived from no other member's output — and its
README names the stage it projects. It is not a stage: it consumes nothing a
stage hands on and hands nothing to the next one, so
`source → read → import → expand → evaluate` is unchanged by one existing.

**A module producing only an INTERMEDIATE of a stage — something no consumer
receives on its own — is not a member.** It belongs in `lib/`. That clause is
what kept the rule closed, and it is not decoration: tokens are also built from
the same source text and also answer a different question about it, so without
it `lib/lexing/` would be admissible on the rule's own face.

**Note what the naming obligation attached to.** A projection names the stage it
projects **in its README**, not in its directory name. `skimming/` is named for
what it does, exactly as the gerund convention has `reading/` named for what it
does.

`skimming/` was the first, and projects **`read`** — in two shapes since
2026-09-18: a flat n-ary array for a tree view, and cons cells for a
box-and-pointer view. What separates it from `reading/` is not the shape but the
posture: verbatim slices, nothing classified, lenient where the reader is
all-or-nothing, and no reverse offset index.

**The wider alternative was rejected — and then taken** (human ruling
2026-09-18). Dropping the stage clause entirely would leave the shelf named for
a language and organized by nothing, which was the objection. That cost was paid
deliberately: a rule counting stages cannot tell a second shape under one
posture from a second member, and this shelf would rather be organized by one
thing it means than by a count it does not.

### Stages with no member yet

Four of the five stages have none, for two different reasons — the distinction
matters, because one is permanent and the others are not.

- **`import` and `expand` are deliberately absent.** Cross-file macros are what
  force phase levels, and nothing the package teaches needs them. They are named
  here so their absence stays legible rather than being forgotten.
- **`evaluate` is simply unbuilt.** It is on the stage list, it speaks only
  Scheme, and when the package needs one it lands **here**, beside `reading/`.
  **The consequence, named where the claim is made:** an evaluator that runs
  learner code needs a time budget, a sandbox and a streaming surface, and those
  live in `lib/engine/` and the evaluators region. The rule admits such a member
  but says nothing about the dependency it will need, so whoever builds it
  either duplicates that machinery or reopens this. A real open question, not a
  settled placement.

A projection adds none to this count and removes none. `skimming/` projects
`read`, which already has its member; projecting a stage does not build it.

### What this shelf excludes, permanently

- **The package's own domain.** No lifecycle payload, no language level, no
  lens. The tier's bar, inherited rather than added here.
- **A shelf-level `types.ts`.** Nothing beside this README mints a type or a
  vocabulary, and nothing here composes or runs.
- **Cross-language abstraction.** This shelf is Scheme's. A shared abstraction
  over two languages would belong somewhere neither owns.
- **Shared truth — this item left the list on 2026-09-17, and the departure is
  recorded rather than removed.** It read: _there is one member, so there is
  nothing yet that two members share; a `types.ts` here would be a shared
  contract invented ahead of its second user._ Every clause was true when
  written, and the condition it named was **met rather than overruled** — a
  second member arrived and what the two share became discoverable by comparison
  instead of invented. That shared truth lives in [`lib/`](./lib/README.md), a
  sub-tier and not a member. A heading that says _permanently_ makes an item's
  departure the thing worth recording, which is why this bullet stands where a
  removal would have left nothing to notice.

## Structural constraints

Four rules bind the members. They are stated here because more than one member
must agree on them; everything about how a single member is built is in that
member's own `DOCS.md`.

- **This directory holds documentation and subdirectories only.** No `types.ts`,
  no runtime file. Adding either is a design event, not an edit. (This once said
  _the region_ rather than _the region directory_; the narrowing is the record
  of 2026-09-17, when `lib/` gained runtime files as exactly such an event.)
- **There are no barrel files and no shelf entry point.** An member is imported
  by its own path, and that path is its contract.
- **Members do not import each other.** Nothing here composes, so an
  member-to-member dependency would be the first step of a layer this shelf
  deliberately does not have. **`lib/` is the shape that keeps this true under a
  shared seam**: members import _down_ into it, and it imports none of them
  back. A sub-tier several members import is not a layer between them, because
  nothing there calls a member or knows one exists.
- **A published index keyed by a path is built on a null prototype** (human
  ruling 2026-09-17). `Object.create(null)`, so a path a member never minted
  reads as `undefined` rather than as an inherited `toString`. The keys are
  machine-minted, but a consumer may hold an arbitrary string — one read out of
  a DOM attribute, say — and a `Record` lookup is the only published place an
  member can hand back something it never put there; on a plain object literal
  the lookup returns a function typed as a span and the crash lands a frame
  later on `.start` [measured: `node -e "console.log(typeof ({})['toString'])"`
  → `function`]. It reaches `SpansByPath`, which both members declare, and
  nothing else today — `PathsByOffset` is an array rather than a `Record`, so no
  key of a caller's can reach it.

  **The rule was stated ahead of either member implementing it.** `skimming/`
  ships it on both surfaces. `reading/` shipped it in `4f4b661a`. The
  alternative considered and rejected was recording the divergence as permanent:
  it would have made "assume neither" a standing cost on every consumer holding
  both, to save one line.

## Where the members disagree

One source has two answers here, deliberately, and it is recorded at this level
because the member that will have to match it is not the member that made the
choice.

**`(a . b c)` is REFUSED, not migrated** (2026-09-18, `skimming/skim-cons.ts`).
A dot with more than one sexp after it is a `.` where a dotted tail cannot go,
so the frame folds proper and `misplaced-dot` is reported.
[`reading/build.ts`](./reading/build.ts)'s `foldFrame` takes `elements.at(-1)`
as the tail unconditionally and would read the same source as `(a b . c)` —
migrating the dot silently. It can afford to today, because it discards every
datum whenever a failure was recorded, so that tree reaches nobody; `skimming/`
publishes its tree BESIDE its failures, where a silent migration would draw a
structure the learner did not write.

**When `reading/`'s `exceptions` cluster lands it must either match this refusal
or record why the region carries two answers for one source.** The same holds
for `misplaced-dot` generally: `skimming/` constructs it today and `reading/`,
which owes five causes by contract, constructs one.

## What lives here

```text
lib/scheming/
  README.md     ← you are here — the shelf, its bar, and what binds its members
  reading/        the read stage: Scheme source text → datums
  skimming/       a projection of read, in two shapes: flat n-ary arrays, and cons cells
  lib/            NOT a member — the sub-tier holding what two members share
  sandbox/        NOT a member — a dev harness that runs the reader by hand
```

The members:

- [reading/](./reading/README.md) — the reader: it drains a whole source string
  into the sequence of datums it contains, with a span projection tying every
  datum back to the text it came from, or refuses with typed failures. Its
  product is a **datum** — plain nested data — not a syntax tree, and not
  JavaScript.
- [skimming/](./skimming/README.md) — the projection of `read`, **reading
  quickly**: the same source string drained into a flat n-ary array for a tree
  view (`skim.ts`) or into cons cells for a box-and-pointer view
  (`skim-cons.ts`), where a lexeme is always the source text that spelled it.
  Its product is a **picture**, not data an evaluator could take — not because
  of its shape, which can now be `reading/`'s, but because a leaf is
  unclassified text and an evaluator would have to bring its own classifier and
  string codec.

The non-members, listed because a directory here reads as a member until
something says otherwise:

- [lib/](./lib/README.md) — the sub-tier. It owns no stage and projects none.
  Members import **down** into it; nothing there imports a member, and nothing
  there composes or runs anything of its own.
- [sandbox/](../sandbox/README.md) — a development harness. It bundles the real
  module and serves it to a page, holds no second copy of anything, and is
  imported by nothing.

**This directory carries a `README.md` and no `DOCS.md`**, on the tier's own
terms: a shelf is a set of independent members rather than one functional unit,
so it has no single architecture to describe and no data flow of its own [read:
[`../../../lib/README.md`](../../../lib/README.md), human ruling 2026-09-16,
applied here 2026-09-18]. Each member states its own, in its own directory. What
survives at this level is a bar, an inventory, and the four rules above — and
those are a shelf's business, not a module's.

## Navigation

- Up: [`../../../lib/README.md`](../../../lib/README.md) — the shared `lib/`
  tier and its bar.
- The members: [`reading/`](./reading/README.md) and
  [`skimming/`](./skimming/README.md).
- The sub-tier: [`lib/`](./lib/README.md) — what two members share, and the
  stricter rule governing what may join it.
- The tier's other family folder:
  [`../../js/lib/questioning/README.md`](../../js/lib/questioning/README.md).
