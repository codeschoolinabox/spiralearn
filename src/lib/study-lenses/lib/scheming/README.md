<!-- cspell:ignore scheming datums enlivener enliveners quasiquote unquote -->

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

The admission rule: **a member owns one named Scheme stage, and speaks only
Scheme.** A module that needed the package's lifecycle payload, a language
level, or a lens would not be admissible here, and relocating it would be the
honest move rather than widening this bar.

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

### What the region excludes, permanently

- **The package's own domain.** No lifecycle payload, no language level, no
  lens. That is the tier's bar, not this region's addition to it.
- **Shared truth.** The region mints no types and no vocabulary of its own.
  There is one member, so there is nothing yet that two members share; a
  `types.ts` here would be a shared contract invented ahead of its second user.
  Each member states its own contract in its own directory, and the region's
  `DOCS.md` records why that is so rather than describing machinery it does not
  have.

## What lives here

```text
lib/scheming/
  README.md     ← you are here — the region and its admission rule
  DOCS.md         the region's architecture and decisions
  reading/        the read stage: Scheme source text → datums
```

- [reading/](./reading/README.md) — the reader: it drains a whole source string
  into the sequence of datums it contains, with a span projection tying every
  datum back to the text it came from, or refuses with typed failures. Its
  product is a **datum** — plain nested data — not a syntax tree, and not
  JavaScript.

## Navigation

- Up: [`../README.md`](../README.md) — the shared `lib/` tier and its admission
  rules.
- Architecture and decisions: [`./DOCS.md`](./DOCS.md).
- The members: [`reading/`](./reading/README.md).
