<!-- cspell:ignore scheming datums enliven enlivener enliveners -->
<!-- cspell:ignore quasiquote unquote splicing bignums entwine entwining -->

# reading

A **Scheme reader**: it takes a string of Scheme source text and drains it into
the sequence of **datums** the text contains, together with a projection tying
every datum back to the span of source it came from — or refuses, with typed
failures that carry spans of their own. `read` is Scheme's own name for this
operation, and its product is a **datum**, not a syntax tree.

This module does **not** translate Scheme into JavaScript. It produces plain
nested JS data that _stands for_ a Scheme datum, and stops. What any of it means
— which list is a procedure call, which is a special form, which is quoted data
— is a later stage's question, and this one deliberately cannot answer it.

## Where this sits

A directory in [`languages/scm/lib/`](../README.md), Scheme's helpers; it owns
Scheme's `read` stage. Under the shared [`lib/`](../../../../lib/README.md)
tier, so the tier's bar binds: this module knows Scheme, and knows nothing of
the study-lenses lifecycle, its language levels, or its lenses. It **owns its
contract and depends on no consumer** — a consumer imports these types and
re-maps them into its own vocabulary; the dependency arrow points down into
`lib/`, never up.

There are no barrel files here. [`read.ts`](./read.ts) is the entry point a
consumer imports. **`read` is one stage in two halves, and only one of them
lives in this directory.** The lexical half is
[`../lib/lexing/`](../lib/lexing/README.md), a sub-tier both this module and
`skimming/` import; the structural half is [`build.ts`](./build.ts), which turns
its tokens into datums. They are no longer siblings — one is a level down — and
the seam between them is now a module boundary rather than a file boundary.
**Four files are importable here** and two of them are not part of `read`:
[`is-pair.ts`](./is-pair.ts) and [`is-atom.ts`](./is-atom.ts), the narrowings a
consumer walking a datum needs.

**This still departs from the house extraction rule, deliberately and on the
record**, and the departure now covers one file rather than two. The rule is
that a new file needs two or more call sites; `build.ts` has exactly one. It is
departed from because the two halves are separately _meaningful_, not merely
separately _long_: lexing holds no structural knowledge and building reads no
characters, and that seam is what the failure contract rests on. The tier
already has sibling files at one call site —
`screening/get-child-nodes-with-path.ts` has a single non-test importer,
`screening/collect-violations.ts`. The lexical half no longer needs this
argument at all: it has two importers in two modules, which is the ordinary rule
rather than a departure from it.

**The price, accepted rather than discovered, and it went up.** With the halves
separately tested, the **token shape is a governed contract**: it cannot be
reshaped during a Refactor step, and changing it is an inter-file trigger
requiring a check-in. Reshaping it now means rewriting **three** test suites
rather than two — `scan`'s, `build`'s and `skimming`'s — and the third belongs
to a module this one does not own.

**Where that shape lives is no longer this module's to settle.** This section
once read _it settles where that shape lives: in `types.ts`, exported_ — meaning
this directory's `types.ts` — and that ruling is **overturned** (2026-09-17).
The shape lives in [`../lib/lexing/`](../lib/lexing/README.md)'s `types.ts`,
because two modules hold it and neither may import the other. What survives of
the old argument is its premise: a shape that crosses a boundary must be
exported, and no file on this tier exports a type except a `types.ts`. Only the
directory changed. **This module's `types.ts` re-exports none of it** — a
consumer imports `../lib/lexing/types.js` by path, because a re-export would
give the region two names for one type.

### Two divergences from Scheme, named because a reader will assume otherwise

**Scheme's `read` takes one datum from a port. This `read` takes every datum
from a string.** It is not a port, holds no position between calls, and has no
end-of-file object: one call, one whole source, one answer. A caller wanting
Scheme's incremental behavior does not have it here, and nothing in this module
approximates it.

**Scheme's `read` returns a datum and nothing else. This `read` also returns
where each datum came from.** Standard `read` discards source location; this one
keeps it, in a projection beside the datums (never on them). That is the whole
reason a later entwining stage can join source text to structure without
re-reading.

## Purpose

**Turn text into located data, and stop at the exact point where meaning would
begin.** Three questions live here and nothing past them:

1. **What datums does this text contain?** — the lexical and structural reading:
   delimiters, atoms, comments, dotted pairs, and the abbreviations that expand
   into ordinary two-element lists.
2. **Where did each one come from?** — the span projection: for every datum in
   the result, the half-open range of source it occupies, addressed by a stable
   path, plus an offset index running the other way.
3. **What is wrong with this text, and where?** — the refusal: a list of typed
   failures, each with a span, reporting as many independent problems as the
   machine can find without guessing at repairs.

Everything about what a datum _means_ — binding, application, special forms,
macro expansion, evaluation order — belongs downstream. The reader is **thorough
at reading** and **silent on meaning**.

## Which Scheme

The reference grammar is **R7RS-small**. **The grammar itself is lexical and is
stated once, in
[`../lib/lexing/README.md` § Which Scheme](../lib/lexing/README.md#which-scheme)**
— case sensitivity, what ends a token, the six-character whitespace set, `#`
dispatch, the bar rule, what a token-abandoning fault does, and the seven-member
escape table with what each escape decodes to. Every one of those is a fact
about characters, and this module reads none.

Two consequences of that grammar belong here, because they are about what `read`
does with what it is handed:

- **`#(1 2)` reaches a caller as ONE failure, and that is composition rather
  than lexing.** `(` terminates the `#`, so the lexical stage produces a refused
  bare `#` **plus the list's own four ordinary tokens** [measured: `scan('#(1
  2)')` → 4 tokens, 1 failure]. The caller sees one failure because a read is
  all-or-nothing and the list is discarded — not because the two were ever lexed
  as one token. **A test written against the lexical stage alone must expect
  both**, and a test written here must expect one; a test that expects the same
  number from both is testing neither.
- **A lexical failure ends the read, whatever it was.** The stage below is total
  and hands back a complete token sequence alongside its failures; this module
  then refuses the whole source. So the lexical/structural distinction is
  invisible in a `ReadResult` — both arrive in one list, ordered by span — and
  it is visible only to something calling the lexical stage directly.

## Ubiquitous language

### The material

**Source**, **Token**, **Token kind**, **Atmosphere** and **Lexeme** are the
lexical stage's vocabulary and are defined in
[`../lib/lexing/README.md` § The material](../lib/lexing/README.md#the-material--ubiquitous-language).
They are not restated here; two notes about how this module _uses_ them are:

- **No token appears in a result**, and no published shape refers to one. The
  type crosses a module boundary now rather than a file boundary, which raises
  the price of reshaping it from two test suites to three — see § Where this
  sits.
- **The lexeme exception is this module's, in addition to what lexing
  produces.** Lexing's definition covers every token it emits. But the symbol an
  abbreviation expands to has **no token at all** — `'a` contains no word
  `quote` and the lexical stage says so explicitly — so this module mints that
  lexeme itself from a fixed expansion table: the expansion name (`quote`,
  `quasiquote`, `unquote`, `unquote-splicing`), with the **prefix's** span. A
  consumer interning symbol names must expect these four alongside the ones it
  can point at. This is not an exception to lexing's rule; it is a datum with no
  lexical origin, produced after lexing has finished.

- **Datum** — one thing read. The product of reading; the unit a consumer
  receives. Not a _value_ in the Scheme sense — this module's own commitments
  retire that word here, because what an atom denotes is settled downstream. A
  datum is plain nested data: a pair is a two-element array, the empty list is
  `null`, and an atom is a two-field record naming what the reader classified it
  as and the text it was written with. Nothing else is carried — no location, no
  per-node metadata, and no flag about how a datum will be used.
- **Datum sequence** — every datum read from one source, in source order. What a
  successful read returns.

### The datum's own shapes

- **Pair** — the two-slot cell every Scheme structure is built from, with slots
  named **car** and **cdr** by Scheme's own long convention. A pair reads as a
  **two-element array**, `[car, cdr]`, with exactly those two slots and nothing
  else. The names stay the vocabulary — a pair still _has_ a car and a cdr —
  while the runtime shape is an array, so `(1 2 . 3)` is `[1, [2, 3]]`.
- **Empty list** — the list with nothing in it, written `()`. It is not a pair
  and not an atom; it reads as `null`, and `null` means nothing else anywhere in
  the output.

  Two alternatives were considered and rejected. **`undefined`**:
  `JSON.stringify` rewrites it to `null` inside an array and drops it from an
  object entirely [measured: `JSON.stringify([1, undefined])` → `[1,null]`,
  `JSON.stringify({ a: undefined })` → `{}`], so every proper list would be
  lossy across the serialization boundary this module exists to survive — the
  same ground on which a JS `Symbol` was rejected for the symbol datum. It is
  also already spoken for here, as by-offset's "no datum covers this character".
  **A one-element array** `[x]`, meaning a pair with an implied empty cdr: it
  would give `(1)` two encodings, `[1]` and `[1, null]`, both structurally valid
  and not equal to one another — precisely the normalization problem cons cells
  exist to avoid.

- **Proper list** — a chain of pairs whose final `cdr` is the empty list.
  `(1 2 3)` is three pairs, and is exactly the same datum as
  `(1 . (2 . (3 . ())))`.
- **Improper list** — a chain of pairs whose final `cdr` is anything else.
  `(1 2 . 3)` and `("key" . 4)` are improper. They are ordinary in real Scheme —
  variadic parameter lists and association-list entries are both improper — and
  they are why a pair — rather than one flat array holding a list's elements —
  is the shape here.
- **Atom** — a datum that is neither a pair nor the empty list: a record of a
  **kind** and a **lexeme**, written `{ k, l }`. The kind is what carries the
  distinction a consumer cannot live without — `foo` and `"foo"` are a symbol
  and a string literal, and telling a variable reference from a literal is the
  difference between code and data.

  **Why one letter each** (human ruling 2026-09-17). The atom is the
  highest-multiplicity object in the graph and the only one written by hand in
  every test literal, so its two field names are paid for once per element in
  the wire size, in `postMessage` traffic, and in the assertion width § Testing
  posture measures. The glossary keeps the full words — this entry, and **Atom
  kind** below — and the fields carry their initials. The tier spells its
  discriminant `kind` elsewhere, including this module's own `Token`, so this is
  a departure and is recorded as one.

- **Atom kind** — which of **five** the reader classified a lexeme as: symbol,
  integer, decimal, string, boolean. Scheme has four kinds of atom, not five;
  the reader splits number into integer and decimal _lexically_, on whether the
  lexeme carries a decimal point or an exponent. That split is a lexical
  classification the reader makes and publishes, never a claim about numeric
  semantics — which the reader does not have and does not pretend to.

### Locating a datum

**Offset** and **Span** are the lexical stage's and are defined in
[`../lib/lexing/README.md` § The material](../lib/lexing/README.md#the-material--ubiquitous-language):
offsets are UTF-16 code units, a span is half-open `[start, end)` carrying the
line and column of **both** ends, line 1-based and column 0-based. **Every span
in a `ReadResult` was measured there**, and this module converts no offset into
a line and column — needing to would mean the seam had been crossed.

One consequence is this module's alone and does not follow from lexing's
definition: **the offset index's length is asserted to equal the source's
`length`**, which is the one cheap guard a consumer has against joining a span
to the wrong string. That guard is why the UTF-16 pin is load-bearing here and
not merely stated — a code-point count would quietly falsify it. The tier's
convention the positions match:
[`../../../js/lib/loop-guard/types.ts`](../../../js/lib/loop-guard/types.ts),
[`../../../js/lib/engine/types.ts`](../../../js/lib/engine/types.ts), and acorn
beneath both.

- **Datum path** — a stable, dot-delimited address for one datum inside the
  result, rooted at `$`: the sequence index, then one slot per step — `0` for a
  car, `1` for a cdr. `$.0.1.0` is the second element of the first form. A plain
  string, so it survives `postMessage` and can be persisted by a consumer. The
  grammar is **positional**, which is what makes the numbers unambiguous: the
  segment straight after `$` is always a sequence index, and every one after it
  is always a pair slot. Nothing needs decoding — because a pair is an array, a
  path IS the access path, so a consumer splits on `.`, indexes the sequence
  with the first segment and the datum with the rest.

  **A stale or mistyped path misses loudly** (human ruling 2026-09-17). An atom
  is a record, not a bare string, so a path that descends into one reads
  `undefined` rather than answering numeric indexing with a character.
  `'foo'[0]` is `'f'` — itself a well-formed one-character symbol, and the wrong
  answer dressed as a right one; `{ k: 'symbol', l: 'foo' }[0]` is nothing at
  all. This was a named cost of spelling a pair `[car, cdr]`, and the atom
  record repays it.

  **Use the exported guards, not a bare `Array.isArray`.** A `Datum` is a union
  of a record, `null`, and a readonly tuple, and `Array.isArray` does not narrow
  that tuple: its true branch is `Datum & any[]`, so `car` and `cdr` arrive as
  `any` and every step of a walk loses its types, and its false branch is
  narrowed not at all [measured 2026-09-17]. The three-step dispatch is
  `d === null` → the empty list, `isPair(d)` → a pair, `isAtom(d)` → an atom,
  and the last is a **positive** test rather than an `else`: a third datum shape
  is contemplated below, and an `else` would swallow it silently where a
  positive test fails at every call site.

  The guards are one file each — [`is-pair.ts`](./is-pair.ts) and
  [`is-atom.ts`](./is-atom.ts) — not runtime exports from `types.ts`. No
  `types.ts` anywhere on this tier carries one [measured 2026-09-17], and the
  house rule is one concept per file with the filename matching the export.

- **Written datum** — one the source contains text for: every atom, a literally
  written `()`, the **head pair** of each list (the pair the open delimiter
  created), and both halves of an abbreviation — the symbol it expands to, whose
  text is the prefix, and the **pair it creates**, whose text is the prefix
  through its operand. `'(1 2 3)` is therefore selectable as a unit, which it
  would not be if its pair were structural.
- **Structural datum** — a real datum, with a real path and a real span, that no
  run of source text _is_. Under cons cells these are the majority: `(1 2 3)` is
  three pairs, and only the first is written — `$.0.1` stands for `(2 3)` and
  `$.0.1.1` for `(3)`, neither of which appears in the source. The empty list
  terminating a proper list is structural too — **unless the source wrote it**,
  as in `(1 . ())`, where it is an ordinary written datum keeping its own two
  characters (human ruling 2026-09-16). Written and structural is a question
  about whether a run of source text **is** this datum — never about the
  position it occupies, and never about whether text happens to cover its span:
  real text covers every offset of `$.0.1`'s span in `(1 2 3)`, and it is
  structural all the same.
- **Located** — said of a datum _sequence_, never of a datum: accompanied by the
  two projections, so everything in it can be traced back to its source. A datum
  is never "located" in itself — it carries nothing. The sequence is located
  because the projections travel beside it.
- **By-path** — a frozen record mapping **every** datum path, written and
  structural alike, to that datum's span. This is the projection: the datums
  stay pure, and the locations live beside them.
- **By-offset** — an array indexed by source character offset, each slot holding
  the datum path of the deepest **written** datum whose span covers that offset,
  or nothing where none does. It runs the other direction from by-path, and it
  is what a click-in-source consumer needs. It is the module's **only** shape
  whose size tracks the length of the input rather than its content — one slot
  per source character, with holes — which is the cost of answering "what is
  under the cursor" in one array read.

### How a span is assigned, and why by-offset indexes only written datums

Three rules, and the third is the one that keeps the index usable:

1. **A written datum spans its own text.** An atom spans its token; a head pair
   spans from its open delimiter through its close; a literal `()` spans both
   characters; an abbreviation's synthesized symbol spans the prefix.
2. **A structural datum spans what it contains.** A suffix pair spans from its
   `car`'s start to the end of the last element it holds — so `$.0.1` in
   `(1 2 3)` spans `2 3`, not `2 3)`. The terminating empty list **a close
   delimiter synthesizes — never a literally written `()`, which rule 1 governs
   and which therefore keeps its own two characters and enters by-offset (human
   ruling 2026-09-16)** — is zero-width **at the end of its sibling `car`**,
   immediately after the last element (human ruling 2026-09-16). _Not_ at the
   closing delimiter, which would put it outside its parent whenever anything
   separates the last element from the close (`(1 2 )`, a close on its own line,
   a trailing comment) and would have no answer at all for an abbreviation,
   which has no closing delimiter. And _not_ at the end of its parent's span,
   which names the same offset for every list of two or more elements and the
   wrong one for a list of exactly one: in `(1)` the terminator's parent is the
   written head pair, whose span ends at 3, just past the close — so the
   sibling-`car` rule puts it at 2 and the parent-span rule puts it exactly
   where the previous sentence forbids. **The projection is total over the paths
   this result produced**: every path reachable by walking these datums resolves
   to a span. The lookup's type still admits a miss, because its key is a string
   a caller may have persisted from an earlier read — see § Both lookups can
   miss.
3. **Only written datums enter by-offset.** Structural datums are reachable
   through by-path and are absent from the offset index — the same treatment the
   zero-width terminator gets, for the same reason: indexing something with no
   text of its own makes the index answer questions nobody asked.

Rule 3 is not a refinement, it is what makes by-offset mean anything. Index the
structural pairs too and deepest-wins starts returning them: in `(1 2 3)` the
space between `2` and `3` would resolve to the suffix `(2 3)` rather than to the
list, and the closing paren would resolve to `(3)`. With rule 3 both resolve to
the list a human would point at — which is the answer the tier's existing offset
index already gives for its own analogous case:
[`../../../js/embodiments/js/README.md`](../../../js/embodiments/js/README.md)
rules that _"At a paren's own offset, `byOffset` resolves to the enclosing node
— a consumer needing paren→node builds the one-pass reverse index from this
record."_

### Both lookups can miss, and the types say so

`tsconfig.json` sets `strict` and `exactOptionalPropertyTypes` but **not**
`noUncheckedIndexedAccess`, so an index expression is typed as if it always
hits. Neither of these always hits, and the absence is not an edge case in
either:

- **By-offset has holes** — whitespace between forms, comment text — so its
  element type is written `DatumPath | undefined` by hand.
- **By-path is keyed by a caller-suppliable string.** A path persisted from an
  earlier read is exactly the case the data twin's lifetime rule contemplates,
  so a lookup yields `SourceSpan | undefined`.

This is the point the model this vocabulary comes from parts company for a
structural reason rather than a stylistic one: `embody` can declare a bare
element type honestly **because** its index is total over a root node that
covers the whole source. A datum sequence has no root, so this one cannot, and
writing the union by hand is what keeps the type from asserting something the
`## Invariants` section explicitly denies.

### What the projection does and does not promise

- **A path names exactly one datum, and one datum has exactly one path.** Every
  atom is allocated fresh, so two occurrences of `foo` are two records that
  compare equal and are not the same object. **Nothing here makes `eq?` hold**
  (human ruling 2026-09-17): a consumer whose Scheme needs interned symbols or
  shared numerals interns the lexeme itself, on ingest. Structural equality is
  what the reader offers — two datums read from different sources, at different
  offsets, in different calls, compare equal when they stand for the same Scheme
  datum — and identity is what it deliberately does not.
- **By-offset has holes, and cannot not have them.** Whitespace between forms
  and comment text belong to no datum. This is a real divergence from the index
  this module's vocabulary is modelled on, which promises every offset resolves
  — that promise rests on a Program node covering the whole source, and a datum
  sequence has no root datum to play that part.

### Three divergences from the projection this vocabulary comes from

The names, the path grammar and the two directions are taken deliberately from
`embody`'s node indexes
([`../../../js/embodiments/js/types.ts`](../../../js/embodiments/js/types.ts))
so that a later entwining stage meets a familiar shape. It is not the same
shape, and a joiner has to know where it stops:

|                    | `embody`                                        | here                                                              |
| ------------------ | ----------------------------------------------- | ----------------------------------------------------------------- |
| by-path's value    | the node itself — an entry point into the graph | the datum's **span**                                              |
| by-offset's value  | a node reference                                | a **datum path** string, so the index crosses `postMessage` whole |
| by-offset totality | total, "never a hole"; a hole is a defect       | **holey by construction** — no root datum exists                  |

### What crosses the boundary

- **Read result** — what one call answers with: exactly one of two arms,
  discriminated by a boolean, never both and never neither. Its **success arm**
  carries the located datum sequence — the datums with by-path and by-offset
  beside them. Its **failure arm** carries a non-empty list of read failures in
  source order and nothing else; no datums accompany it. The two arms are named
  as arms rather than given nouns of their own, because "reading" and "refusal"
  are already doing other work in this glossary.
- **Settling** — the last step, where the two failure lists meet, the arm is
  chosen, and the containers are frozen. Named because the machine twin models
  it as a state and this glossary otherwise never says the word.
- **Entwining** — joining source text back to structure, which is what a later
  lens does with the two projections and the reason they are published at all.
  Not a stage of this module; named because it is the design's audience.
- **Ingest** — the moment a consumer walks a result and builds its own values
  from it. The one place transformation happens, and it is outside this module.
- **Scan outcome** and **build outcome** — what each stage hands the next.
  `ScanOutcome` is the lexical tier's and is defined in
  [`../lib/lexing/README.md` § The material](../lib/lexing/README.md#the-material--ubiquitous-language);
  **build outcome** is this module's: the datum graph with both projections and
  the structural failures. Internal to the seam; neither is a read result, and
  the datums inside a build outcome are provisional until settling.

### The boundary machinery

- **Failure** and **cause** are the lexical tier's, not this module's, and the
  identifiers say so: `SourceFailure` is one typed refusal — a **cause** naming
  what is wrong and a **span** saying where, a value and never a thrown
  exception — and `SourceFailureCause` is the closed nine-member vocabulary of
  what can be wrong. Both are defined in
  [`../lib/lexing/README.md` § The material](../lib/lexing/README.md#the-material--ubiquitous-language),
  imported from `../lib/lexing/types.js`, and carried in **no** `types.ts` of
  this module's. **This entry once read "a member of _the reader's_ closed
  failure vocabulary… enumerated in the refusal map below and carried in
  `types.ts`"**, and all three clauses are now false: the vocabulary is shared
  with `skimming/`, the map below no longer enumerates the lexical rows, and
  this directory's `types.ts` re-exports none of it. What is this module's is
  **which five of the nine it constructs** — see § Owns.
- **Lexical fault** — defined in
  [`../lib/lexing/README.md` § The material](../lib/lexing/README.md#the-material--ubiquitous-language):
  two kinds, **token-abandoning** and **in-token**, distinguished mechanically
  by whether the token survives. Not restated here — it was, at length, and the
  two copies had already drifted before either was committed. The consequence
  this module depends on: an unterminated string has consumed the source to its
  end, so `"foo (bar` yields **no tokens at all** rather than `(` and `bar`, and
  **the open delimiter never reaches building to open a phantom frame**. That
  last clause is the composition's and is why the entry is pointed at rather
  than deleted.
- **Structural fault** — a fault building finds: a token it cannot place, or a
  frame still open when the tokens run out. Never found by lexing, which holds
  no structural knowledge.
- **Frame** — one open delimiter the builder is still collecting into. Frames
  nest; an open delimiter pushes one, a matching close pops it, and any frame
  still open when the tokens run out is an unclosed list. "Frame" is the
  builder's word for what the source calls an unclosed paren.

### Reading and transforming are two different jobs

These are the two verbs, and letting one word do both is the confusion this
entry exists to prevent:

- **Reading** is **text → datum**: deciding what the text contains, classifying
  each atom, and recording where every datum came from. That is what this module
  does, end to end.
- **Transforming** is **atom → a consumer's own value**: turning
  `{ k: 'integer', l: '42' }` into whatever kind of number that consumer's
  Scheme has. **This module does not do it, at all** (human ruling 2026-09-17).

So a reader reads; a consumer transforms, once, on ingest. The reader stops at
the classification because the choice a host makes — fixnum against bignum,
exact rational against IEEE double — is not a reading decision, and because a
reader that made it would have to make it for everyone.

### Homonyms, resolved here rather than in review

**Symbol**, **Quote**, **Delimiter**, **Prefix** and the **failure / refusal**
pair are resolved once, in
[`../lib/lexing/README.md` § Homonyms](../lib/lexing/README.md#homonyms-resolved-here-rather-than-in-review),
because each is a collision over a word the lexical vocabulary owns. Two of them
carry a consequence here that the shared entry does not state:

- **Symbol**, sense (1), reaches this module as a token kind and leaves it as an
  atom kind — plus the four abbreviation symbols, which arrive as no token at
  all. So "every symbol in the result" is a larger set here than "every `symbol`
  token" below.
- **Prefix**'s five-versus-four split is the reason `dangling-prefix` is this
  module's to construct: the condition is structural (_nothing after it_), and
  the lexical stage cannot see what follows a token.
- **Reading** collides with a word this tier already owns. On the `lib/` tier "a
  reading of" means an interpretation or projection of facts —
  [`../../../js/lib/distilling/README.md`](../../../js/lib/distilling/README.md)
  and [`../../../js/lib/scanning/README.md`](../../../js/lib/scanning/README.md)
  both use it that way. Here, **reading** means Scheme's `read` stage: text to
  datum. The module is named for the stage, not for the tier's sense.
- **Kind** has two senses and both are this module's: a **token kind**, which is
  lexical and has ten members including the delimiters and the datum-comment
  marker; and an **atom kind**, which is the five of those a datum can be built
  from. The second is a subset of the first, and building copies a token's kind
  onto the atom — with one exception, which the data twin's invariants state at
  length: the four abbreviation symbols are built from no atom token at all, and
  have both fields minted from a fixed expansion table. The subset relation
  survives that; the copying mechanism does not. They stay separate vocabularies
  because one crosses the published boundary and the other does not.

## What it produces (the boundary)

- **In:** a **source** string. One argument and no options — no filename, no
  port, no position, no language level, no evaluation environment, and nothing
  to configure. None of those are this module's vocabulary.
- **Out:** one result, discriminated on `ok`. On success, the **datum sequence**
  plus its **by-path** and **by-offset** projections. On failure, a non-empty
  list of **read failures**, each with a cause and a span, in source order.
  Never both.

## Owns vs. excludes

### Owns

- **Building** — assembling tokens into pairs, resolving the dot into an
  improper tail, expanding each abbreviation into its two-element list,
  discarding the datum a datum comment marks, and building each atom from the
  token's kind and its lexeme.
- **The span projections** — computing every datum's path and span, and both
  directions of the index between them. Both are **built during building**,
  which is the only stage holding paths and spans at the same time; inverting
  by-path into the per-character index is a pass over the source's length, and
  it belongs there rather than to the entry point.
- **Constructing five of the nine failures, and where each one points** — the
  structural causes: `unclosed-list`, `unexpected-close`, `delimiter-mismatch`,
  `dangling-prefix` and `misplaced-dot`. **The vocabulary itself is not this
  module's** — all nine are named and defined in
  [`../lib/lexing/README.md`](../lib/lexing/README.md), because `skimming/`
  **reports** eight of them — the four `scan` hands it plus four it constructs —
  and a vocabulary split two ways would be two vocabularies. What is owned here
  is which of the nine this module can produce, and the span each carries.
- **Error recovery** — continuing past a failure far enough to find the next
  independent one, so a caller sees several problems rather than one at a time.
- **Classifying every atom** — deciding which of the five kinds a lexeme is, and
  publishing that decision on the atom so no consumer re-derives it.

### Excludes

- **Lexing, now that it is a module of its own.** Delimiters, atoms, comments,
  string escapes, abbreviation prefixes and the datum-comment marker — deciding
  where each token starts and ends, what kind it is, and what span it occupies —
  were owned here and are now [`../lib/lexing/`](../lib/lexing/README.md)'s.
  This bullet moved from **Owns** to **Excludes** on 2026-09-17 and is recorded
  rather than deleted, because a reader who knew the old list needs to see that
  the line moved rather than that the subject vanished. `read` still performs
  it; this directory no longer implements it.

- **Evaluation, in every form.** Nothing here applies a procedure, looks up a
  binding, or runs anything. An evaluator is a future sibling in this region,
  not a thing this module grows into.
- **Special-form recognition.** The reader does not know that `define`, `if` or
  `lambda` are special. They are symbols, and a list starting with one is a
  list.
- **Deciding code from data.** `'(1 2 3)` reads as the list `(quote (1 2 3))`
  and the reader stops. Whether the inner list is a program or a literal is the
  evaluator's question.
- **Macro expansion.** The abbreviations are lexical sugar with a fixed
  expansion, and expanding them is not macro expansion; no user-defined
  transformer runs here.
- **Numeric semantics.** The reader classifies a lexeme as integer-shaped or
  decimal-shaped and publishes both the classification and the text. Exactness,
  magnitude, and the rest of the numeric tower are a consumer's, built from
  those two facts.
- **Turning an atom into a value.** `{ k: 'integer', l: '42' }` is where the
  reader stops. Whether that numeral becomes a double, an exact rational or a
  bignum is a numeric model, and this module has none — see the design
  commitments.
- **Printing.** Nothing here turns a datum back into text.

## Scope of the syntax

**Which forms lex and which refuse is the lexical stage's list**, and it is
stated once, in
[`../lib/lexing/README.md` § Scope of the syntax](../lib/lexing/README.md#scope-of-the-syntax):
what is lexed, what refuses as `unreadable-token`, why a vector is a partial
refusal rather than a whole one, and why the infinities and NaNs lex as ordinary
symbols rather than refusing. **That last row corrects what this section used to
claim** — `+inf.0`, `-inf.0`, `+nan.0` and `-nan.0` were listed here among the
`unreadable-token` refusals, and they are not [measured: `scan('+inf.0')` → one
`symbol` token, zero failures]. A consumer that wants them refused is adding a
rule, not restoring one.

What this module adds to that list is structural and is the whole of its
addition:

- **Dotted pairs.** The lexical stage emits a `dot` token wherever a `.` stands
  alone; whether that position is a legal dotted tail is decided here, and
  `misplaced-dot` is the refusal.
- **Abbreviation expansion.** `'`, `` ` ``, `,` and `,@` arrive as
  `abbreviation` tokens and leave as two-element lists headed by a minted
  symbol. The prefix with nothing after it is a `dangling-prefix`, decided here.
- **Datum comments.** `#;` arrives as a bare marker, because where the datum it
  discards _ends_ is a structural question. This module answers it.
- **Brackets match their own kind** — `(` closes with `)` and `[` with `]` —
  which is what makes a mismatch detectable. **Bracket kind carries no
  information into the datum: `[1 2]` and `(1 2)` read as the same datum.** The
  lexical half of that — that brackets tokenize exactly as parentheses do —
  belongs to the stage below; the datum half is this module's, and the two are
  separate claims that happen to point the same way.

## Edge cases (the refusal map)

Every "cannot proceed" here is a **returned value**. The only exception is a
malformed call to `read` itself — a source that is not a string — which throws,
because that is a fault in the calling program and not a fact about anyone's
Scheme. There is exactly one such throw, because there is exactly one argument.

A read is **all-or-nothing**: a source with one failure returns failures and no
datums, even though the reader kept reading past that failure to find more.
Partial datums are used to keep the scan going and are then discarded. An
evaluator must never be handed a partially-read program.

| source                                           | result                                                                                                                                                                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| empty, or only whitespace and comments           | success, an empty datum sequence                                                                                                                                                                                           |
| `(((`                                            | three `unclosed-list` failures, one per unclosed open                                                                                                                                                                      |
| `(a (b (c`                                       | three `unclosed-list` failures                                                                                                                                                                                             |
| `)))`                                            | three `unexpected-close` failures; each stray close is discarded                                                                                                                                                           |
| `(a]`                                            | **one** `delimiter-mismatch` — the mismatched close consumes the frame, so no second failure is reported for the same typo                                                                                                 |
| `'` alone, `,@` or `#;` with nothing after it    | one `dangling-prefix`                                                                                                                                                                                                      |
| `''` with nothing after it, or `(a ')`           | **two** and **one** `dangling-prefix` — one per prefix left waiting, the way an unclosed open is reported per frame. `'(a` is **not** one: that prefix has a datum coming and the list's own `unclosed-list` is the report |
| `(a . )`, `(. a)`, `( . )`, `a . b` at top level | one `misplaced-dot`                                                                                                                                                                                                        |
| `(a . b . c)`                                    | one `misplaced-dot`, at the second dot                                                                                                                                                                                     |
| `(a . b c)`                                      | one `misplaced-dot`, at the dot — a tail is **exactly one** datum, so more than one after the dot is a dot where a tail cannot go (human ruling 2026-09-18)                                                                |
| `(a ' . b)`, `' . a`                             | one `dangling-prefix` at the prefix and one `misplaced-dot` — the prefix does not reach past the dot                                                                                                                       |
| `#; #; . a b`                                    | `dangling-prefix` at the second `#;` and `misplaced-dot` — the first `#;` still discards `a`                                                                                                                               |
| `' #; . a`                                       | `dangling-prefix` at the `#;` and `misplaced-dot` — the quote is outside the discard and takes `a`                                                                                                                         |
| `"foo (bar`                                      | one `unterminated-string`. The `(` is string content, so **no** spurious `unclosed-list` — this is what lexing the whole source first buys                                                                                 |
| `(foo "bar)`                                     | `unterminated-string` **and** `unclosed-list` — the string swallows the `)`, so the list really is unclosed. Two failures for one typo, and both are true                                                                  |
| `#;(a`                                           | one `unclosed-list`. A datum comment discards a datum the builder **built**, so a malformed one still fails — commenting out broken code does not hide it                                                                  |
| `#;#;a b`                                        | success, an empty datum sequence — chained datum comments discard two datums                                                                                                                                               |
| `#;'(1 2) x`                                     | success, one datum `x` — the prefix takes the whole quoted form, not just the apostrophe                                                                                                                                   |
| `[1 2]`                                          | success, and **the same datum** as `(1 2)` — bracket kind reaches no datum. That they tokenize alike is the stage below's claim, not this row's                                                                            |

**The lexical rows are not repeated here.** Every purely lexical refusal — the
escape table, unterminated strings and block comments, unreadable tokens, and
the numbers and symbols that succeed — is mapped once in
[`../lib/lexing/README.md` § The refusal map](../lib/lexing/README.md#the-refusal-map--this-seams-rows),
and each reaches a caller through this module unchanged except for being merged
into one ordered list and turned all-or-nothing. **The rows that stay above are
the ones where reading says something lexing does not**, `"foo (bar` and
`(foo "bar)` above all: one failure at the lexical stage for both, **one and
two** here.

**Failures arrive in source order** — by span start, then by span end, then
lexing's before building's. The reader attempts no repair: it never inserts a
missing delimiter, never guesses an intended one, and never re-reads under a
different assumption. One consequence is worth stating rather than discovering:
a single missing close delimiter at the end of a six-deep definition reports
**six** `unclosed-list` failures, every one pointing at a syntactically correct
open. The count is honest about what the machine knows; it is not a guess about
which one you meant.

## Design commitments

- **A datum is plain nested data.** No `{ operator, operands }` node, no
  per-node metadata wrapper, no location, no flag about how a datum will be
  used. A pair is a two-element array and nothing else; the empty list is
  `null`; an atom is a record of exactly two fields, `{ k, l }`. There is
  nothing else. **The atom's `k` is a lexical classification, not a metadata
  wrapper** — it is the answer to "what did lexing decide this text was", which
  the reader had to compute in order to refuse `1.2.3`, and publishing it is
  cheaper for everyone than making each consumer re-derive it.
- **Every pair is a pair — cons cells, spelled `[car, cdr]`** (human ruling
  2026-09-16). A proper list is a chain of pairs ending in the empty list,
  exactly as Scheme defines it, so `(1 2 3)` is `[1, [2, [3, null]]]` and
  `(1 2 . 3)` is `[1, [2, 3]]`. Here `(1 . (2 3))` _is_ `(1 2 3)` because the
  shape leaves no other way to write it, rather than because a rule normalizes
  it.

  **What is rejected, and what is not.** The rejected alternative is a flat
  array per proper list with a second shape for improper ones — that buys
  element indexing and pays for it with a normalization rule the reader has to
  apply and a consumer has to trust. An array as the CELL is a different thing
  entirely: it flattens nothing, so every property above survives untouched,
  including the no-second-encoding one. **Both costs the earlier ruling accepted
  are unchanged too** — a consumer still walks the cdr slot rather than indexing
  elements, and hand-written test data still nests — which is the clearest
  evidence that what moved is the spelling and not the model.

  What it buys is that a datum path is a **literal access path** into the
  structure rather than a domain address needing translation, and that a pair
  crossing `postMessage` carries no repeated keys. Its third original purchase —
  that the whole-graph literal for `(define (square x) (* x x))` cost 72
  characters against 168 for `{ car, cdr }` — is **diminished rather than
  spent**. Held at one variable, the array spine costs 192 against the key
  spine's 288 under the same tagged atoms [measured 2026-09-17], a 33% saving
  where it was 57%. What died is the absolute cheapness, not the purchase; §
  Testing posture carries what the absolute cost changed.

  **One cost, where there were three.** `[0]` and `[1]` do not say **car** and
  **cdr** the way two keys did, so the vocabulary lives in this glossary and in
  the tuple's type labels rather than in the data. The other two were repaid by
  the atom record: a stale path fails loudly again (§ Ubiquitous language,
  **Datum path**), and a Scheme **vector** `#(…)` — still refused and out of
  scope — has an obvious home whenever it is wanted, as a third datum shape
  beside the pair and the atom rather than as a box invented to dodge a
  collision.

- **Every atom is a record of a kind and a lexeme** (human ruling 2026-09-17,
  reversing "a symbol is a bare string; a string is a one-key box" of
  2026-09-16). `foo` reads as `{ k: 'symbol', l: 'foo' }`; `"foo"` reads as
  `{ k: 'string', l: 'foo' }`. The earlier spelling distinguished those two with
  a box on the string and left every other atom bare, which worked and cost one
  asymmetry, one wrapper, and two hazards a caller could walk into. **What the
  uniform record buys is not the distinction — the box already bought that — but
  that the reader publishes its classification instead of consuming it.** Five
  kinds, one shape, no wrapper that exists for one member, and `1` still
  distinguishable from `1.0` at the far end of a `postMessage`.
- **Reading produces structure and classification, not values** (human ruling
  2026-09-17). This replaces the commitment that atoms are values here by
  construction, and it is a narrowing of what the module claims rather than a
  change of what it does with text. `read` yields the shape of the data and the
  reader's reading of every atom in it; **what an atom's text means is the
  consumer's**, decided once, on ingest. Two consequences a reader should hold
  rather than discover: `(equal? '(1 2) (list 1 2))` is a question about a
  consumer's runtime values and no longer about this module's output, since the
  two sides of it are built by different machinery; and this module's output is
  not itself a Scheme value — it is a faithful account of one.

  **This is not lexing moved downstream**, which is the failure the previous
  commitment named and rejected. The lexing is done, here, once: the escape
  table is applied, `1.2.3` and `1e` are refused, and the integer/decimal split
  is decided and **published as `k`**. A consumer reads a classification; it
  does not re-derive one. What moves is the transformation from a classified
  lexeme to a number — the choice a _host_ makes, fixnum against bignum, exact
  rational against IEEE double, which was never a reading decision and which a
  reader cannot make for everyone at once.

- **Exactness survives reading, and nothing here decides it.** `1` reads as
  `{ k: 'integer', l: '1' }` and `1.0` as `{ k: 'decimal', l: '1.0' }`, so the
  exact/inexact distinction reaches a consumer intact and **without the consumer
  having to hold the source it came from**. The previous spelling collapsed both
  to the JS number `1` and offered span-plus-source as the recovery path; that
  worked, and it made a result's usefulness conditional on a string the result
  does not carry. Under the record the recovery is unconditional, because the
  text is on the atom. What a consumer does with the distinction — whether it
  builds an exact rational, a double, or ignores the difference entirely — is a
  numeric model, and this module does not have one.
- **Quote is not a property of a datum.** There is no `isData`, no `isQuoted`,
  no `isSpecialForm`, anywhere in the output. `'(1 2 3)` reads as the
  two-element list `(quote (1 2 3))` and the reader stops. Whether the inner
  list is code or data is answered at evaluation time by the evaluator's own
  special-form dispatch, and a reader-time tag would be a stale cache of that
  answer the moment `quote` is shadowed, a macro rewrites the form, or the form
  is built at runtime.

  **An atom's `k` is not that kind of tag, and the difference is the whole
  point.** `k` records what lexing read — a decision about characters, made
  once, already made by the time anything could disagree with it. A usage flag
  would record what an evaluator will do, which nothing at read time knows.
  Lexical facts are safe to publish; semantic ones are not.

- **Locations live beside the datums, never on them** (human ruling 2026-09-16,
  re-affirmed 2026-09-17 against a proposal to carry offsets on the atom). Every
  datum in a successful result has a span, reachable through the by-path
  projection and the by-offset index. None of it is stored _on_ a datum, and two
  of the three original reasons are stronger than when they were written: a span
  on a datum breaks structural equality between two identical datums read from
  different sources — `(1 . (2 3))` would stop equalling `(1 2 3)` — and it
  would have to be skipped by every walk a consumer writes. **A pair could not
  carry one even if this were wanted**: a pair is an array, and `JSON.stringify`
  and `structuredClone` **disagree** about a property set on an array:
  `JSON.stringify` drops it silently, and `structuredClone` keeps it [measured
  2026-09-17]. So a span on a pair would survive `postMessage` and vanish under
  JSON — inconsistent across two boundaries this module treats as equivalent,
  which is a worse failure than losing it in both. The third reason no longer
  holds and is recorded as spent — an atom is a record now, and could carry a
  span; it does not, so that the projection stays the one shape that works for
  every datum kind uniformly. The projection remains the shape that works for
  every datum kind uniformly, and a consumer walking the tree accumulates the
  path it needs for free.
- **The projection is shaped for entwining, deliberately.** `embody` already
  addresses AST nodes by a dot-delimited, `postMessage`-safe path and exposes
  `byPath` and `byOffset` over it
  ([`../../../js/embodiments/js/types.ts`](../../../js/embodiments/js/types.ts)).
  This module takes that vocabulary and those conventions — without importing
  them, since an embody type is not this module's subject — so a later entwining
  stage meets a familiar shape instead of an invented one. **It is not the same
  shape**, and the three places it parts company are tabulated above; the claim
  is a shorter distance to travel, not a free join. The reverse-direction caveat
  is the same one `embody` states of its own paths — _"a consumer keyed by node
  identity rather than by path may meet the same node twice, and should tolerate
  it"_.
- **Domain failure is a value; a throw is an infrastructure fault.** Every
  malformed-source condition returns. The only throws are malformed calls.
- **No caller code runs inside reading** (human ruling 2026-09-17). There is no
  injection point, no factory, and no configuration — so every failure this
  module reports is a fact about the source, and the failure vocabulary has no
  member describing something a caller did. The earlier design took a set of
  factories and classified an escaping throw as `'enlivening-failed'`; deleting
  the seam deletes the cause with it. What the module gains is that its purity
  is structural rather than promised: there is nothing to run, so there is
  nothing to run badly.
- **The result is frozen, with no exception anywhere.** Every object in it was
  built by this module **or handed to it by the lexical stage, which freezes
  nothing on purpose**, so there is no exception set for anything to consult.
  **What removed the exception was removing the foreignness** — the previous
  design held one foreign reference per atom and had to state the freeze as
  "everywhere except at the leaves".

  **The counterpart obligation, stated here because a rule written on one side
  of a seam is a rule that gets dropped at the seam:** `scan` freezes nothing
  [measured: `Object.isFrozen` is `false` for the outcome, both arrays, and
  every token, span, position and failure it returns], and every span and every
  failure **this module's own call** receives is **owned and frozen by this
  module**. Those objects travel by reference — a span becomes a by-path entry,
  a failure is merged into the refusal list — so nothing below may pool a span
  **or a position**, or adjust either after measuring it, and this module must
  not assume one arrived frozen.
  [`../lib/lexing/DOCS.md` § Decisions](../lib/lexing/DOCS.md#decisions) states
  the same seam from the other side.

  **`skimming/` carries the same obligation, and NOT because it holds these
  objects.** `read` and `skim` each take a `string` and each call `scan`
  themselves, so two calls produce two disjoint object graphs and no span is
  ever held by both modules at once. What the move changed is **blast radius**:
  a pooled or post-adjusted span corrupts whichever consumer made the call, and
  there are now two modules that can be the victim where before there was one.

  **Nothing recurses over the datum graph to do it.** A graph's depth is the
  source's nesting depth, so a freeze there would put a call-stack ceiling on
  how deeply a source may nest; instead every cell and atom is frozen at the
  moment it is placed. Everything else published has a depth its own type fixes
  — a span holds two positions, a failure holds a span — and the entry freezes
  those **completely**, along with the four containers and the result object.
  The rule is about **depth**, not about the shape of the loop: a freeze whose
  depth is a constant of the shape is free, and one whose depth follows the
  input is the thing forbidden. A one-level freeze would leave a consumer a
  mutable line number, which is the mistake this wording exists to foreclose.

- **Serialization safety is a guarantee of the module, not a property of a
  configuration** (human ruling 2026-09-17). The whole result is plain objects,
  arrays, strings, numbers, booleans and `null` — always, because nothing else
  can get in. The previous design could promise this of its defaults only: an
  injected factory could return a `BigInt` and make `JSON.stringify` throw, and
  return values were never validated. Two hazards go with it, both of which were
  documented rather than prevented — a factory returning a bare array produced a
  **pair**, since a pair IS a two-element array, so a rational spelled
  `[numerator, denominator]` silently became `(numerator . denominator)`; and a
  factory returning `null` produced the **empty list**, which
  `Number(lexeme) || null` reaches on the input `0`. Neither is representable
  now, because nothing outside this module writes a datum.

  One bound remains, and it is a **shape rather than a number**: under cons
  cells a list's **length is its object depth**, so serializing one long list
  meets whatever recursion ceiling the consumer's own engine imposes, and that
  ceiling moves with the engine, its version, and how deep the caller's own
  stack already is at the moment of the call. An atom record adds an object per
  element, so the ceiling sits lower than it did under bare values, by a factor
  nobody here has measured. The honest statement is the shape: **a long list
  hits a recursion ceiling in its consumer's serializer, and a consumer that
  cares must measure its own.** Freezing is unaffected at any depth, because
  nothing recurses over the graph: every cell and atom is frozen where it was
  placed, and the only iteration is over flat containers whose element depth is
  fixed.

- **Block comments and datum comments are read, not refused** (human ruling
  2026-09-16). **That `#| ... |#` nests, counted by depth, is lexical and is
  stated below the seam** — see
  [`../lib/lexing/README.md` § What this seam excludes](../lib/lexing/README.md#what-this-seam-excludes),
  which is also where the reason lives: nesting is depth-counting, not bracket
  matching. What is this module's is `#;`, which arrives as a bare marker token
  and discards the next datum the **builder** completes. Placing `#;` here
  rather than below is what keeps the lexical stage free of structural
  knowledge: `#;'(1 2)` and `#;` inside a dotted tail, `(a . #;b c)`, both fall
  out of rules the builder already has, and neither is answerable from
  characters alone.
- **Comments produce no datum at all.** No comment survives into the output in
  any form, and no comment text appears in any span. A consumer that needs
  comments needs a different stage.
- **An atom is built where it is placed.** The builder copies the token's kind
  and lexeme onto the atom at the moment it places one, and freezes it there.
  Nothing is revisited, so there is no second pass to keep in step with the
  first — and a datum a datum comment discards is never placed, so no atom is
  ever built for text that was commented out.
- **Reading is linear in the source's LENGTH and quadratic in its NESTING DEPTH,
  and nothing is capped** (human ruling 2026-09-18, narrowing "linear in the
  source" once the by-path projection was implemented and the claim measured
  false). **The lexical half of this claim is stated below the seam** — one
  monotonic cursor, no re-reading, lookahead bounded at two characters
  ([`../lib/lexing/README.md` § Design commitments](../lib/lexing/README.md#design-commitments))
  — and that half is unqualified: **lexing is linear, full stop**. This bullet
  is the composition's, and the qualifier is the structural stage's alone.

  **The quadratic term is the by-path projection's CONTRACT, not an
  implementation's choice.** A path names its whole route from the root, so a
  `d`-deep chain has paths of length 3, 5, 7 … 2`d`+3 — every one odd — and
  their sum is Θ(`d`²) CHARACTERS OF OUTPUT — 128 MB of key text at depth 8000
  [measured 2026-09-18: exactly 2.00·`d`² characters across four depths]. No
  implementation of `SpansByPath` can emit that in less than Θ(`d`²), so this is
  not a cost that can be optimized away; it can only be re-specified, and
  re-specifying it would cost every consumer the property that a path IS an
  access path. It is the ONLY quadratic term: the offset index paints each slot
  once, whatever the depth. A long list pays it exactly as deep nesting does,
  because a list is as deep as it is long — a flat 20 000-item list carries the
  same 0.80·10⁹ characters of key text as `(f …)` nested 10 000 deep, about 830
  MB of heap and 0.6 s each, and `(if #t …)` nested 10 000 deep carries 1.8·10⁹,
  about 1.8 GB. Nested 20 000 deep, `(if #t …)` exhausts a default node heap
  (4.3 GB here), and the contract keeps it that way [measured 2026-11-13, node
  22]. A reasonable Scheme source nests under ten deep and holds no list of more
  than a few hundred elements, and pays nothing measurable — a flat 1000-item
  list reads in milliseconds here; 40 000 characters of nothing but open
  delimiters is read, and refused, in tens of milliseconds here. **THERE IS
  STILL NO DEPTH AT WHICH BEHAVIOR CHANGES** — no cap, no too-deep failure, no
  call-stack ceiling — which is the separate commitment
  [`DOCS.md` § Structural constraints](./DOCS.md#structural-constraints) makes
  and keeps.

  Time and memory otherwise grow with the source's length — the offset index
  alone is one slot per character — and the failure list is unbounded, so a
  source of ten thousand open delimiters yields ten thousand failures, each
  carrying a span. That is the honest consequence of enumerating every
  independent problem rather than stopping at the first. **A caller feeding
  source of unbounded or untrusted size owns that budget**; the reader imposes
  no maximum length, no failure cap and no time limit, and inventing one here
  would make every consumer enforce a number this module cannot choose for them.

- **Depth is bounded by memory, not by the call stack.** Both stages are
  iterative and nothing recurses over the finished graph, so no source nests too
  deeply for the reader itself and there is no too-deep failure cause. The
  ceilings that do exist are a consumer's serializer's, named above.

## Testing posture

The module has no I/O, no clock, no randomness, no shared state and no injected
code of any kind: one string in, one wholly frozen value out. Every behavior is
therefore directly unit-testable against real inputs, with nothing mocked and
nothing injected — there is nothing to inject.

The **four** importable files here are four test subjects, covered bottom-up —
the two `read` composes, then the two guards that stand beside it. The guards
are last because they depend on nothing: they are pure predicates over a datum,
and their suites own the narrowing each exists for — that `Array.isArray` is not
a substitute for one, and that the atom's test is positive so a future third
datum shape is refused rather than absorbed.

**The lexical suite is no longer in this directory.** `scan.test.ts` moved with
its subject into [`../lib/lexing/`](../lib/lexing/README.md) and owns what it
always owned — the escape table, the comment forms, number and symbol lexing,
token spans, and lexical recovery. Nothing here re-tests it, and a lexical
expectation written in this directory is a duplicate rather than a check: it
would pass for as long as the seam holds and say nothing when it breaks.

- [`build.ts`](./build.ts) composes nothing but consumes the lexical stage's
  real output shape. Its suite owns frames, dotted tails, abbreviation
  expansion, datum comments, the kind and lexeme each atom carries, the path and
  span projections, and structural recovery — and the suite's one cost check: a
  ratio of the fastest of five builds at two depths, which shows the offset
  index's painting is not depth × length. It reads the clock while the module
  reads none, and heavy machine load can still skew it.
- [`read.ts`](./read.ts) is covered against the **real** stages, never mocks —
  `vi.mock` on the lexical module here would paper over the seam these tests
  exist to check, and it is now a cross-module seam, which is the kind most
  worth not mocking. Its suite owns the freeze, the ok-union, and the cases that
  only appear when both stages run: `"foo (bar` is a lexical failure that must
  **not** produce a structural one, and `(foo "bar)` is the case where it
  genuinely must produce both.

**On writing cons-cell expectations.** Inline data only, no shared fixtures, so
a whole-graph literal is written out every time — and under tagged atoms that is
affordable only for small forms. The unit that matters is **lines, not
characters**: `printWidth` is 80, so `(define (square x) (* x x))` lands as
**thirteen lines** inside a `toStrictEqual`, against one for the bare-value
spelling this module used to publish [measured 2026-09-17]. The per-spelling
character comparison that the spine ruling turns on is in § Design commitments,
where it is held at one variable; the figure here is what a suite actually reads
like. **So: a whole-graph literal up to about three elements, and an accessor
walk beyond that** (human ruling 2026-09-17). Choosing per-assertion by feel is
what produces two styles in one suite.

**`toStrictEqual`, not `toEqual`.** `toEqual` ignores `undefined`-valued
properties and does not compare prototypes, which is exactly the looseness the
plain-objects-and-frozen commitment wants checked. The twins predict
`toStrictEqual` identity and the data twin names it the oracle; the suites use
the same one.

An accessor walk says what it checks:
`expect(((result.datums[0] as Pair)[1] as Pair)[0]).toStrictEqual({ k: 'integer', l: '2' })`,
or narrower still, `.l` alone where the assertion is about the text. The cast is
not decoration — indexing a `Datum` union does not typecheck, because only one
of its members is indexable.

**Where a spelling is contractual but the test that discriminates it is far
off.** The published contract decides which spelling is written, not the nearest
literal that passes the cluster in hand, and the construction site carries the
reason (human ruling 2026-09-17). By-offset is the case the suites make: its two
properties are stated in
[`data-model.md` § Invariants](./data-model.md#invariants-binding-separately-held-values-at-the-same-instant),
and the cluster that first constructs it discriminates neither — the tests that
tell a right spelling from a wrong one are `by-offset` and
`invariants the stages enforce` in `build.test.ts`. Reaching for the nearest
literal and rewriting it later is what leaves a published property standing
unasserted in between.

**One `describe` cluster is one increment** (human ruling 2026-09-16). These
suites are un-skipped a cluster at a time, not a test at a time, which widens
the unit `DEV.md` § Phase 1 step 5 states as its default — "exactly one test
goes red per increment". Recorded here because it governs how this suite is
consumed and because it had been cited across several commit bodies without a
home; a ruling only a commit body carries is findable but not readable where it
binds.

Two consequences follow, and both have already happened rather than being
anticipated. A cluster's tests do not all fail on the un-skip — three of them
going red together is ordinary, and the first that passes is not evidence the
increment is done. And an increment can land with **nothing** red: where an
earlier cluster's honest implementation already generalizes, the un-skip only
confirms it. That is not over-building and it is not a skipped step; it is the
cluster boundary and the implementation boundary failing to coincide, which they
are under no obligation to do.

## Navigation

- Up: [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
- Tier: [`../../../../lib/README.md`](../../../../lib/README.md) — the shared
  `lib/` tier.
- [`./DOCS.md`](./DOCS.md) — this module's architectural sketch and decisions.
- [`./notional-machine.md`](./notional-machine.md) — the machine twin: how far
  the reader gets, how it recovers, and what a caller may predict.
- [`./data-model.md`](./data-model.md) — the data twin: identity, ownership,
  lifetime, and what is never written down.
- [`./types.ts`](./types.ts) — this module's contract in TypeScript (the datum,
  the span projections, the atom kinds, the result union).
- [`../lib/lexing/README.md`](../lib/lexing/README.md) — the lexical half of
  `read`: the grammar, the escape table, the lexical refusal map, and the seven
  types this module imports rather than declares.
- [`../skimming/README.md`](../skimming/README.md) — the sibling member: the
  same source text projected as a flat n-ary array for a tree view rather than
  read into datums. It shares this module's lexical seam and nothing else.
- Idiom exemplar:
  [`../../../../lib/local-llm/README.md`](../../../../lib/local-llm/README.md) —
  the sibling this module's `ok`-discriminated result and refusal-map shape
  follow.
