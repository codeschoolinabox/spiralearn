<!-- cspell:ignore scheming datums quasiquote unquote -->

# lib/scheming

A region of one subject — **Scheme**: machinery that knows the Scheme language
and nothing of the package built on it. The region scopes the family and admits
its members; it composes nothing and runs nothing.

Scheme names its own stages, and they are not JavaScript's:
`source → read → import → expand → evaluate`. A Scheme program is **read** into
**datums** rather than parsed into a syntax tree, and the family here is
organized by that list — one member per stage the package actually needs, added
when it is needed.

## The region's boundary

`scheming/` is a `lib/` tier inhabitant, so the tier's bar binds every member: a
member knows Scheme, and knows nothing of the study-lenses lifecycle, its
language levels, or its lenses ([`../README.md`](../README.md) states that bar).
Knowing a language is not knowing the package's domain — the sibling leaves
already carry language-specific knowledge of JavaScript, and this region carries
the same kind of knowledge about a different language.

The admission rule: **a member speaks only Scheme.** A module that needed the
package's lifecycle payload, a language level, or a lens would not be admissible
here, and relocating it would be the honest move rather than widening this bar.

**The stage clause is gone** (human ruling 2026-09-18). It read _a member owns
one named Scheme stage — or one named projection of one — and speaks only
Scheme_, and it was struck because it had begun refusing work it had no quarrel
with. `skimming/` is about **reading quickly** — a posture, not a lifecycle
phase — and when a second shape under that one posture was wanted, a rule
counting stages could only answer by making it a second member or by being
widened again. Neither answer was about Scheme, which is what the bar is for.

**What the region loses with it.** The stage list was the organizing principle
[read:
[`./DOCS.md` § Why a region and not a leaf](./DOCS.md#why-a-region-and-not-a-leaf)],
and the region is now named for a language and organized by one. The stage list
is still the map — it is why the reader stops where it does, and it still names
four members that do not exist — but it no longer decides admission.

### What a projection is, and why the rule names one

> **SUPERSEDED as a rule, kept for its reasoning** (2026-09-18). The heading is
> unchanged because three documents link to it.
>
> What follows was written for the struck stage clause and no longer decides
> admission. It is kept rather than cut because the reasoning is still the
> region's: what a projection is, why an INTERMEDIATE belongs in `lib/`, and why
> a naming obligation attaches to a README rather than to a directory name. The
> intermediate exclusion in particular now does more work than it used to — it
> is the ONLY thing keeping `lib/lexing/` out [read:
> [`./lib/lexing/DOCS.md` § Why this module is not a member](./lib/lexing/DOCS.md#why-this-module-is-not-a-member)].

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
what keeps the rule closed, and it is not decoration: tokens are also built from
the same source text and also answer a different question about it, so without
it `lib/lexing/` would be admissible on the rule's own face and the only thing
keeping it out would be an argument in another document.

**Note what the naming obligation attaches to.** A projection names the stage it
projects **in its README**, not in its directory name. `skimming/` is named for
what it does, exactly as the region's gerund convention has `reading/` named for
what it does; requiring the directory name to carry the stage would refuse this
rule's own first example in the same breath that admits it.

`skimming/` is the first, and projects **`read`** — in two shapes since
2026-09-18: a flat n-ary array for a tree view, and cons cells for a
box-and-pointer view. What separates it from `reading/` is not the shape, then,
but the posture: verbatim slices, nothing classified, lenient where the reader
is all-or-nothing, and no reverse offset index.

**The wider alternative was rejected — and then taken** (human ruling
2026-09-18). Dropping the stage clause entirely, so that admission reads only
_speaks only Scheme_, would have admitted `skimming/` in one word.
[`./DOCS.md` § Why a region and not a leaf](./DOCS.md#why-a-region-and-not-a-leaf)
rests on the stage list being the organizing principle, and the objection was
that a rule no longer naming it would leave the region named for a language and
organized by nothing. That cost was paid deliberately: a rule that counts stages
cannot tell a second shape under one posture from a second member, and the
region would rather be organized by one thing it means than by a count it does
not.

### Stages with no member yet

Four of the five stages have no member, and they are absent for two different
reasons — the distinction matters, because one of them is permanent and the
others are not.

- **`import` and `expand` are deliberately absent.** Cross-file macros are what
  force phase levels, and nothing the package teaches needs them. They are named
  here so their absence stays legible rather than being forgotten.
- **`evaluate` is simply unbuilt.** It is on the stage list, it is admissible on
  the rule above — an evaluator speaks only Scheme — and when the package needs
  one it lands **here**, as a member beside `reading/`. It is not excluded in
  principle; there is just nothing to run yet. (This is worth saying because a
  reader's first question is what reads the datums, and the answer is "a sibling
  that does not exist yet", not "something outside this region".) **The
  consequence, named where the claim is made rather than after someone acts on
  it:** an evaluator that runs learner code needs a time budget, a sandbox and a
  streaming surface, and those live in `lib/engine/` and the evaluators region.
  The admission rule admits such a member — it speaks only Scheme — but says
  nothing about the dependency it will need, so whoever builds it either
  duplicates that machinery or reopens this rule. That is a real open question,
  not a settled placement.

A projection adds no member to this count and removes none from it. `skimming/`
projects `read`, which already has its member; projecting a stage does not build
it, so `import`, `expand` and `evaluate` are exactly as absent as before.

### What the region excludes, permanently

- **The package's own domain.** No lifecycle payload, no language level, no
  lens. That is the tier's bar, not this region's addition to it.
- **A region-level `types.ts`.** Nothing beside this README mints a type or a
  vocabulary. The region still composes nothing and runs nothing, and a member
  is still reached by its own path rather than through anything here.
- **Shared truth — this item left the list on 2026-09-17, and the departure is
  recorded rather than deleted.** The exclusion read: _the region mints no types
  and no vocabulary of its own; there is one member, so there is nothing yet
  that two members share; a `types.ts` here would be a shared contract invented
  ahead of its second user._ Every clause was true when written, and the
  condition it named was met rather than overruled — a second member arrived,
  and what the two share became **discoverable by comparison** instead of
  invented. That shared truth now lives in [`lib/`](./lib/README.md), a sub-tier
  and **not** a member. A heading that says _permanently_ makes an item's
  departure the thing worth recording, which is why this bullet stands where a
  deletion would have left nothing to notice. What stays permanently excluded is
  the bullet above it.

## What lives here

```text
lib/scheming/
  README.md     ← you are here — the region and its admission rule
  DOCS.md         the region's architecture and decisions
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

The non-members, listed because a directory in a region reads as a member until
something says otherwise:

- [lib/](./lib/README.md) — the sub-tier. It owns no stage and projects none.
  Members import **down** into it; nothing there imports a member, and nothing
  there composes or runs anything of its own, so the rule that members do not
  import each other is untouched.
- [sandbox/](./sandbox/README.md) — a development harness. It bundles the real
  module and serves it to a page, holds no second copy of anything, and is
  imported by nothing.

## Navigation

- Up: [`../README.md`](../README.md) — the shared `lib/` tier and its admission
  rules.
- Architecture and decisions: [`./DOCS.md`](./DOCS.md).
- The members: [`reading/`](./reading/README.md) and
  [`skimming/`](./skimming/README.md).
- The sub-tier: [`lib/`](./lib/README.md) — what two members share.
