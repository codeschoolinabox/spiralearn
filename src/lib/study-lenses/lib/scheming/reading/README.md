<!-- cspell:ignore scheming datums enliven enlivened enlivener enliveners -->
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

A member of the [`scheming/`](../README.md) region, which owns Scheme's `read`
stage. Under the shared [`lib/`](../../README.md) tier, so the tier's bar binds:
this module knows Scheme, and knows nothing of the study-lenses lifecycle, its
language levels, or its lenses. It **owns its contract and depends on no
consumer** — a consumer imports these types and re-maps them into its own
vocabulary; the dependency arrow points down into `lib/`, never up.

There are no barrel files here. [`read.ts`](./read.ts) is the entry point a
consumer imports. Its two stages, [`scan.ts`](./scan.ts) and
[`build.ts`](./build.ts), are siblings rather than hidden helpers — each owns a
named phase, states its own contract, and is covered by its own tests against
real inputs (human ruling 2026-09-16).

**This departs from the house extraction rule, deliberately and on the record.**
The rule is that a new file needs two or more call sites; each of these has
exactly one. It is departed from because the two stages are separately
_meaningful_, not merely separately _long_: scanning holds no structural
knowledge and building reads no characters, and that seam is what the failure
contract rests on, so it earns a boundary a reader can see. The tier already has
sibling files at one call site — `screening/get-child-nodes-with-path.ts` has a
single non-test importer, `screening/collect-violations.ts`.

**The price, accepted rather than discovered.** With `scan.ts` and `build.ts`
separately tested, the **token shape becomes a governed contract**: it can no
longer be reshaped during a Refactor step without rewriting two suites, and
changing a file's input or output shape is an inter-file trigger requiring a
check-in. It also settles where that shape lives: **in [`types.ts`](./types.ts),
exported**. Keeping it file-local was the first instinct and is not available —
the shape crosses two files, so it must be exported, and no file on this tier
exports a type except a `types.ts`. The tier's apparent precedent does not
transfer: `scanning/derive-input-elements.ts` declares a `TokenSpan` and never
exports it, because nothing outside that file needs it.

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

The reference grammar is **R7RS-small**, restricted to the forms listed under
"Scope of the syntax" below. Six consequences a caller depends on, stated rather
than left to the grammar:

- **Symbols are case-sensitive.** `Foo` and `foo` are two symbols. (R5RS folded
  case; R7RS does not, and this reader follows R7RS.)
- **A token ends at whitespace or at one of `(`, `)`, `[`, `]`, `"`, `;`, `|`.**
  Nothing else terminates a symbol, so `a'b` is one symbol named `a'b`, not `a`
  followed by a quoted `b`. `|` is a terminator even though bar-notation is out
  of scope — without it `|foo bar|` would lex as the two ordinary symbols `|foo`
  and `bar|` and quietly succeed instead of refusing.
- **`#` dispatches.** `#t`, `#f`, `#;` and `#|` are their own tokens; `#`
  followed by anything else begins an unreadable token that runs to the next
  terminator. This keeps `#x1F`, `#\a` and `#true` as **one** refused token
  each, rather than a bare `#` followed by a stray symbol. It does **not**
  change `#(1 2)`: `(` is a terminator, so that still scans as a refused `#` and
  then an ordinary list. The caller sees one failure there because the read is
  all-or-nothing and the list is discarded — not because the two were ever lexed
  as one token, and a test against `scan.ts` alone must expect both.
- **A `|` refuses alone, one character** (human ruling 2026-09-16), unlike `#`,
  which runs to the next terminator. `|foo bar|` is therefore two
  `unreadable-token` failures at offsets 0 and 8 and two ordinary symbol tokens,
  `foo` and `bar` — the failure points at the character that is actually
  unreadable rather than swallowing a readable symbol into its span. This is
  what "one per bar" under § Scope of the syntax counts.
- **A token-abandoning fault produces a failure and NO token.** An unreadable
  run, an unterminated string and an unterminated block comment each record a
  failure and contribute nothing to the token sequence, each for its own reason:
  `TokenKind` is a closed ten-member vocabulary with no shape for an unreadable
  run; a string is an all-or-nothing decode that emits only on completion; and a
  block comment emits no token whether or not it terminates, so an unterminated
  one has nothing to suppress. So `#x1F foo` yields `foo` as its **first**
  token, and `a|` is one symbol token plus one `unreadable-token` failure, not
  two tokens. `invalid-escape` is the one lexical fault this does **not**
  describe: its token completes and is emitted — see § Ubiquitous language,
  **Lexical fault**.
- **The legal string escapes are `\a`, `\b`, `\t`, `\n`, `\r`, `\"` and `\\`**,
  and each decodes to the character R7RS-small names for it: alarm `U+0007`,
  backspace `U+0008`, tab `U+0009`, linefeed `U+000A`, return `U+000D`, the
  quotation mark, and the backslash. The targets are spelled out because five of
  the seven coincide with JavaScript's own escapes and `\a` does not —
  JavaScript has no `\a`, so an implementation reaching for a native unescape
  gets six right by accident and silently decodes alarm to a literal `a`. Every
  other backslash sequence — R7RS's `\xHH;` and its line continuation included —
  is an `invalid-escape` failure, and the offending escape is then taken
  literally rather than ending the string. **The failure spans the two
  characters of the escape**, not the string around it, and a string holding
  several bad escapes yields one failure each (human ruling 2026-09-16). It is
  the only fault recorded inside a token that still completes, and so the only
  one whose span is narrower than the thing that produced it — pointing at the
  whole token would make one bad `\q` highlight an entire string. Because a
  string's lexeme is its _decoded_ content, this table is part of the contract,
  not an implementation detail.

## Ubiquitous language

### The material

- **Source** — the raw Scheme text handed in: one `string`, complete. Not a
  file, not a port, not a stream.
- **Token** — one lexical unit: a delimiter, an atom's text, an abbreviation
  prefix, a datum-comment marker. **No token appears in a result**, and no
  published shape refers to one — but the type is exported from
  [`types.ts`](./types.ts) rather than kept file-local, because scanning and
  building are separate files and the shape genuinely crosses between them. It
  is a governed contract, not a free implementation detail: that is the price of
  the split, named under the design commitments.
- **Atmosphere** — everything between tokens that is not itself a token:
  whitespace, line comments and block comments. Lisp's own word for the material
  a scanner skips, glossed here because it is the one term this module's code
  uses that its documents otherwise never name. Atmosphere produces nothing — no
  token, and no trace in any span.
- **Lexeme** — a token's text **as handed to an enlivener**: the token's source
  text with only the delimiters and escapes the reader itself owns already
  resolved. For a symbol, integer, decimal or boolean that is the verbatim
  source text (`1.5`, `foo`, `#t`) — so an injected numeric implementation never
  has to re-lex. For a string it is the **decoded** content, because escape
  processing is the reader's own: it must decode to find the closing quote at
  all. That asymmetry is the definition, not an exception to it.

  **One genuine exception, and it is the only one:** the symbol an abbreviation
  expands to has no source text — `'a` contains no word `quote`. Its lexeme is
  the expansion name (`quote`, `quasiquote`, `unquote`, `unquote-splicing`),
  which is what an injected symbol enlivener receives, while its **span** is the
  prefix's. A caller interning symbol names must expect these four alongside the
  ones it can point at.

- **Datum** — one read value. The product of reading; the unit a consumer
  receives. A datum is plain nested data, carries no type tag, and carries no
  fields of its own beyond the ones its shape requires.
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
- **String box** — a Scheme string literal, wrapped as a one-key object so it
  cannot be mistaken for a symbol. The only wrapper anywhere in the output, and
  it exists for one reason: a symbol reads as a bare JS string, so `foo` and
  `"foo"` would otherwise be the same value and no consumer could tell a
  variable reference from a literal.
- **Atom** — a datum that is neither a pair nor the empty list. There are **four
  kinds of atom**: symbol, number, boolean, string. There are **five
  enliveners**, because the reader splits number into integer and decimal
  _lexically_ — on whether the lexeme carries a decimal point or an exponent —
  in order to choose which factory to call. That split is a lexical
  classification the reader must make to dispatch; it is not a claim about
  numeric semantics, which stay behind the seam.

### Locating a datum

- **Offset** — a position in the source counted in **UTF-16 code units**, which
  is what JavaScript's own `length` counts, so a character outside the Basic
  Multilingual Plane occupies two offsets. Pinned because the offset index's
  length is asserted to equal the source's `length`, and a code-point count
  would quietly falsify the one cheap guard a consumer has against joining a
  span to the wrong string. Line endings: `\n` ends a line, a `\r\n` pair ends
  one line rather than two, and a lone `\r` does not end a line.
- **Span** — a half-open range of source, `[start, end)` in offsets, carrying
  the line and column of **both** ends so a multi-line region can be underlined
  to its close. Line is **1-based** and column is **0-based**, matching the
  convention the tier already uses
  ([`../../loop-guard/types.ts`](../../loop-guard/types.ts),
  [`../../engine/types.ts`](../../engine/types.ts), and acorn beneath both).
- **Datum path** — a stable, dot-delimited address for one datum inside the
  result, rooted at `$`: the sequence index, then one slot per step — `0` for a
  car, `1` for a cdr. `$.0.1.0` is the second element of the first form. A plain
  string, so it survives `postMessage` and can be persisted by a consumer. The
  grammar is **positional**, which is what makes the numbers unambiguous: the
  segment straight after `$` is always a sequence index, and every one after it
  is always a pair slot. Nothing needs decoding — because a pair is an array, a
  path IS the access path, so a consumer splits on `.`, indexes the sequence
  with the first segment and the datum with the rest.

  **Confirm each node is a pair before descending.** This is the cost of numeric
  segments and it is easy to miss: a symbol is a bare JS string, and a JS string
  answers numeric indexing, so a stale or mistyped path that descends into one
  **succeeds and returns a character** — itself a well-formed one-character
  symbol — where a miss was wanted. Against `[['a', ['b', null]]]` the path
  `$.0.1.0` correctly yields `b`, and `$.0.0.0` yields `a` rather than nothing.
  Under the two-key spelling every such path missed loudly. `Array.isArray` at
  each step is the guard.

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
[`../../../embody/README.md`](../../../embody/README.md) rules that _"At a
paren's own offset, `byOffset` resolves to the enclosing node — a consumer
needing paren→node builds the one-pass reverse index from this record."_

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

- **A path names exactly one datum; the reverse is not a function.** Two paths
  can address the same JS value — two occurrences of `foo` are the same
  primitive string under the default enliveners, and an interning enlivener
  returns one instance for two numerals _by design_, since that is what makes
  `eq?` hold. A consumer keyed by path never meets a collision; one keyed by
  value identity meets them immediately and must tolerate it.
- **By-offset has holes, and cannot not have them.** Whitespace between forms
  and comment text belong to no datum. This is a real divergence from the index
  this module's vocabulary is modelled on, which promises every offset resolves
  — that promise rests on a Program node covering the whole source, and a datum
  sequence has no root datum to play that part.

### Three divergences from the projection this vocabulary comes from

The names, the path grammar and the two directions are taken deliberately from
`embody`'s node indexes ([`../../../embody/types.ts`](../../../embody/types.ts))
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
- **Options** — the partial thing a caller passes: any subset of the enliveners,
  or nothing at all.
- **Resolved config** — the complete thing the reader runs on, with no optional
  fields left. Two names for two shapes rather than one name for both, because a
  partial set and a complete one are genuinely different types and only one of
  them can be handed to a stage.
- **Enlivener set** — one enlivener per kind the reader dispatches on, complete.
- **Scan outcome** and **build outcome** — what each stage hands the next: the
  token sequence with lexical failures, and the datum graph with both
  projections and structural failures. Internal to the seam; neither is a read
  result, and the datums inside a build outcome are provisional until settling.

### The boundary machinery

- **Enlivener** — a caller-supplied factory that turns one lexeme into the live
  JS instance a datum should hold. One per kind of atom the reader dispatches on
  (symbol, integer, decimal, string, boolean). The defaults produce bare JS
  values; a caller replaces one to change what that kind of atom becomes.
- **Read failure** — one typed refusal: a **cause** naming what is wrong, and a
  **span** saying where. A value, never a thrown exception.
- **Cause** — a member of the reader's closed failure vocabulary. Each names one
  source condition; the vocabulary is enumerated in the refusal map below and
  carried in [`types.ts`](./types.ts).
- **Lexical fault** — a fault scanning finds, of which there are two kinds and
  the distinction is mechanical rather than stylistic. A **token-abandoning
  fault** cannot finish or cannot classify a token: an unreadable run, an
  unterminated string, an unterminated block comment. It records a failure,
  emits **no** token. Resumption is NOT uniform across the three, and stating it
  at class level is the mistake this sentence exists to avoid: an unreadable run
  ends at the next token delimiter and the scan resumes there, while an
  unterminated string or block comment has already consumed the source to its
  end, so there is nothing to resume into — which is exactly why `"foo (bar`
  yields no tokens at all rather than `(` and `bar`, and why the open delimiter
  never reaches building to open a phantom frame. An **in-token fault** is
  recorded while a token that still completes is being read: `invalid-escape` is
  the only one. It records a failure, the token is emitted anyway, and the scan
  continues **inside** that token — to the string's closing quote — rather than
  resuming at a delimiter, which is what keeps the rest of the string from
  leaking out to be lexed as code. Every universal statement about scanning's
  faults in this module's documents is a statement about the token-abandoning
  kind unless it names the other.
- **Structural fault** — a fault building finds: a token it cannot place, or a
  frame still open when the tokens run out. Never found by scanning, which holds
  no structural knowledge.
- **Frame** — one open delimiter the builder is still collecting into. Frames
  nest; an open delimiter pushes one, a matching close pops it, and any frame
  still open when the tokens run out is an unclosed list. "Frame" is the
  builder's word for what the source calls an unclosed paren.

### Reading and enlivening are two different jobs

These are the two verbs, and letting one word do both is the confusion this
entry exists to prevent:

- **Reading** is **text → datum**. That is what this module does, end to end.
- **Enlivening** is **lexeme → live JS instance**. That is what one enlivener
  does, for one atom, at one point inside reading.

So a reader reads; an enlivener enlivens. The module is named for the first
because the first is its whole job; the second is a seam inside it.

### Homonyms, resolved here rather than in review

- **Symbol** has three senses in reach of this module, and only the first is
  this module's: (1) a **Scheme symbol**, an interned name — `foo`, `+`, `set!`;
  (2) the JavaScript `Symbol` primitive, which this module **does not use**
  anywhere, for the reason in the design commitments; (3) "symbol name" meaning
  a code identifier, which is how the repo's own documentation rules use the
  word. Unqualified, **symbol** here means sense (1).
- **Quote** has four: the `'` abbreviation; the `quote` symbol it expands to;
  the `(quote x)` list that results; and the `"` quotation mark that delimits a
  string. The failure vocabulary therefore avoids the word entirely — a prefix
  with nothing after it is a **dangling prefix**, whichever prefix it was.
- **Delimiter** has two, and both are load-bearing here: (1) a **bracket
  delimiter**, one of `(`, `)`, `[`, `]`, which opens or closes a frame — this
  is the sense in `delimiter-mismatch`; (2) a **token delimiter**, any character
  that ends a token, which is the bracket delimiters plus whitespace, `"`, `;`
  and `|`. Where either could be meant, the prose says which.
- **Prefix** means any of the **five** forms that sit in front of a datum and
  consume it: the four abbreviations, plus the datum comment `#;`. The four
  abbreviations expand into a list; `#;` discards. They share a failure cause
  (`dangling-prefix`) because they share the condition — a prefix with nothing
  after it — so the glossary counts five prefixes and four abbreviations, and
  those are different counts of different things.
- **Reading** collides with a word this tier already owns. On the `lib/` tier "a
  reading of" means an interpretation or projection of facts —
  [`../../distilling/README.md`](../../distilling/README.md) and
  [`../../scanning/README.md`](../../scanning/README.md) both use it that way.
  Here, **reading** means Scheme's `read` stage: text to datum. The module is
  named for the stage, not for the tier's sense.
- **Failure** and **refusal** are one concept, not two. The **value** is a read
  failure; the **map** of every condition that produces one is the refusal map
  below. Both words are kept because each reads correctly in its own place.
- **Enlivener** is a coined word, deliberately. The nearest phrase in the tree
  is "shape-producing callback adapter", which appears in the live tree only in
  [`../../local-llm/types.ts`](../../local-llm/types.ts), inside a parenthetical
  — thin precedent, and accurate without saying what this particular callback
  does. The coinage buys the reading/enlivening split above, which is the
  distinction the whole boundary turns on.

## What it produces (the boundary)

- **In:** a **source** string, and optionally a partial set of **enliveners**.
  No filename, no port, no position, no language level, no evaluation
  environment — none of those are this module's vocabulary.
- **Out:** one result, discriminated on `ok`. On success, the **datum sequence**
  plus its **by-path** and **by-offset** projections. On failure, a non-empty
  list of **read failures**, each with a cause and a span, in source order.
  Never both.

## Owns vs. excludes

### Owns

- **Scanning** — delimiters, atoms, comments, string escapes, abbreviation
  prefixes and the datum-comment marker. Deciding where each token starts and
  ends, what kind it is, and what span it occupies.
- **Building** — assembling tokens into pairs, resolving the dot into an
  improper tail, expanding each abbreviation into its two-element list,
  discarding the datum a datum comment marks, and calling the enlivener for each
  atom.
- **The span projections** — computing every datum's path and span, and both
  directions of the index between them. Both are **built during building**,
  which is the only stage holding paths and spans at the same time; inverting
  by-path into the per-character index is a pass over the source's length, and
  it belongs there rather than to the entry point.
- **The failure vocabulary and its spans** — which conditions are failures, what
  each is called, and where each one points.
- **Error recovery** — continuing past a failure far enough to find the next
  independent one, so a caller sees several problems rather than one at a time.
- **The default enliveners** — what a bare symbol, integer, decimal, string and
  boolean become when the caller supplies nothing.

### Excludes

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
  decimal-shaped to pick a factory, and hands over its text. Exactness,
  magnitude, and the rest of the numeric tower live behind that seam.
- **Validating what an enlivener returned.** See the design commitments.
- **Printing.** Nothing here turns a datum back into text.

## Scope of the syntax

**Read:** parentheses and brackets · symbols · integers · decimals, exponent
notation included (`1e5`, `1.5e-3`, `5.`, `-.5`, `+5`) · strings with the escape
table above · `#t` and `#f` · `;` line comments · `#| ... |#` block comments,
nesting · `#;` datum comments · dotted pairs · the four abbreviations `'`,
`` ` ``, `,` and `,@`.

**Not read** — each is an `unreadable-token` failure, not a silent acceptance:
vectors `#(...)` · character literals `#\a` · radix prefixes (`#x`, `#b`, `#o`,
`#d`) · exactness prefixes (`#e`, `#i`) · the long booleans `#true` / `#false` ·
rationals · complex numbers · the infinities and NaNs (`+inf.0`, `-nan.0`) ·
symbol bar-notation `|foo bar|` — which refuses as **two** `unreadable-token`
failures, one per bar, because `|` terminates a token and neither bar can begin
a readable one.

Brackets match their own kind — `(` closes with `)` and `[` with `]` — which is
what makes a mismatch detectable. Bracket kind carries **no** information into
the datum: `[1 2]` and `(1 2)` read as the same datum.

## Edge cases (the refusal map)

Every "cannot proceed" here is a **returned value**. The only exception is a
malformed call to `read` itself — a source that is not a string, or an enlivener
entry that is not a function — which throws, because that is a fault in the
calling program and not a fact about anyone's Scheme.

A read is **all-or-nothing**: a source with one failure returns failures and no
datums, even though the reader kept reading past that failure to find more.
Partial datums are used to keep the scan going and are then discarded. An
evaluator must never be handed a partially-read program.

| source                                        | result                                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| empty, or only whitespace and comments        | success, an empty datum sequence                                                                                                                             |
| `(((`                                         | three `unclosed-list` failures, one per unclosed open                                                                                                        |
| `(a (b (c`                                    | three `unclosed-list` failures                                                                                                                               |
| `)))`                                         | three `unexpected-close` failures; each stray close is discarded                                                                                             |
| `(a]`                                         | **one** `delimiter-mismatch` — the mismatched close consumes the frame, so no second failure is reported for the same typo                                   |
| `'` alone, `,@` or `#;` with nothing after it | one `dangling-prefix`                                                                                                                                        |
| `(a . )`, `(. a)`, `a . b` at top level       | one `misplaced-dot`                                                                                                                                          |
| `(a . b . c)`                                 | one `misplaced-dot`, at the second dot                                                                                                                       |
| `"foo (bar`                                   | one `unterminated-string`. The `(` is string content, so **no** spurious `unclosed-list` — this is what scanning the whole source first buys                 |
| `(foo "bar)`                                  | `unterminated-string` **and** `unclosed-list` — the string swallows the `)`, so the list really is unclosed. Two failures for one typo, and both are true    |
| `"a\qb"`                                      | one `invalid-escape`, spanning the two characters `\q`. The escape is taken literally and the scan continues to the closing quote, so nothing cascades       |
| `"a\qb\zc"`                                   | **two** `invalid-escape` failures, one per escape, each spanning its own two characters                                                                      |
| `"a\qb` with no closing quote                 | **two** failures, and both are true: one `unterminated-string` over the whole literal and one `invalid-escape` inside it. The scanner found both in one pass |
| `#\| a note` with no `\|#`                    | one `unterminated-block-comment`                                                                                                                             |
| `#;(a`                                        | one `unclosed-list`. A datum comment discards a datum the builder **built**, so a malformed one still fails — commenting out broken code does not hide it    |
| `#;#;a b`                                     | success, an empty datum sequence — chained datum comments discard two datums                                                                                 |
| `#;'(1 2) x`                                  | success, one datum `x` — the prefix takes the whole quoted form, not just the apostrophe                                                                     |
| `1.2.3`, `1e`, `#x1F`, `#true`                | one `unreadable-token` each                                                                                                                                  |
| `.5`, `5.`, `+5`, `-.5`, `1e5`                | success — numbers, every one                                                                                                                                 |
| `...`, `+`, `-`, `->list`, `a'b`              | success — each is an ordinary symbol                                                                                                                         |
| `[1 2]`                                       | success, and the same datum as `(1 2)`                                                                                                                       |
| an enlivener throws                           | one `enlivening-failed`, at that lexeme's span. The throw does not escape `read` and does not discard the failures already found                             |

**Failures arrive in source order** — by span start, then by span end, then
scanning's before building's. The reader attempts no repair: it never inserts a
missing delimiter, never guesses an intended one, and never re-reads under a
different assumption. One consequence is worth stating rather than discovering:
a single missing close delimiter at the end of a six-deep definition reports
**six** `unclosed-list` failures, every one pointing at a syntactically correct
open. The count is honest about what the machine knows; it is not a guess about
which one you meant.

## Design commitments

- **A datum is plain nested data.** No `{ operator, operands }` node, no
  `{ type, ... }` tag, no per-node metadata wrapper. A pair is a two-element
  array and nothing else; an atom is a bare JS value or a one-key box; the empty
  list is `null`. There is nothing else.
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

  What it buys is the cost of writing a datum down, measured rather than
  asserted: the whole-graph literal for `(define (square x) (* x x))` goes from
  168 characters to 72, and from six wrapped lines to one. A datum crossing
  `postMessage` carries no repeated keys, and a datum path becomes a literal
  access path instead of a domain address needing translation.

  **Three costs, named rather than discovered.** `[0]` and `[1]` do not say
  **car** and **cdr** the way two keys did, so the vocabulary now lives in this
  glossary and in the tuple's type labels rather than in the data. A mistyped or
  stale path no longer fails loudly — see § Ubiquitous language, **Datum path**.
  And the bare JS array is now spent: a Scheme **vector** `#(…)`, currently
  refused and out of scope, could not arrive as a plain array, because a
  two-element one is already the pair `(1 . 2)`; it would need a box,
  `{ vector: [...] }`, symmetric with the string box.

- **A symbol is a bare string; a string is a one-key box** (human ruling
  2026-09-16). `foo` reads as `'foo'`; `"foo"` reads as `{ string: 'foo' }`.
  Something has to distinguish them, and the box goes on the string for three
  reasons. Symbols are the common atom, so keeping them bare is where
  readability is actually bought. A Scheme symbol is an interned name with no
  identity while a Scheme string is an object with identity, so the box sits on
  the thing that will eventually need one. And a JS `Symbol` — the obvious
  alternative — is silently dropped by `JSON.stringify` and throws on
  `structuredClone`, which would make a datum sequence unable to reach a
  sandboxed evaluator behind `postMessage`.
- **Reading produces objects, not text — so atoms are values here, by
  construction.** This is the alignment with Scheme that everything else follows
  from: `read` yields data, and self-evaluating data are already values. It is
  why `(equal? '(1 2) (list 1 2))` can hold — quoted structure and constructed
  structure are the same kind of thing — and why an evaluator downstream never
  re-lexes anything. A reader that handed on un-interpreted numerals would have
  moved lexing downstream rather than removed it.
- **The enlivener seam governs which numeric model, never whether numbers
  exist.** Scheme's own `read` produces numbers with no configuration, so having
  a numeric model is part of being a Scheme reader, not a convenience layered
  onto one. The defaults are therefore not a shortcut: they are this module's
  numeric, symbolic and string model, stated. What the seam defers is the choice
  a _host_ makes — fixnum against bignum, exact rational against IEEE double —
  which is genuinely not a reading decision.
- **Exactness is deferred to that seam; the code/data distinction is not
  deferred at all.** `1` and `1.0` both read as the JS number `1`, so Scheme's
  exact/inexact distinction does not survive the default numeric model. Both
  that and the symbol/string collision have a seam — a caller could inject a
  boxing symbol enlivener just as it can inject a numeric tower — so the
  asymmetry is not about which one is configurable. It is about what a
  **default** has to get right: every consumer of a datum sequence needs to tell
  a variable reference from a string literal, because that is the difference
  between code and data, while only some consumers need exactness. A default
  that conflates code and data is not a Scheme reader at all; a default that
  conflates `1` and `1.0` is a Scheme reader with one numeric model rather than
  another. And the information is not destroyed — the two spans differ, so **a
  caller still holding its source** can recover the original text through the
  by-path projection. That precondition is real: a result does not carry its
  source, and a span is only meaningful against the string it was measured from.
  The one guard against joining a span to the wrong string is cheap and worth
  using — by-offset's length is exactly the source's length, so a mismatch is a
  single comparison away.
- **Quote is not a property of a datum.** There is no `isData`, no `isQuoted`,
  no `isSpecialForm`, anywhere in the output. `'(1 2 3)` reads as the
  two-element list `(quote (1 2 3))` and the reader stops. Whether the inner
  list is code or data is answered at evaluation time by the evaluator's own
  special-form dispatch, and a reader-time tag would be a stale cache of that
  answer the moment `quote` is shadowed, a macro rewrites the form, or the form
  is built at runtime.
- **Locations live beside the datums, never on them** (human ruling 2026-09-16,
  reversing an earlier decision that positions would be carried only in failure
  records). Every datum in a successful result has a span, reachable through the
  by-path projection and the by-offset index. None of it is stored _on_ a datum:
  a `span` property on a pair would break structural equality between two
  identical datums read from different sources, would have to be skipped by
  every walk a consumer writes, and could not be carried by an atom at all — a
  bare JS string has nowhere to put one. The projection is the shape that works
  for every datum kind uniformly.
- **The projection is shaped for entwining, deliberately.** `embody` already
  addresses AST nodes by a dot-delimited, `postMessage`-safe path and exposes
  `byPath` and `byOffset` over it
  ([`../../../embody/types.ts`](../../../embody/types.ts)). This module takes
  that vocabulary and those conventions — without importing them, since an
  embody type is not this module's subject — so a later entwining stage meets a
  familiar shape instead of an invented one. **It is not the same shape**, and
  the three places it parts company are tabulated above; the claim is a shorter
  distance to travel, not a free join. The reverse-direction caveat is the same
  one `embody` states of its own paths — _"a consumer keyed by node identity
  rather than by path may meet the same node twice, and should tolerate it"_.
- **Domain failure is a value; a throw is an infrastructure fault.** Every
  malformed-source condition returns. The only throws are malformed calls.
- **An enlivening failure is a read failure.** An enlivener that throws is
  caught, and the throw becomes an `enlivening-failed` failure at that lexeme's
  span. A caller-supplied factory is not infrastructure — it is a **domain
  act**, making a datum from a lexeme this module produced. The contrast is the
  seam that genuinely does propagate: `local-llm`'s capability probe _reports
  the environment_, and its faults are the host's
  ([`../../local-llm/README.md`](../../local-llm/README.md) says so explicitly),
  where the same module's adapter — an injected factory, like an enlivener — has
  its escaped faults classified. Enliveners sit on the adapter side. And a
  propagating throw would discard every failure already collected, which is the
  one thing the multi-failure contract exists to prevent.
- **The reader trusts its enliveners and never validates one's return value.**
  The declared return type is a **caller obligation, not a reader guarantee**: a
  factory that returns something that is not a datum puts it in the datum
  sequence, unexamined.

  **One obligation the array spelling sharpened.** Since a pair IS a two-element
  array, an enlivener returning a bare array returns a **pair** — an injected
  numeric tower representing a rational as `[numerator, denominator]` produces
  the datum `(numerator . denominator)`, and every consumer, every
  `Array.isArray`, and every diagram will read it as one. **And the same hazard
  a second time**: since the empty list IS `null`, an enlivener returning `null`
  returns the empty list, indistinguishable from a literal `()` — which a
  plausible bug reaches easily, `Number(lexeme) || null` being enough. A caller
  whose values are array- or null-shaped must box them.

- **An enlivener's return value is neither cloned nor frozen.** It is left
  exactly as it arrived. Not because freezing would inconvenience the caller —
  the rule for foreign data would be clone-then-freeze, which leaves the
  caller's instance untouched — but because **cloning destroys identity**, and
  identity is Scheme-semantically load-bearing: `eq?` on two references to one
  interned bignum must hold. So the returned graph is frozen **everywhere except
  at enlivener-produced leaves**, and that is the honest statement of what a
  consumer receives.
- **Serialization safety is a property of the defaults, not a guarantee of the
  module.** With the default enliveners the whole result is plain objects,
  arrays, strings, numbers, booleans and `null`. An injected enlivener can break
  that — a `BigInt` makes `JSON.stringify` throw — and since returns are not
  validated, the reader cannot prevent it. There is a second bound that holds
  even with the defaults, and it is a **shape rather than a number**: under cons
  cells a list's **length is its object depth**, so serializing one long list
  meets whatever recursion ceiling the consumer's own engine imposes, and that
  ceiling moves with the engine, its version, and how deep the caller's own
  stack already is at the moment of the call. On one node build a cons chain
  cleared `structuredClone` at roughly 1,900 elements from a shallow frame and
  several hundred fewer from a deep one; a browser behind `postMessage` — the
  consumer this bound exists for — is a different engine again. The honest
  statement is the shape: **long lists hit a recursion ceiling in the low
  thousands, and a consumer that cares must measure its own.** Freezing is
  unaffected at any depth, because the reader runs no deep-freeze traversal at
  all: every object is frozen by whoever constructed it, so there is nothing to
  walk.
- **Block comments and datum comments are read, not refused** (human ruling
  2026-09-16). `#| ... |#` nests and vanishes during scanning; `#;` is scanned
  to a marker token and discards the next datum the **builder** completes.
  Placing `#;` in building rather than scanning is what keeps scanning free of
  structural knowledge: nesting, `#;'(1 2)` and `#;` before a dotted tail all
  fall out of rules the builder already has.
- **Comments produce no datum at all.** No comment survives into the output in
  any form, and no comment text appears in any span. A consumer that needs
  comments needs a different stage.
- **Enlivening happens in building, at leaf placement.** It runs for every atom
  the builder places — including on a read that will ultimately refuse, since
  the builder cannot know that yet — and **never** for a datum a datum comment
  discards, so a throwing enlivener inside commented-out code produces no
  failure.
- **Reading is linear in the source, and nothing is capped.** Time and memory
  both grow with the source's length — the offset index alone is one slot per
  character — and the failure list is unbounded, so a source of ten thousand
  open delimiters yields ten thousand failures, each carrying a span. That is
  the honest consequence of enumerating every independent problem rather than
  stopping at the first. **A caller feeding source of unbounded or untrusted
  size owns that budget**; the reader imposes no maximum length, no failure cap
  and no time limit, and inventing one here would make every consumer enforce a
  number this module cannot choose for them.
- **Depth is bounded by memory, not by the call stack.** Both stages are
  iterative and no deep-freeze traversal exists, so no source nests too deeply
  for the reader itself and there is no too-deep failure cause. The ceilings
  that do exist are a consumer's serializer's, named above.

## Testing posture

The module has no I/O, no clock, no randomness and no shared state: one string
in, one frozen value out — the containers and every cell, but never an
enlivener-produced leaf. Every behavior is therefore directly unit-testable
against real inputs, with nothing mocked and nothing injected except the
enliveners that are part of the public contract.

The three files are three test subjects, covered bottom-up:

- [`scan.ts`](./scan.ts) is a leaf — source string in, tokens and lexical
  failures out. Its suite owns the escape table, the comment forms, number and
  symbol lexing, token spans, and lexical recovery.
- [`build.ts`](./build.ts) composes nothing but consumes scanning's real output
  shape. Its suite owns frames, dotted tails, abbreviation expansion, datum
  comments, enlivener dispatch, the path and span projections, and structural
  recovery.
- [`read.ts`](./read.ts) is covered against the **real** siblings, never mocks —
  `vi.mock` on a sibling here would paper over the seam these tests exist to
  check. Its suite owns config resolution, the freeze, the ok-union, and the
  cases that only appear when both stages run: `"foo (bar` is a lexical failure
  that must **not** produce a structural one, and `(foo "bar)` is the case where
  it genuinely must produce both.

**On writing cons-cell expectations.** Inline data only, no shared fixtures, so
a whole-graph literal is written out every time. Under the array spelling that
is affordable — `(define (square x) (* x x))` reads as
`['define', [['square', ['x', null]], [['*', ['x', ['x', null]]], null]]]`, one
line and 72 characters, against 168 across six wrapped lines in the two-key
spelling. That ratio is why this paragraph used to counsel avoiding whole-graph
literals and no longer does.

Prefer an accessor walk over a whole-graph literal where the assertion is about
a single position: `expect((result.datums[0] as Pair)[1][1][0]).toBe(3)` says
what it checks. The cast is not decoration — indexing a `Datum` union does not
typecheck, because only one of its members is indexable.

## Navigation

- Up: [`../README.md`](../README.md) — the `scheming/` region and its admission
  rule.
- Tier: [`../../README.md`](../../README.md) — the shared `lib/` tier.
- [`./DOCS.md`](./DOCS.md) — this module's architectural sketch and decisions.
- [`./notional-machine.md`](./notional-machine.md) — the machine twin: how far
  the reader gets, how it recovers, and what a caller may predict.
- [`./data-model.md`](./data-model.md) — the data twin: identity, ownership,
  lifetime, and what is never written down.
- [`./types.ts`](./types.ts) — the contract in TypeScript (the datum, the span
  projections, the enliveners, the failure vocabulary, the result union).
- Idiom exemplar: [`../../local-llm/README.md`](../../local-llm/README.md) — the
  sibling this module's `ok`-discriminated result and refusal-map shape follow.
