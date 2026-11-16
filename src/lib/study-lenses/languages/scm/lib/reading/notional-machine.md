<!-- cspell:ignore scheming datums -->
<!-- cspell:ignore quasiquote unquote entwining -->

# The reading machine

The notional machine of the Scheme reader — the operational model a consumer or
contributor predicts against when holding this module. [README.md](./README.md)
says what the reader is and states its contract; [DOCS.md](./DOCS.md) constrains
its structure; this document models how the machine runs, so that "what will
this source do to the reader, and what will the reader say about it?" is
answerable before running anything.

What stays closed here is everything past the answer. This machine produces
located datums; it does not know what a datum means, and no stage that does is
modelled — including the one that turns an atom's lexeme into a value, which is
a consumer's and is deliberately outside this model. **Pedagogy is not decided
here.** This document describes what the machine does; lenses choose what to
teach.

## The machine at a glance

The reader is a **two-stage drain machine**, and its first stage is a module one
level down. **Lexing** ([`../lib/lexing/`](../lib/lexing/README.md), shared with
`skimming/`) turns the whole source into tokens; **building** folds tokens into
datums and records where each one came from. **Neither stage ever stops early.**
Whatever it meets — a bad character, a stray close paren, a string with no end —
it records what is wrong and keeps going to the end of its input. Reaching the
end is not a success condition; it is simply what the machine always does. What
varies is only what it has to show once it gets there: a located datum sequence,
or a list of everything that was wrong.

## States and transitions

```mermaid
stateDiagram-v2
    [*] --> Lexing
    Lexing --> Lexing: token recognised<br/>appended with its span
    Lexing --> Lexing: token-abandoning fault<br/>failure recorded, no token emitted;<br/>an unreadable run resumes at the next delimiter,<br/>an unterminated one has consumed the source
    Lexing --> Lexing: in-token fault (invalid escape)<br/>failure recorded, token still emitted,<br/>scan continues inside the token
    Lexing --> Building: end of source<br/>(always — the scan never stops early)
    Building --> Building: atom placed<br/>kind and lexeme copied, span recorded
    Building --> Building: frame opened or closed<br/>span recorded
    Building --> Building: structural fault<br/>failure recorded, the frame is<br/>closed or the token discarded
    Building --> Settling: end of tokens<br/>(always)
    Settling --> Read: nothing was recorded
    Settling --> Refused: something was recorded
    Read --> [*]
    Refused --> [*]
```

- **Lexing** decides where each token starts and ends, what kind it is, and what
  span it occupies. It is the only stage that reads characters, and it holds
  **no structural knowledge at all** — it does not match brackets, does not know
  what a datum is, and cannot tell a balanced source from an unbalanced one.
  Line comments and block comments are consumed here and leave nothing behind, a
  block comment scanning to its matching `|#` however deeply nested.
- **A token-abandoning fault** is a token lexing cannot finish or cannot
  classify: an unterminated string, an unterminated block comment, an unreadable
  token. It is recorded and **no token is emitted**. Where the scan goes next is
  a property of the member, not of the class: an unreadable run ends at the next
  token delimiter and the scan resumes there, never abandoning the rest of the
  source; an unterminated string or block comment ran to the end of the source
  looking for its close, so there is no rest to resume into. Predict `"foo (bar`
  to yield **no** tokens — the `(` is string content, and a machine that resumed
  at the space would hand building an open delimiter and manufacture the phantom
  unclosed list
  [§ Two stages, and why the order is load-bearing](#two-stages-and-why-the-order-is-load-bearing)
  says cannot happen.
- **An in-token fault** is recorded while a token that still completes is being
  read, and `invalid-escape` is the only one. The string token is emitted with
  the offending escape taken literally, and the scan continues **inside** the
  token to its closing quote rather than resuming at a delimiter. Predict that
  `"a\qb"` yields one token and one failure — a token-abandoning reading would
  leak `b"` out to be lexed as code, which is the cascade the machine promises
  not to produce.
- **Building** folds tokens into datums: pushing a frame on an open delimiter,
  popping it on a matching close, resolving a dot into an improper tail or
  refusing one that could not become a tail, expanding each abbreviation prefix
  into its two-element list, discarding the datum a datum-comment marker
  precedes, and building each atom from its token's kind and lexeme. It reads no
  characters — every span it records was measured by lexing, and every atom it
  builds restates a classification lexing already made.
- **A structural fault** is a token building cannot place: a close with no open,
  a close of the wrong kind, a dot where a dot cannot go, a prefix with nothing
  after it, an open frame still on the stack when the tokens run out.
- **Settling** is the only place the two failure lists meet. It merges them in
  source order and chooses the arm.
- **Read** is the settled success: the datum sequence, its by-path span record
  and its by-offset index. Cells and atoms were frozen where they were placed;
  the entry freezes the rest, each to the bottom.
- **Refused** is the settled failure: a non-empty failure list, frozen, in
  source order. **Every datum built along the way is discarded, and so is every
  span recorded for it.**

## Why the datum comment lives in building, not lexing

`#;` discards **the next datum**, and nothing that reads characters can know
where a datum ends — that would take bracket matching, prefix handling and
nested-`#;` resolution, which is the builder's whole job. So lexing treats `#;`
as what it lexically is: a two-character marker token, recorded and passed on.
Building discards the next datum it **completes**.

**This placement is why `#;` survives as a bare marker at all**, and it now
binds a module this one does not own: the lexical stage is
[`../lib/lexing/`](../lib/lexing/README.md), shared with `skimming/`, whose fold
also receives that marker and answers the same structural question its own way.
The marker is the one part of a token sequence shaped by what a consumer must do
with it, which is why it is argued for here rather than assumed.

Three behaviors follow without any new rule, and all three are predictable from
that placement alone:

- `#;#;a b` discards two datums — the first marker's "next completed datum" is
  whatever the second marker's discard leaves, and the builder's ordinary
  sequencing handles it.
- `#;'(1 2)` discards the whole quoted form, not the apostrophe, because the
  abbreviation has already expanded into one datum by the time the discard
  applies.
- `#;(a` still reports `unclosed-list`. The frame was opened and never closed,
  and the discard never happens because no datum was ever completed.
  **Commenting out broken code does not hide that it is broken.**

This is also what keeps the guarantee below true: if `#;` were resolved during
lexing, a malformed commented-out form would produce a _structural_ judgement
inside the _lexical_ stage.

## Two stages, and why the order is load-bearing

Lexing the whole source _before_ building anything is not an implementation
convenience — it is what makes the failure list trustworthy, and it is visible
from outside:

Read `"foo (bar` — an unterminated string containing an open paren. Lexing sees
one unterminated string token and nothing else; the `(` is string content, so
building is never handed an open delimiter and reports nothing. **One failure.**
A machine that built as it scanned would have opened a frame on that paren and
reported a phantom unclosed list on top of the real problem.

Read `(foo "bar)` — the mirror case. Lexing reaches the `"`, runs to the end of
the source looking for its close, and swallows the `)` as string content. So the
list genuinely is unclosed, and the machine reports **both**
`unterminated-string` and `unclosed-list`. Two failures for one typo — and both
are true.

The rule a caller can hold: **a lexical fault never manufactures a structural
one, and a structural failure alongside a lexical one is real, not an echo.**

## How the machine recovers

Recovery is six fixed rules. There is no repair, no re-reading, and no guessing
at intent — the machine never inserts a delimiter it thinks you meant, and never
backtracks to try a different reading.

- **A stray close is discarded.** A close delimiter with no open frame records
  `unexpected-close` and is dropped. Three of them record three failures.
- **A mismatched close consumes its frame.** `(a]` records **one**
  `delimiter-mismatch` and pops the paren frame anyway, rather than recording a
  mismatch and then an unclosed list for the same typo. This is the one place
  the machine deliberately reports less than it could, and the reason is that
  the second failure would carry no information the first did not. It still
  **places the list it closed** — reporting less is not building less, and the
  machine goes on finding faults in what follows.
- **An unclosed open is reported per frame.** When the tokens run out, every
  frame still on the stack records its own `unclosed-list`, at its own open
  delimiter.
- **A refused dot folds its list proper.** A `.` is a tail only when **exactly
  one** datum follows it, at least one precedes it, and no prefix in its own
  list is waiting for a datum when it arrives. Anything else — `(a . )`,
  `(. a)`, `( . )`, `(a . b c)`, a second dot, refused at the second, or
  `(a ' . b)`, refused at the dot — records `misplaced-dot` and the frame closes
  as an ordinary proper list. A dot refused where it stands spoils its frame —
  taking the frame's one dot if no earlier dot has — so every later dot is
  refused too and the close says nothing more. The dot is never a node and has
  no path, well placed or not, so a refusal never shifts a sibling's address.
- **A dangling prefix is dropped, one failure each.** A prefix form still
  waiting when its frame closes or when the tokens run out, or one a dot spends
  (below), records `dangling-prefix` at its own character and is discarded. `''`
  with nothing after it is **two** failures, the way `((` is two unclosed lists.
  A prefix that was adopted by a frame is not dangling — in `'(a` the quote has
  a datum coming, and the list's own `unclosed-list` is the true report. A dot
  is no datum, so it spends the waiting prefixes as a datum would and fails:
  innermost first, each abbreviation is refused, and the first `#;` reached is
  refused and stops it. A prefix outside that `#;` keeps waiting — `#; #; . a b`
  refuses the second `#;` and the first takes `a`; `' #; . a` refuses the `#;`
  and the quote takes `a`.
- **A bad escape is taken literally.** `"a\qb"` records `invalid-escape` and the
  scan continues to the closing quote, so the rest of the string never leaks out
  and is never lexed as code.

### What the count actually means

Three stray opens produce three failures, one per frame, and that reads well.
The common case reads worse, and the machine does not pretend otherwise: a
**single** missing close delimiter at the end of a six-deep definition produces
**six** `unclosed-list` failures, every one pointing at an open that is
perfectly correct. The count is honest about what the machine knows — six frames
were open when the source ended — and is not a claim about which one you meant
to close. A consumer that wants to present this as one problem has to decide
that itself; the machine will not decide it.

## What building does to an atom, and what it deliberately does not

When an atom is placed into the datum being assembled, the builder copies two
things onto it from the token — **the kind lexing classified it as, and the
lexeme lexing decoded** — freezes the record, and moves on. That is the whole of
it. **Nothing is transformed** (human ruling 2026-09-17): `42` does not become a
number here, `#t` does not become a boolean, and the module has no numeric model
to apply.

Three consequences a consumer can predict:

- **No caller code runs, anywhere, ever.** There is no injection point, so no
  read can be slowed, corrupted or made to throw by something a caller supplied.
  The machine's purity is structural rather than promised.
- **Nothing is built for commented-out text.** A datum a datum comment discards
  is completed and then dropped, so its atoms exist for an instant inside the
  run and reach no result. Predict that `#;(a b)` leaves nothing of `a` or `b`
  behind. (This is the same principle the block-comment decision rests on: a
  comment must not be able to generate output.)
- **Reading `1` and reading `1.0` give different answers.** They are
  `{ k: 'integer', l: '1' }` and `{ k: 'decimal', l: '1.0' }` — the
  exact/inexact distinction reaches a consumer intact, without the consumer
  holding the source. What it _means_ is the consumer's; that it was _written_
  differently is the machine's, and the machine reports it.

## What a failure points at, and what a success points at

Both arms carry spans, and this is the one respect in which a success is as
located as a failure.

A **failure** carries a half-open span — start and end character offsets, plus
line and column for both ends. Most cover a stretch rather than a character: an
unterminated string spans from its opening quote to the end of the source and an
unreadable token spans the whole token — both measured by lexing, which is
reading characters and knows where the source ends.

**Two causes are exceptions, on different axes.** An **unclosed list** is the
exception on location: it spans its open delimiter and nothing more (human
ruling 2026-09-16), because building is what discovers it, building never sees a
character, and a span reaching the end of the source would need a line and
column for a place no token occupies. Predict the open bracket, not the tail of
the file.

An **invalid escape** is the exception on extent, and the only cause whose span
is NARROWER than the thing that produced it: it spans its own two characters and
not the string around it (human ruling 2026-09-16). It is also the only cause
recorded inside a token that still completes, so one string can carry several,
each pointing at itself. Predict `"a\qb"` to yield one failure at the `\q`, not
one covering the whole literal.

A **success** carries two projections over the same span shape. **By-path** maps
every datum's dot-delimited address — `$.0.1.0` — to the span it occupies.
**By-offset** runs the other way: every source character offset resolves to the
path of the deepest **written** datum covering it (next section), or to nothing
where none does — whitespace between forms, comment text. Holes are expected
here and are not a defect; the rule's home is [data-model.md](./data-model.md) §
Invariants. Neither lives _on_ a datum; a `span` property on a pair would break
structural equality between two identical datums read from different sources,
and an atom, which now could carry one, deliberately does not — the projection
is the shape that works for every datum kind uniformly.

### Written datums and structural ones

Under cons cells most pairs are not written anywhere. `(1 2 3)` is three pairs,
and the source contains text for only the first: `$.0.1` stands for `(2 3)` and
`$.0.1.1` for `(3)`, neither of which you can point at. Predict the machine's
two answers to that:

- **By-path is total.** Every datum gets a span, written or not. A written datum
  spans its own text; a structural one spans what it contains — `$.0.1` spans
  `2 3`, stopping before the close paren. A **synthesized** terminating empty
  list is zero-width **at the end of its sibling `car`**, not at the closing
  delimiter and not at the end of its parent's span: predict `(1 2 )` — with a
  space before the close — to put it at the end of `2`, because anchoring it on
  the delimiter would place it outside its own parent, and an abbreviation has
  no delimiter to anchor to at all. Predict `(1)` to put it at 2 rather than 3 —
  that is the one list length where the sibling-`car` rule and the parent's-span
  rule disagree, because a one-element list's terminator hangs off the written
  head pair whose span runs through the close.
- **By-offset holds only written datums.** Structural pairs and the zero-width
  terminator are reachable through by-path and absent from the offset index.
  This is what makes the index answer the question a human is asking: in
  `(1 2 3)`, offset 4 — the space between `2` and `3` — resolves to the
  **list**, and so does the closing paren. Index the structural pairs too and
  deepest-wins would return the suffix `(2 3)` for the space and `(3)` for the
  close, which is never what a click meant.

**An abbreviation is written on both halves.** The `quote` symbol the list `'x`
expands to appears nowhere as the word `quote`, but the apostrophe is its text
and it gets the apostrophe's span; the pair the abbreviation creates is written
too, spanning the prefix through its operand. Predict that `'(1 2 3)` is
therefore **selectable as a unit** — if its pair were structural, no cursor
position would resolve to the whole abbreviated form, which is the one gesture a
Scheme editor asks for most.

## What the machine never does

- **Never evaluates.** Nothing is applied, nothing is looked up, no binding
  exists. A source that would loop forever when run is read in one pass.
- **Never recognises a special form.** `define`, `if`, `lambda`, `set!` and
  `cons-stream` are symbols, and a list beginning with one is a list. The
  machine has no table of forms to consult and no place to put one.
- **Never decides code from data.** `'(1 2 3)` becomes the list
  `(quote (1 2 3))` and the machine stops. It attaches no flag saying the inner
  list is quoted, because whether it is _treated_ as data is settled at
  evaluation time, by machinery that knows about shadowing and macros — and a
  flag written here would be a stale answer to a question that had not been
  asked yet.
- **Never expands a user macro.** The four abbreviation prefixes have one fixed
  expansion each and are the complete set. No transformer runs.
- **Never puts a location on a datum.** Spans reach the caller through the two
  projections and through failures, and never as a property on a pair or a field
  on an atom. Two structurally identical datums read from different sources
  compare equal, because the machine leaves nothing on them to differ — and that
  now holds of the whole graph rather than of its spine, because the machine
  builds every part of it. A pair could not carry a location anyway: a pair is
  an array, and `JSON.stringify` and `structuredClone` **disagree** about a
  property set on one — JSON drops it silently, `structuredClone` keeps it
  [measured 2026-09-17] — so such a location would survive `postMessage` and
  vanish under JSON.
- **Never transforms a lexeme into a value.** `42` stays the text `'42'` under
  the kind `'integer'`. The machine classifies, and what the classification is
  worth is decided by whoever evaluates the datum (human ruling 2026-09-17).
- **Never returns a partial reading.** A source with any failure returns
  failures only, even though the machine built and located datums past that
  failure to keep finding more. Those datums exist inside the run and never
  leave it.
- **Never stops at the first problem.** Nothing short-circuits; the only way out
  of either stage is the end of its input.
- **Never lets lexing judge structure.** Lexing cannot tell a balanced source
  from an unbalanced one, by construction, and that is what makes the two-stage
  guarantee above hold rather than being a hope. It is now a separate module —
  but that is **not** mechanical enforcement, and
  [`../lib/README.md` § The admission rule](../lib/README.md#the-admission-rule)
  says so: `import/no-restricted-paths` runs at `error` over six named
  subsystems and `lib` is not one of them. Nothing stops bracket-matching code
  being written inside `scan.ts`; its import set was already `./types.js` alone
  before the move. The constraint is kept by people, and the oracle below is
  what actually catches a violation.
- **Never throws for anything a source did.** Every malformed-source condition
  is a returned value. The one throw left is a malformed _call_ — a source that
  is not a string — which is a fault in the calling program, not in anyone's
  Scheme. There is exactly one, because `read` takes exactly one argument.
- **Never runs foreign code.** There is no injection point and nothing to
  configure, so nothing a caller wrote executes inside a read. This is why the
  result is frozen with no exception: every object in it was built here.
- **Never runs out of stack.** Both stages are iterative and nothing recurses
  over the finished graph — cells and atoms are frozen where they are placed —
  so nesting depth is bounded by memory rather than by a call stack, and there
  is no too-deep failure because there is no depth at which the machine changes
  behavior. The ceilings that exist are a _consumer's_, and they are a shape
  rather than a number: under cons cells a list's length is its object depth, so
  serializing one long list meets whatever recursion ceiling the consumer's
  engine imposes — which moves with the engine, its version, and how deep the
  caller's own stack already is. Predict "low thousands of elements in a single
  list, measure your own", not a constant. The machine reaches no ceiling; a
  consumer serializing its result can.

## Predictions worth making

A holder of this model should be able to answer each of these before running
anything, and each is checkable:

| the source is                                 | the machine answers                                                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `()`                                          | success — one datum, the empty list, which is `null` and is neither a pair nor an atom                                                                                   |
| a lone `42`                                   | success — one datum, `{ k: 'integer', l: '42' }`. **Not the number 42**: the machine says what was written and what kind it is, and stops                                |
| `(1 2 3)`                                     | success — three nested pairs, `[a1, [a2, [a3, null]]]` where each `aN` is `{ k: 'integer', l: 'N' }`; `[0]` is the first atom and `[1][1][0]` the third                  |
| `(1 . (2 3))`                                 | success — `toStrictEqual`-identical to reading `(1 2 3)`; the dot was never a different datum, only a different spelling                                                 |
| `foo` and `"foo"` in one source               | success — two different datums, `{ k: 'symbol', l: 'foo' }` and `{ k: 'string', l: 'foo' }`. Telling them apart is what the kind is for                                  |
| `'(1 2 3)`                                    | success — the **two**-element list `(quote (1 2 3))`. No flag anywhere says the inner list is data, and the synthesized `quote` symbol's span is the apostrophe          |
| `` `(1 ,a ,@b) ``                             | success — nested `quasiquote` / `unquote` / `unquote-splicing` lists, and nothing recording that they were written as prefixes                                           |
| `1` and `1.0`                                 | success — `{ k: 'integer', l: '1' }` and `{ k: 'decimal', l: '1.0' }`. **Different datums**: the machine reports how each was written and decides neither's value        |
| `#\|a (b "c\|#` `(+ 1 2)`                     | success — the block comment vanishes entirely, parens and quote included, and `(+ 1 2)` reads normally                                                                   |
| `#;(a b) c`                                   | success — one datum, `c`. Predict that nothing of `a` or `b` survives the run                                                                                            |
| `#;(a`                                        | REFUSED, `unclosed-list`. Predict that the comment does **not** suppress it — nothing was ever completed to discard                                                      |
| `(12 ' . x)`                                  | REFUSED — one `dangling-prefix` at the `'` and one `misplaced-dot`. Predict the quote does not reach past the dot: never `(12 quote x)`                                  |
| `#; #; . a b`                                 | REFUSED — `dangling-prefix` at the second `#;` and `misplaced-dot`; predict the first `#;` still takes `a`                                                               |
| `(((`                                         | REFUSED with **three** failures, not one, and not one-at-a-time across three calls                                                                                       |
| a 6-deep form missing its last `)`            | REFUSED with **six** `unclosed-list` failures. Predict six, not one — this is the machine's least flattering behavior and it is deliberate                               |
| `"foo (bar`                                   | REFUSED with **one** failure. Predict that the `(` produces nothing: it is string content                                                                                |
| `(foo "bar)`                                  | REFUSED with **two**, and both are real — the string ate the close paren                                                                                                 |
| a source with one bad form and nine good ones | REFUSED, with **no datums and no spans at all**. Predict that the nine good forms do not come back; reading is never partial                                             |
| any datum from a successful read, assigned to | nothing changes, and strict-mode code throws — every object in the result is frozen, with **no** exception anywhere                                                      |
| `(1 2 3)`, at the closing paren's offset      | by-offset gives `$.0`, the **list** — not the suffix `(3)`. Predict the same for the space between `2` and `3`                                                           |
| `'(1 2 3)`, at the apostrophe's offset        | by-offset gives the synthesized `quote` symbol; at any offset inside, the inner list or its parts. The whole abbreviated form is reachable as the enclosing written pair |
| `(1 2 )`, the terminating empty list          | zero-width at the end of `2`, **not** at the close paren — otherwise it would fall outside its own parent's span                                                         |
| `(1)`, the terminating empty list             | zero-width at offset **2**, the end of `1` — not 3, where its parent (the written head pair) ends. The one length at which the two candidate anchors disagree            |
| a source ending in a comment                  | by-offset's last slots are holes, and its length is still the source's. Predict a hole, not a short array                                                                |
| any source at all, twice                      | the same answer. Nothing is cached, nothing accumulates, and no call can change what a later call does                                                                   |

Four more a caller should be able to answer without reading the code:

- **Whether `try`/`catch` is needed around `read` for bad Scheme** (no — every
  source-caused problem is a returned value; a throw there means the call itself
  was malformed).
- **Whether a successfully-read datum can be located in the source** (yes, all
  of them — through by-path, or backwards through by-offset; and none of it is
  stored on the datum).
- **Whether the machine builds anything for code that was commented out** (no —
  a discarded datum is completed and dropped inside the run, and nothing it
  contained reaches a result).
- **Whether the returned value is entirely frozen** (**yes** — every object in
  it was built here and frozen here, with no exception anywhere, and that
  includes the line and column numbers inside a span. Nothing recurses over the
  datum graph to do it, because the graph's depth is the source's; cells and
  atoms are frozen as they are placed, and everything else is frozen to the
  bottom at a depth its own type fixes. A `structuredClone` of the result is
  **not** frozen: cloning allocates new objects and frozen-ness does not travel,
  which is a property of the algorithm rather than of anything this machine
  did).

## Navigation

- [`./README.md`](./README.md) — what the reader is: the ubiquitous language,
  the boundary, the refusal map, the design commitments.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch the implementation is held
  against.
- [`./data-model.md`](./data-model.md) — the data twin: what the shapes this
  machine produces are, once you are holding them.
- [`./types.ts`](./types.ts) — the contract in TypeScript.
- Up: [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
