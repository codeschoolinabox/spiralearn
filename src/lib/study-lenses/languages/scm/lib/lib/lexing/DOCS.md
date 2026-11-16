<!-- cspell:ignore scheming datums lexeme -->

# lexing — Architecture & Decisions

Vocabulary, the escape table and the refusal map: [README.md](./README.md). The
sub-tier this module lives in and the rule that admitted it:
[`../README.md`](../README.md). The region and its stage list:
[`../../README.md`](../../README.md).

This module has **no data twin and no machine twin** (`twin-doc: none`,
2026-09-17). The one thing a data model would record here is the **ownership and
freeze transfer at this module's boundary**, and [§ Decisions](#decisions)
states it in full rather than in a document of its own. No other shape here has
an identity or a lifetime worth a twin: a token is a flat record with no id, and
a failure carries no ordinal because two failures with the same cause at the
same span would be the same failure. The operational model a machine twin would
carry is one monotonic cursor over one string, which
[§ Execution phases](#execution-phases) states in full.

## Why this module is not a member

The region's admission rule is
[`../../README.md` § The region's boundary](../../README.md#the-regions-boundary):

> The admission rule: **a member speaks only Scheme.**

**That is the whole rule since 2026-09-18** (human ruling), and the change cuts
against this module: it used to also require owning a stage or a projection of
one, and lexing owned neither. Lexing speaks only Scheme, so the rule as it now
stands is **met in full** and would admit it. The conclusion below is unchanged
and its ground is narrower — what settles this module is no longer one clause
among several but the region's one remaining exclusion —
[§ What a projection is](../../README.md#what-a-projection-is-and-why-the-rule-names-one):

> **A module producing only an INTERMEDIATE of a stage — something no consumer
> receives on its own — is not a member.** It belongs in `lib/`.

**That exclusion is what settles this module, and since the stage clause was
struck there is no other part of the rule that could.** Tokens are the
intermediate it names: built from the same source text and answering a different
question about it, which is why the rule alone would let them in — but **no
consumer in this region receives a token sequence.** `read` and `skim` each take
a `string` and hand back datums and a tree-view array respectively, and neither
publishes a token in any shape. _In this region_ is the operative scope: `scan`
is exported, so a caller from outside `scheming/` can import it and receive one
directly — and
[`../README.md` § The admission rule](../README.md#the-admission-rule)'s hoist
trigger rules that the signal to move this module **up a tier**, never to make
it a member here. The exclusion settles it mechanically rather than by argument,
which is the whole reason it exists.

**Why the carve-out exists** is the stage list. Lexing is a **seam inside
`read`** — the half that knows characters — and `reading/` owns `read` and
always did. What moved down here is machinery that stage shares with a sibling,
not the stage itself. Were lexing a member,
`source → read → import → expand → evaluate` would have to grow an entry Scheme
does not name, and the region's organizing principle would stop being the
language's own. Were it a peer directory beside the members, it would be a thing
members import — colliding head-on with _members do not import each other_. A
sub-tier is neither: members import **down** into it, it imports no member back,
and nothing routes between members through it.

## Architectural Sketch

> Written Phase 0, before implementation. The Refactor step is held against this
> document — not what the code does, but what shape it takes.

### Execution phases

One phase, and that is the whole of it. **Scan** (sync, pure, total after its
guard) — input: the raw source text, complete, as one string. Output: a sequence
of tokens each carrying its own span, plus the lexical failures found along the
way. Both lists are complete.

One monotonic cursor walks the source once. At each position the scanner takes
**one of four dispositions**, and the count is four rather than three because
the fourth is the module's only genuine branch:

1. **Atmosphere to skip** — whitespace, a line comment, a block comment. It
   produces nothing: no token, and no trace in any span.
2. **A token to read** — recognised, measured, appended.
3. **A fault that abandons its token** — an unreadable run, an unterminated
   string, an unterminated block comment. A failure is recorded and **no token**
   is emitted.
4. **A fault recorded inside a token that still completes** — `invalid-escape`,
   the only one. A failure is recorded, **the token is emitted anyway**, and the
   scan continues **inside** that token to the string's closing quote. So a
   position can be both "a token being read" and "a fault being recorded"
   [measured: `scan('"a\qb\zc"')` → **one** `string` token with lexeme `aqbzc`
   **and two** `invalid-escape` failures]. The glossary's names for 3 and 4 are
   **token-abandoning fault** and **in-token fault**, and those are how they are
   cited: **every universal statement about faults elsewhere means the
   token-abandoning kind unless it names the in-token one.** Never by ordinal —
   a fifth disposition would silently redefine "disposition 3", and
   `../../reading/DOCS.md` records that a numbered cross-reference has already
   gone stale in this region once.

A token's characters are walked twice — once to find its boundary, once to count
the lines it crosses — and that second walk is the only re-reading, bounded by
the token rather than by the source. Lookahead is bounded at two characters,
which is what `,@` and `#|` need and nothing needs more of.

**The datum-comment marker is the one token whose shape looks like an
accommodation and is not.** `#;` is emitted as a bare marker because where the
datum it discards _ends_ is a structural question this seam cannot answer — a
consequence of its own ignorance, not a favour to a consumer. Both consumers
receive the marker and each answers that question its own way.

### Data flow

```mermaid
flowchart TD
    src[("Scheme source text — one complete string")]
    src -->|"ONE monotonic cursor, ONE pass — recognise and measure, pure;<br/>positions counted here, once;<br/>atmosphere is skipped and leaves no trace in any span"| toks[("token sequence — each a kind, a half-open span<br/>with both ends located, and a lexeme.<br/>COMPLETE: a failure never truncates it")]
    src -->|"on the same pass, record each lexical fault, pure;<br/>a token-abandoning fault emits no token"| fails[("lexical failure list — each a cause and a span,<br/>in source order. COMPLETE")]
    src -->|"an in-token fault does not abandon its token — invalid-escape alone:<br/>its failure is recorded on the edge above, and the token still completes"| toks
```

**Three edges, one pass**, and the pass count is spelled out on the edges
because a fan-out from source text means something **different** one level up:
the region's own diagram draws two solid edges out of the same node for `read`
and `skim`, and those are two independent traversals by two members. Here they
are three edges of a single walk. Same glyph, two meanings, in two files a
reader moves between in one sitting.

**The third edge is the module's only join**: for an in-token fault one position
contributes to both outputs — its failure on the second edge, its token on the
third. Drawn as data rather than as control; the four dispositions that produce
these two shapes are an execution fact and are stated above, not here.

**What the diagram does not show, deliberately.** No consumer appears: this
module imports neither, knows neither exists, and has no branch that behaves
differently for one of them. The architectural point — that **one token
_contract_** feeds two folds sharing no rule beyond what a token **is** — is a
claim about imports rather than about the data's shape, so it lives in prose. (A
contract, not a sequence: each consumer calls `scan` itself and folds a sequence
of its own — see [§ Decisions](#decisions).)

- [`reading/`](../../reading/README.md) folds tokens into **datums** — cons
  cells, dotted tails, abbreviation expansion, a datum graph.
- `skimming/` folds the same tokens into a **flat n-ary array** for a tree view
  (`skim`), where a list is a JS array of its elements and there is no improper
  list, or into **cons cells carrying verbatim lexemes** (`skim-cons`), which
  has both. What separates it from `reading/` is not the shape but the posture:
  nothing classified, nothing decoded, lenient, no reverse index.

Those are different structures with different rules, and none is a special case
of another. The seam sits where the agreement stops.

### Structural constraints

- **No structural knowledge, and it is load-bearing rather than incidental.** No
  bracket matching, no datum, no balance. Block comments **do** nest, counted by
  depth — that is lexical — but no bracket is ever matched against another. This
  is what makes the seam shareable at all: two consumers with different
  structures can share a stage that has none.
  [README.md § What this seam excludes](./README.md#what-this-seam-excludes)
  names the test that pins it.
- **The failure list leaves in source order, and that is a property of
  construction rather than of a sort.** Nothing sorts; the cursor is monotonic,
  so faults are recorded in the order their spans start. The one case that has
  to be got right by hand: an unterminated string records **its own** failure
  before the in-token escape failures found inside it, because the literal
  starts earlier [measured: `scan('"a\qb')` → `unterminated-string` at 0-5, then
  `invalid-escape` at 2-4]. A refactor that appended the outer fault last would
  read more naturally, pass every test that does not assert order, and silently
  break the ordering both consumers publish.
- **The guard is the module's only throw, and a separately-importable seam
  guards its own input.** A source that is not a string throws at the boundary,
  because that is a fault in the **calling program** and not a fact about
  anyone's Scheme. There is exactly one such throw because there is exactly one
  argument. Separately, a defensive assertion throws if a sub-scanner fails to
  advance the cursor: it forecloses an infinite loop no type can express, and
  trading it for a returned value would trade a test failure for a hung process.
  **Everything a _source_ can do wrong is a returned value.**
- **Two importable files and no barrel.** `scan.ts` default-exports `scan`;
  `types.ts` exports the seven types. A consumer imports by path, and nothing
  re-exports these in either member.
- **This module imports nothing but its own types.** Not a member, not the
  region's vocabulary, not a sibling, and no repo-wide utility either — the one
  import statement in `scan.ts` names `./types.js` and nothing else. Stated as
  an absolute rather than as "nothing from the region", because the weaker form
  would license a refactor to add a `@utils/` import as already sanctioned.
- **The producer's range is narrower than the vocabulary, and the type does NOT
  say so.** `ScanOutcome.failures` is the whole nine. Narrowing it would need an
  eighth exported name in a module whose entire argument is that one vocabulary
  beats two, and both consumers would widen it straight back the moment they
  merge their own failures in.
  [README.md § Nine causes](./README.md#nine-causes-four-of-them-this-seams)
  carries the sentence a type author cannot miss: **`scan` constructs exactly
  four.**
- **Total, and the totality is a consumer's guarantee.** `scan` always reaches
  the end of its input; a failure never truncates the token sequence. That is
  what lets a consumer report every independent problem rather than one at a
  time.

### Out of scope — and what the caller owns instead

- **Bracket structure, meaning, and the package's domain.**
  [README.md § What this seam excludes](./README.md#what-this-seam-excludes)
  states these.
- **Freezing anything. The caller freezes.** See [§ Decisions](#decisions) —
  this is the largest obligation this module hands out and the only one with no
  mechanical enforcement **yet** — an oracle is owed in the first commit after
  the move
  ([LOSS-LEDGER.md § Declined](./LOSS-LEDGER.md#declined-with-the-reason-recorded)).
- **Holding the source.** The outcome does not carry it. A consumer wanting
  verbatim text slices the source by span and must still be holding the string
  it passed in.
- **The resource budget.** No cap on source length, no cap on the failure list,
  no time limit. A caller feeding source of unbounded or untrusted size owns
  that budget; inventing a number here would make every consumer enforce one
  this module cannot choose for them.
- **Minting the four abbreviation expansion symbols.** `quote`, `quasiquote`,
  `unquote` and `unquote-splicing` have no source text, so there is no lexeme
  for this seam to produce. A consumer's fold mints them.
- **Deciding what a refusal means to a reader.** This module records that a
  source condition holds. Whether it should stop a fold, degrade it, or be
  reported and stepped over is each consumer's ruling — `reading/` is
  all-or-nothing and `skimming/` is lenient, from the same failure list.
- **Any accommodation of a consumer.** No flag, no mode, no option. The
  challenge this rule invites is `Token.lexeme`: it is **decoded** for strings,
  and `skimming/` never reads it at all. That is not a favour to `reading/` —
  escape processing is this seam's own work, because it must decode to find the
  closing quote in the first place. A field one consumer ignores is not an
  accommodation of the other, and making it optional would be.

## Decisions

- **The failure union stays whole at nine, and is owned here** (human ruling
  2026-09-17, reversing a 4/5 split ruled earlier the same day). The split
  reasoned from what `scan` _emits_ — a producer fact — while the union's job is
  to be what a consumer _reports_. `skimming/` **reports** eight of the nine
  through `skim` and all nine through `skim-cons`. **The ruling has since been
  vindicated rather than merely held** (2026-09-18): the reason given for
  keeping `misplaced-dot` in a union no consumer then constructed it from was
  that a cause is a fact about Scheme source text, not a fact about who happens
  to report it — and `skimming/`'s cons surface constructed it first, and
  `reading/` since. A union split on the producers of the day would have had to
  be rejoined. Had the union split, anyone holding both members would merge two
  failure types to report one list, and the region would carry two names for
  `unclosed-list`. **The membership test is that a cause is a fact about Scheme
  source text** — not the count, which is what looks wrong until it is
  explained. The identifiers say the test out loud: `SourceFailure` and
  `SourceFailureCause`.
- **The freeze obligation inverts at this boundary, and it is a PER-CALL rule.**
  `scan` freezes **nothing** [measured: on a returned outcome, `Object.isFrozen`
  is `false` for the outcome, both arrays, every token, every span, every
  position and every failure]. Every span and every failure it returns is
  **owned and frozen by the caller that made that call**. Correspondingly,
  **nothing here may pool a span or a position, or adjust either after measuring
  it** — positions and not only spans, because a consumer may build new span
  objects around the position objects this module measured, so a pooled position
  survives a correct span rule.

  **State it per call, not as a shared object.** `read` and `skim` each take a
  `string` and each call `scan` themselves, so two calls produce two disjoint
  object graphs and no span is ever held by both modules at once. What the move
  changed is not sharing but **blast radius**: a pooled or post-adjusted span
  corrupts whichever consumer made the call, and there are now two modules that
  can be the victim where before there was one. The counterpart obligation is
  stated in `reading/`'s
  [§ Design commitments](../../reading/README.md#design-commitments), because a
  rule written on only one side of a seam is a rule that gets dropped at the
  seam.

- **Positions are measured once, here, while characters are being read.**
  Nothing downstream converts an offset into a line and column, and needing to
  would mean this seam had been crossed. This is why a span carries the line and
  column of **both** ends rather than just its start: a multi-line region has to
  be underlinable to its close by a consumer that has no access to the
  characters.
- **Offsets are UTF-16 code units**, which is what JavaScript's own `length`
  counts. Pinned in the contract because a consumer asserting an index's length
  against `source.length` would be quietly falsified by a code-point count.
- **The lexical contract transported whole, not just its types** (2026-09-17).
  The escape table, the refusal map, the grammar scope and the UTF-16 pin moved
  with the file, because the transport is not done when the file moves — it is
  done when the sentences describing the file move with it. A `types.ts` here
  with its prose left behind in `reading/` would be a contract two members
  import and neither can read.
- **The alternative was to duplicate the scanner, and it was rejected for a
  measured reason rather than a DRY reflex.** Two hand-written Scheme lexers
  would agree on almost everything and diverge silently at exactly one place:
  six of the seven legal escapes coincide with JavaScript's own and `\a` does
  not, so an implementation reaching for a native unescape gets six right by
  accident and decodes alarm to a literal `a`. Only one of the two copies would
  have the test that catches it.

## Related

- [`./README.md`](./README.md) — the seam, its contract, and its vocabulary.
- [`./LOSS-LEDGER.md`](./LOSS-LEDGER.md) — what the transport moved, reworded or
  dropped, and why.
- [`../README.md`](../README.md) — the sub-tier and its admission rule.
- [`../../README.md`](../../README.md) — the `scheming/` region.
- [`../../reading/DOCS.md`](../../reading/DOCS.md) — the consumer that folds
  these tokens into datums.
- [`../../skimming/DOCS.md`](../../skimming/DOCS.md) — the consumer that folds
  the same tokens into a flat n-ary array, or into cons cells.
