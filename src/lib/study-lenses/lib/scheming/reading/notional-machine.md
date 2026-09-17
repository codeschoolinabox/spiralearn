<!-- cspell:ignore scheming datums enliven enlivened enlivener enliveners -->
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
modelled. What an enlivener does _inside_ itself is also closed — the machine
models where the call happens and the two ways it can end, not the factory.
**Pedagogy is not decided here.** This document describes what the machine does;
lenses choose what to teach.

## The machine at a glance

The reader is a **two-stage drain machine**. **Scanning** turns the whole source
into tokens; **building** folds tokens into datums and records where each one
came from. **Neither stage ever stops early.** Whatever it meets — a bad
character, a stray close paren, a string with no end — it records what is wrong
and keeps going to the end of its input. Reaching the end is not a success
condition; it is simply what the machine always does. What varies is only what
it has to show once it gets there: a located datum sequence, or a list of
everything that was wrong.

## States and transitions

```mermaid
stateDiagram-v2
    [*] --> Scanning
    Scanning --> Scanning: token recognised<br/>appended with its span
    Scanning --> Scanning: token-abandoning fault<br/>failure recorded, no token emitted;<br/>an unreadable run resumes at the next delimiter,<br/>an unterminated one has consumed the source
    Scanning --> Scanning: in-token fault (invalid escape)<br/>failure recorded, token still emitted,<br/>scan continues inside the token
    Scanning --> Building: end of source<br/>(always — the scan never stops early)
    Building --> Building: atom placed<br/>enlivener called, span recorded
    Building --> Building: frame opened or closed<br/>span recorded
    Building --> Building: structural fault<br/>failure recorded, the frame is<br/>closed or the token discarded
    Building --> Settling: end of tokens<br/>(always)
    Settling --> Read: nothing was recorded
    Settling --> Refused: something was recorded
    Read --> [*]
    Refused --> [*]
```

- **Scanning** decides where each token starts and ends, what kind it is, and
  what span it occupies. It is the only stage that reads characters, and it
  holds **no structural knowledge at all** — it does not match brackets, does
  not know what a datum is, and cannot tell a balanced source from an unbalanced
  one. Line comments and block comments are consumed here and leave nothing
  behind, a block comment scanning to its matching `|#` however deeply nested.
- **A token-abandoning fault** is a token scanning cannot finish or cannot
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
  popping it on a matching close, resolving a dot into an improper tail,
  expanding each abbreviation prefix into its two-element list, discarding the
  datum a datum-comment marker precedes, and calling the enlivener for each
  atom. It reads no characters — every span it records was measured by scanning.
- **A structural fault** is a token building cannot place: a close with no open,
  a close of the wrong kind, a dot where a dot cannot go, a prefix with nothing
  after it, an enlivener that threw, an open frame still on the stack when the
  tokens run out.
- **Settling** is the only place the two failure lists meet. It merges them in
  source order and chooses the arm.
- **Read** is the settled success: the datum sequence, its by-path span record
  and its by-offset index, frozen together.
- **Refused** is the settled failure: a non-empty failure list, frozen, in
  source order. **Every datum built along the way is discarded, and so is every
  span recorded for it.**

## Why the datum comment lives in building, not scanning

`#;` discards **the next datum**, and nothing that reads characters can know
where a datum ends — that would take bracket matching, prefix handling and
nested-`#;` resolution, which is the builder's whole job. So scanning treats
`#;` as what it lexically is: a two-character marker token, recorded and passed
on. Building discards the next datum it **completes**.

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
scanning, a malformed commented-out form would produce a _structural_ judgement
inside the _lexical_ stage.

## Two stages, and why the order is load-bearing

Scanning the whole source _before_ building anything is not an implementation
convenience — it is what makes the failure list trustworthy, and it is visible
from outside:

Read `"foo (bar` — an unterminated string containing an open paren. Scanning
sees one unterminated string token and nothing else; the `(` is string content,
so building is never handed an open delimiter and reports nothing. **One
failure.** A machine that built as it scanned would have opened a frame on that
paren and reported a phantom unclosed list on top of the real problem.

Read `(foo "bar)` — the mirror case. Scanning reaches the `"`, runs to the end
of the source looking for its close, and swallows the `)` as string content. So
the list genuinely is unclosed, and the machine reports **both**
`unterminated-string` and `unclosed-list`. Two failures for one typo — and both
are true.

The rule a caller can hold: **a lexical fault never manufactures a structural
one, and a structural failure alongside a lexical one is real, not an echo.**

## How the machine recovers

Recovery is four fixed rules. There is no repair, no re-reading, and no guessing
at intent — the machine never inserts a delimiter it thinks you meant, and never
backtracks to try a different reading.

- **A stray close is discarded.** A close delimiter with no open frame records
  `unexpected-close` and is dropped. Three of them record three failures.
- **A mismatched close consumes its frame.** `(a]` records **one**
  `delimiter-mismatch` and pops the paren frame anyway, rather than recording a
  mismatch and then an unclosed list for the same typo. This is the one place
  the machine deliberately reports less than it could, and the reason is that
  the second failure would carry no information the first did not.
- **An unclosed open is reported per frame.** When the tokens run out, every
  frame still on the stack records its own `unclosed-list`, at its own open
  delimiter.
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

## Where an enlivener is called, and where it is not

The call happens in **building, at the moment an atom is placed into the datum
being assembled** — not during scanning, and not in a later pass. Three
consequences a caller can predict:

- **Caller code never runs for commented-out text.** A datum a datum comment
  discards is never completed, so its atoms are never placed and no enlivener
  sees them. A throwing enlivener inside `#;(...)` produces nothing at all.
  (This is the same principle the block-comment decision rests on: a comment
  must not be able to generate failures.)
- **Caller code does run on a read that will refuse.** Building cannot know the
  settle will refuse, so enliveners are called for every atom it places, and
  their results are then discarded with everything else. An enlivener with
  observable side effects will have had them. The contract calls an enlivener a
  pure function of a lexeme; nothing enforces it.
- **A throw becomes a structural failure.** `enlivening-failed` joins the
  building stage's list, at that lexeme's span, and building continues to the
  next token. It never escapes `read`, and it never discards the failures
  already found.

## What a failure points at, and what a success points at

Both arms carry spans, and this is the one respect in which a success is as
located as a failure.

A **failure** carries a half-open span — start and end character offsets, plus
line and column for both ends. Most cover a stretch rather than a character: an
unterminated string spans from its opening quote to the end of the source and an
unreadable token spans the whole token — both measured by scanning, which is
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
and a bare JS string standing for a symbol has nowhere to put one at all.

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
  beside an atom. Two structurally identical datums read from different sources
  compare equal, because the machine leaves nothing on them to differ. That
  holds of the spine and of the default enliveners; an injected enlivener owns
  its own leaves, and one that returns a value carrying a position has put
  locations back that the machine had kept off —
  [data-model.md](./data-model.md) § Identity carries the full statement.
- **Never returns a partial reading.** A source with any failure returns
  failures only, even though the machine built and located datums past that
  failure to keep finding more. Those datums exist inside the run and never
  leave it.
- **Never stops at the first problem.** Nothing short-circuits; the only way out
  of either stage is the end of its input.
- **Never lets scanning judge structure.** Scanning cannot tell a balanced
  source from an unbalanced one, by construction, and that is what makes the
  two-stage guarantee above hold rather than being a hope.
- **Never throws for anything a source did.** Every malformed-source condition
  is a returned value, an enlivener's own exception included. The throws left
  are malformed _calls_ — a source that is not a string, an enlivener entry that
  is not a function — which are faults in the calling program, not in anyone's
  Scheme.
- **Never clones or freezes what an enlivener returned.** Every object the
  machine builds is frozen by the machine, at the moment it builds it — there is
  no traversal afterwards, so nothing ever has to decide what to skip. A value
  handed back by a caller's enlivener is left exactly as it arrived, because
  cloning it would destroy the identity `eq?` depends on. The result is frozen
  everywhere **except** at enlivener-produced leaves.
- **Never runs out of stack.** Both stages are iterative and no deep-freeze
  traversal exists, so nesting depth is bounded by memory rather than by a call
  stack, and there is no too-deep failure because there is no depth at which the
  machine changes behavior. The ceilings that exist are a _consumer's_, and they
  are a shape rather than a number: under cons cells a list's length is its
  object depth, so serializing one long list meets whatever recursion ceiling
  the consumer's engine imposes — which moves with the engine, its version, and
  how deep the caller's own stack already is. Predict "low thousands of elements
  in a single list, measure your own", not a constant. The machine reaches no
  ceiling; a consumer serializing its result can.

## Predictions worth making

A holder of this model should be able to answer each of these before running
anything, and each is checkable:

| the source is                                 | the machine answers                                                                                                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `()`                                          | success — one datum, the empty list, which is `null` and is neither a pair nor an atom                                                                                   |
| `(1 2 3)`                                     | success — three nested pairs, `[1, [2, [3, null]]]`; `[0]` is `1` and `[1][1][0]` is `3`                                                                                 |
| `(1 . (2 3))`                                 | success — `toStrictEqual`-identical to reading `(1 2 3)`; the dot was never a different datum, only a different spelling                                                 |
| `foo` and `"foo"` in one source               | success — two different datums: the bare string `'foo'` and the box `{ string: 'foo' }`. Telling them apart is the whole reason the box exists                           |
| `'(1 2 3)`                                    | success — the **two**-element list `(quote (1 2 3))`. No flag anywhere says the inner list is data, and the synthesized `quote` symbol's span is the apostrophe          |
| `` `(1 ,a ,@b) ``                             | success — nested `quasiquote` / `unquote` / `unquote-splicing` lists, and nothing recording that they were written as prefixes                                           |
| `1` and `1.0`                                 | success, and **the same JS value**. Exactness does not survive the default enliveners; an injected numeric tower is where it comes back                                  |
| `#\|a (b "c\|#` `(+ 1 2)`                     | success — the block comment vanishes entirely, parens and quote included, and `(+ 1 2)` reads normally                                                                   |
| `#;(a b) c`                                   | success — one datum, `c`. Predict that `a` and `b` never reach an enlivener                                                                                              |
| `#;(a`                                        | REFUSED, `unclosed-list`. Predict that the comment does **not** suppress it — nothing was ever completed to discard                                                      |
| `(((`                                         | REFUSED with **three** failures, not one, and not one-at-a-time across three calls                                                                                       |
| a 6-deep form missing its last `)`            | REFUSED with **six** `unclosed-list` failures. Predict six, not one — this is the machine's least flattering behavior and it is deliberate                               |
| `"foo (bar`                                   | REFUSED with **one** failure. Predict that the `(` produces nothing: it is string content                                                                                |
| `(foo "bar)`                                  | REFUSED with **two**, and both are real — the string ate the close paren                                                                                                 |
| a source with one bad form and nine good ones | REFUSED, with **no datums and no spans at all**. Predict that the nine good forms do not come back; reading is never partial                                             |
| an enlivener that throws                      | REFUSED with an `enlivening-failed` failure at that lexeme — **not** a thrown exception out of `read`, and **not** a discarded failure list                              |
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
- **Whether a caller's enlivener can run for code that was commented out** (no —
  the discard happens before any atom in it is placed).
- **Whether the returned value is entirely frozen** (no — everywhere except at
  enlivener-produced leaves, which are left as the caller made them).

## Navigation

- [`./README.md`](./README.md) — what the reader is: the ubiquitous language,
  the boundary, the refusal map, the design commitments.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch the implementation is held
  against.
- [`./data-model.md`](./data-model.md) — the data twin: what the shapes this
  machine produces are, once you are holding them.
- [`./types.ts`](./types.ts) — the contract in TypeScript.
- Up: [`../README.md`](../README.md) — the `scheming/` region.
