<!-- cspell:ignore scheming lexeme lexemes datums quasiquote unquote splicing -->

# lib/lexing

Characters in, a sequence of **tokens** out — each carrying the span of source
it was measured from — alongside the lexical failures found on the way.

```ts
scan(source: string) => ScanOutcome;
// { tokens: readonly Token[]; failures: readonly SourceFailure[] }
```

Two importable files: `scan.ts`, default-exporting `scan`, and `types.ts`, the
contract both members import. No barrel file.

**This module owns no Scheme stage.** The region's stage list is
`source → read → import → expand → evaluate`, and lexing is on none of it — it
is a **seam inside `read`**, the half that knows characters. `reading/` owns the
`read` stage and always did; what moved here is machinery that stage shares with
a sibling, not the stage itself. `lib/` is not a member, so the region's
non-composition rule — _members do not import each other_ — is untouched:
members import **down** into it rather than across. The region's **admission**
rule is a different matter, and this change set amends it rather than claiming
it survives.

It holds **no structural knowledge**. It does not match delimiters, does not
know what a datum is, and cannot tell a balanced source from an unbalanced one.
That ignorance is not a limitation to be fixed later — it is the property that
makes the seam shareable at all.

## Why this exists, and why it did not exist sooner

The region's standing position is that it mints no shared truth, because "a
shared contract written before its second user is a contract invented rather
than discovered". That position carried its own release condition: **when a
second member arrives, what the two genuinely share becomes discoverable by
comparison.**

A second member arrived — `skimming/`, a projection of Scheme source for views:
flat n-ary arrays for a tree, and, since 2026-09-18, cons cells for a
box-and-pointer diagram. The comparison returned the seven types and one
function `reading/`'s scanner already declares; `skimming/`'s contract imports
two of them today and its fold will need the rest.

**The alternative was to duplicate the scanner, and it was rejected for a
measured reason rather than a DRY reflex.** Two hand-written Scheme lexers would
agree on almost everything and diverge silently at exactly one place: the escape
table below has seven members, six of which coincide with JavaScript's own, and
`\a` does not. An implementation reaching for a native unescape gets six right
by accident and silently decodes alarm to a literal `a`. Only one of the two
copies would have the test that catches it.

## What the split is, and why it falls here

Two members consume this seam, and they diverge the instant structure appears:

- [`reading/`](../../reading/README.md) folds tokens into **datums** — cons
  cells, dotted tails, abbreviation expansion, a datum graph.
- `skimming/` folds the same tokens into a **flat n-ary array** for a tree view
  (`skim`), where a list is a JS array of its elements and there is no improper
  list, or into **cons cells carrying verbatim lexemes** (`skim-cons`), which
  has both.

Those are different structures with different rules, and none is a special case
of another. What they agree on completely is what a token **is**. The seam sits
where the agreement stops.

## Which Scheme

The reference grammar is **R7RS-small**. Seven consequences a caller depends on,
stated rather than left to the grammar:

- **Symbols are case-sensitive.** `Foo` and `foo` are two symbols. (R5RS folded
  case; R7RS does not, and this follows R7RS.)
- **A token ends at whitespace or at one of `(`, `)`, `[`, `]`, `"`, `;`, `|`.**
  Nothing else terminates a symbol, so `a'b` is one symbol named `a'b`, not `a`
  followed by a quoted `b`. `|` is a terminator even though bar-notation is out
  of scope — without it `|foo bar|` would lex as the two ordinary symbols `|foo`
  and `bar|` and quietly succeed instead of refusing.
- **"Whitespace" is a closed set of exactly six characters**: space, `\t`, `\n`,
  `\r`, `\f` and `\v` [read: `scan.ts` `WHITESPACE_CHARACTERS`]. This is part of
  the contract and not an implementation detail, because it is **narrower than
  Unicode and narrower than R7RS**: a no-break space `U+00A0` is not whitespace
  here, so `a\u{00A0}b` is **one** symbol whose lexeme contains the space, while
  `a\fb` is two symbol tokens. A second implementation reaching for a `\s`-class
  regex or `String.prototype.trim` would disagree with this one on every
  non-ASCII space in a source, silently, and only on sources nobody types by
  hand.
- **`#` dispatches.** `#t`, `#f` and `#;` are their own tokens; `#|` opens a
  **block comment**, which is atmosphere and produces no token at all. `#`
  followed by anything else begins an unreadable token that runs to the next
  terminator. This keeps `#x1F`, `#\a` and `#true` as **one** refused token
  each, rather than a bare `#` followed by a stray symbol. It does **not**
  change `#(1 2)`: `(` is a terminator, so that scans as one refusal spanning
  the `#` alone plus the list's own four tokens — **one failure and four
  tokens** at this level, whatever a consumer later reports.
- **A `|` refuses alone, one character** (human ruling 2026-09-16), unlike `#`,
  which runs to the next terminator. `|foo bar|` is therefore two
  `unreadable-token` failures at offsets 0 and 8 and two ordinary symbol tokens,
  `foo` and `bar` — the failure points at the character that is actually
  unreadable rather than swallowing a readable symbol into its span.
- **A token-abandoning fault produces a failure and NO token.** An unreadable
  run, an unterminated string and an unterminated block comment each record a
  failure and contribute nothing to the token sequence, each for its own reason:
  `TokenKind` is a closed ten-member vocabulary with no shape for an unreadable
  run; a string is an all-or-nothing decode that emits only on completion; and a
  block comment emits no token whether or not it terminates, so an unterminated
  one has nothing to suppress. So `#x1F foo` yields `foo` as its **first**
  token, and `a|` is one symbol token plus one `unreadable-token` failure, not
  two tokens. `invalid-escape` is the one lexical fault this does **not**
  describe — see **Lexical fault** in the glossary.
- **The legal string escapes are `\a`, `\b`, `\t`, `\n`, `\r`, `\"` and `\\`**,
  and each decodes to the character R7RS-small names for it: alarm `U+0007`,
  backspace `U+0008`, tab `U+0009`, linefeed `U+000A`, return `U+000D`, the
  quotation mark, and the backslash. The targets are spelled out because six of
  the seven coincide with JavaScript's own escapes and `\a` does not. Every
  other backslash sequence — R7RS's `\xHH;` and its line continuation included —
  is an `invalid-escape` failure. The backslash is then **discarded and the
  escaped character kept verbatim** — `"a\qb"` has the lexeme `aqb` — rather
  than the escape ending the string. A backslash at end-of-source is not an
  escape at all: `"a\` is one `unterminated-string` and no `invalid-escape`.
  **The failure spans the two characters of the escape**, not the string around
  it, and a string holding several bad escapes yields one failure each (human
  ruling 2026-09-16). It is the only fault recorded inside a token that still
  completes, and so the only one whose span is narrower than the thing that
  produced it — pointing at the whole token would make one bad `\q` highlight an
  entire string. Because a string's lexeme is its _decoded_ content, this table
  is part of the contract, not an implementation detail.

## The material — ubiquitous language

**Source** — the raw Scheme text handed in: one `string`, complete. Not a file,
not a port, not a stream.

**Token** — one lexical unit: a kind, a span, and a lexeme. Ten kinds, no
eleventh for a fault — a token-abandoning fault records a failure and emits no
token at all, so there is nothing for one to represent. **Published**, and
reshaping it now means rewriting three test suites rather than two.

**Token kind** — which of ten: `open`, `close`, `symbol`, `integer`, `decimal`,
`string`, `boolean`, `dot`, `abbreviation`, `datum-comment`. `open` and `close`
carry which bracket in their lexeme, which is what lets a consumer tell a
mismatch from an ordinary close. `abbreviation` carries which prefix — `'`,
`` ` ``, `,` or `,@`. `datum-comment` is the bare `#;` marker: where the datum
it discards ends is a structural question this seam cannot answer, so it passes
the marker on.

A consumer's own vocabulary may be a **subset** of these ten — `reading/` builds
atoms from five of them and handles the rest structurally. Nothing here knows or
cares which subset.

**Atmosphere** — everything between tokens that is not itself a token:
whitespace, line comments and block comments. Lisp's own word for the material a
scanner skips, glossed because it is the one term this module's code uses that
its documents otherwise never name. Atmosphere produces nothing — no token, and
no trace in any span.

**Lexeme** — a token's source text with only the delimiters and escapes this
seam itself owns already resolved. For a symbol, integer, decimal or boolean
that is the **verbatim** source text (`1.5`, `foo`, `#t`). For a string it is
the **decoded** content, because escape processing is this seam's own: it must
decode to find the closing quote at all. That asymmetry is the definition, not
an exception to it.

**A consumer wanting verbatim source text slices the source by span instead.**
This is the one place the two members read differently — `reading/` copies the
lexeme onto an atom, `skimming/` never touches it. There is exactly one lexeme
this seam does not produce: the symbol an abbreviation expands to (`quote`,
`quasiquote`, `unquote`, `unquote-splicing`) has no source text and is minted by
a consumer's fold, not here.

**Span** — a half-open range `[start, end)` in offsets, carrying the line and
column of **both** ends so a multi-line region can be underlined to its close.
Positions are **measured once, here, while characters are being read** — nothing
downstream converts an offset into a line and column, and needing to would mean
this seam had been crossed.

**Offset** — a position **in the source** counted in **UTF-16 code units**,
which is what JavaScript's own `length` counts, so a character outside the Basic
Multilingual Plane occupies two offsets. Pinned because a consumer asserting an
index's length against the source's `length` would be quietly falsified by a
code-point count. Line endings: `\n` ends a line, a `\r\n` pair ends one line
rather than two, and a lone `\r` does not end a line.

**Position** — `line` 1-based, `column` 0-based, matching acorn's
`locations: true` output and the convention the shared `lib/` tier already uses.
A **restatement** of an offset, carried so a consumer can render without
re-scanning — never a second identity.

**Failure** — a typed refusal: a cause and a span. A value, never a thrown
exception. It carries no id and no ordinal, because two failures with the same
cause at the same span would be the same failure.

**Cause** — a member of **this tier's** closed refusal vocabulary. Nine members;
see below, because the count is the one thing here that looks wrong until it is
explained.

**Lexical fault** — a fault this seam finds, of two kinds, and the distinction
is mechanical rather than stylistic. A **token-abandoning fault** cannot finish
or cannot classify a token: an unreadable run, an unterminated string, an
unterminated block comment. It records a failure and emits **no** token.
Resumption is NOT uniform across the three, and stating it at class level is the
mistake this sentence exists to avoid: an unreadable run ends at the next token
delimiter and the scan resumes there, while an unterminated string or block
comment has already consumed the source to its end, so there is nothing to
resume into. An **in-token fault** is recorded while a token that still
completes is being read: `invalid-escape` is the only one. The token is emitted
anyway, and the scan continues **inside** that token — to the string's closing
quote — which is what keeps the rest of the string from leaking out to be lexed
as code. Every universal statement about faults in this document is about the
token-abandoning kind unless it names the other.

**Token delimiter** — any character that ends a token: the brackets `(`, `)`,
`[`, `]` plus whitespace, `"`, `;` and `|`. Distinct from a **bracket
delimiter**, which is only the four brackets and is the sense a consumer's
`delimiter-mismatch` means. Where either could be meant, the prose says which.

**Scan outcome** — what `scan` returns: the token sequence and the lexical
failures. Both lists are complete.

## The exported names

`types.ts` exports **seven** types and nothing else; `scan.ts` default-exports
`scan` and nothing else. The glossary above is the authority on what each one
means — this table exists so a type author and a caller are reading the same
word.

| glossary term             | identifier                                   |
| ------------------------- | -------------------------------------------- |
| Position                  | `SourcePosition`                             |
| Span                      | `SourceSpan`                                 |
| Cause                     | `SourceFailureCause`                         |
| Failure                   | `SourceFailure`                              |
| Token kind                | `TokenKind`                                  |
| Token                     | `Token`                                      |
| Scan outcome              | `ScanOutcome`                                |
| Source                    | none — `scan`'s `string` parameter           |
| Lexeme                    | none — a field of `Token`                    |
| Offset                    | none — a `number` field of `SourceSpan`      |
| Atmosphere                | none — it produces nothing to name           |
| Lexical fault             | none — a classification over the cause union |
| Token / bracket delimiter | none — file-local sets inside `scan.ts`      |

**The rename rule: a type is named for what it is ABOUT, never for the stage
that happens to produce it.** `ReadFailure` and `ReadFailureCause` were named
for `read`, and this seam is not `read` — nine causes are shared by two members,
and since 2026-09-18 every one of the nine has a constructor in the region. They
arrive as `SourceFailure` and `SourceFailureCause`, which is this page's own
membership test spelled as an identifier: **a cause is admissible iff it is a
fact about Scheme source text.** `SourceSpan` and `SourcePosition` keep `Source`
for the same reason — it names the text they point into.

**Stripping the prefix outright was the first instinct and was ruled against**
(human ruling 2026-09-17, on AR-1's counter-proposal). `Failure` and
`FailureCause` are the two most generic identifiers available: every other
failure union in this package is prefixed (`LoadFailureCause`,
`GenerationFailureCause` in `local-llm/types.ts`, the module `reading/` names as
its idiom exemplar), a consumer under _import across, no re-exports_ would hold
a bare `Failure` beside its own `ReadResult` or `SkimResult`, and the region
would have **no name left** for the next vocabulary — an evaluator's, when
`evaluate` lands as the region says it will. Two peers had already written the
bare names to disk; one line in each is the whole cost of not shipping them.

Nothing re-exports these. A consumer imports `../lib/lexing/types.js` by path —
there is no barrel file here and none in `reading/`, and a re-export would give
the region two names for one type, which is the exact cost the whole-union
ruling below was made to avoid.

## Homonyms, resolved here rather than in review

- **Symbol** has three senses in reach of this module, and only the first is
  this module's: (1) a **Scheme symbol**, an interned name — `foo`, `+`, `set!`
  — which is what the `symbol` token kind means; (2) the JavaScript `Symbol`
  primitive, which this module **does not use** anywhere; (3) "symbol name"
  meaning a code identifier, which is how the repo's own documentation rules use
  the word. Unqualified, **symbol** here means sense (1). Note that this seam
  emits a `symbol` token for text a reader may later reject — `+inf.0` among
  them — so "is a symbol" at this level is a lexical verdict and not a claim
  that the name is meaningful.
- **Failure** and **refusal** are **one concept, not two**, and both words are
  deliberately in use. The **value** is a failure; the **map** of every
  condition that produces one is the refusal map. Each reads correctly in its
  own place, and neither is a narrower kind of the other. This document uses
  both, so a reader meeting "refusal" after four pages of "failure" is meeting
  the same thing.
- **Prefix** means any of the **five** forms that sit in front of a datum and
  consume it: the four abbreviations `'`, `` ` ``, `,`, `,@`, plus the datum
  comment `#;`. The four abbreviations expand into a list; `#;` discards. **So
  the glossary counts five prefixes and four abbreviations, and those are
  different counts of different things** — a sentence that says "the four
  prefixes" is wrong even though there are four of something. The split runs the
  other way in `TokenKind`, which has one `abbreviation` kind for the four and a
  separate `datum-comment` kind for `#;`, because a token kind answers what was
  read and `dangling-prefix` answers what went wrong.
- **Quote** is avoided entirely, and that is why. It has four senses in reach —
  the `'` abbreviation, the `quote` symbol it expands to, the `(quote x)` list
  that results, and the `"` quotation mark that delimits a string — so the
  failure vocabulary says **dangling prefix**, whichever prefix it was.
- **Delimiter** has two senses and both are load-bearing; they are resolved in
  the glossary above under **Token delimiter**, not repeated here.
- **Position** has two, and they sit in adjacent glossary entries: (1) a **place
  in the source**, which is the sense in **Offset** — "a position in the source
  counted in UTF-16 code units"; (2) a **`SourcePosition`**, the line-and-column
  record, which is the sense in **Position**. The second is a restatement of the
  first, never a second identity, which is why the two entries can define each
  other without either being circular. Where either could be meant, the prose
  says which — and the three words "in the source" in **Offset** are what mark
  sense (1), which is why they are load-bearing rather than filler.

## Nine causes, four of them this seam's

`scan` constructs exactly four: `unterminated-string`, `invalid-escape`,
`unterminated-block-comment` and `unreadable-token`. The other five —
`unclosed-list`, `unexpected-close`, `delimiter-mismatch`, `dangling-prefix` and
`misplaced-dot` — are **structural**, and a consumer's own fold constructs them.

**All nine are defined here, including the five this seam never constructs.**
Owning a vocabulary means owning what its words mean; a member that constructs
`unclosed-list` against a definition kept in its own directory would be the
second name this ruling was made to prevent.

- **`unterminated-string`** — an opening `"` with no closing `"` before the end
  of the source. Spans the whole unclosed run.
- **`invalid-escape`** — a backslash sequence outside `\a \b \t \n \r \" \\`.
  Spans the two characters of the escape. See **Which Scheme** above for the
  full rule; it is the one in-token fault.
- **`unterminated-block-comment`** — a `#|` with no matching `|#`, counting
  nesting, before the end of the source.
- **`unreadable-token`** — a character sequence this seam cannot classify.
  Covers the out-of-scope `#` forms and number-shaped non-numbers, and each bar
  of a bar-notation symbol.
- **`unclosed-list`** — an open delimiter still on the consumer's frame stack
  when the tokens run out. Reported **once per open frame**, so a six-deep form
  missing its last close yields six, every one pointing at a syntactically
  correct open: the count is what the machine knows, not a guess at which one
  was meant. Spans that open delimiter **alone** (human ruling 2026-09-16). The
  ruling's original reason was that the discovering stage reads no characters —
  true of `reading/`'s fold and **false of `skimming/`'s**, which slices the
  source itself. The reason that holds for both is the one this tier publishes:
  **no consumer converts an offset into a line and column**; positions are
  measured once, here, so no fold has a position for the end of the source
  unless a token gave it one.
- **`unexpected-close`** — a close delimiter with no open frame. Recorded and
  discarded; `)))` yields three.
- **`delimiter-mismatch`** — a close of the wrong kind, `(a]` or `[a)`. The
  mismatched close **consumes** the frame, so one typo yields one failure rather
  than a mismatch plus an unclosed list. `delimiter` here is the **bracket**
  sense, never the token sense — see **Token delimiter** in the glossary.
- **`dangling-prefix`** — one of the **five** prefix forms with no datum after
  it — or only a dot where its datum should be (`(a ' . b)`): the four
  abbreviations `'`, `` ` ``, `,`, `,@`, **or the datum comment `#;`**. Five
  prefixes and four abbreviations are different counts of different things, and
  this cause is named for the condition rather than for quote, so a dangling
  `,@` is not reported as a dangling quote and a dangling `#;` is reported at
  all. Note the asymmetry with `TokenKind`, which has an `abbreviation` kind
  covering the four and a separate `datum-comment` kind for `#;`: the token
  vocabulary splits where the failure vocabulary joins, because they answer
  different questions — what did I just read, versus what went wrong.
- **`misplaced-dot`** — a `.` where a dotted tail cannot go: `(a . )`, `(. a)`,
  more than one sexp after the dot (`(a . b c)`), a second dot in one list
  (reported at the second), a dot at top level, or a dot reached while a prefix
  at its own level still waits for its datum (`(a ' . b)` — not `'(a . b)`,
  whose quote waits outside the list). **The definition governs, not the list**
  — `skimming/skim-cons.ts` refuses the third although an earlier spelling of
  this bullet omitted it.

**This tier owns the vocabulary, not every act of using it.** The alternative
was a narrower union of four here and a second union in each member, and it was
ruled against (human ruling 2026-09-17): a consumer holding both members would
then have to merge two failure types to report one list, and the region would
carry two names for `unclosed-list`.

**A cause is admissible iff it is a fact about Scheme source text.** That is the
membership test, and it is what actually holds the nine together — not the
count. A tenth cause joins when a member finds a source condition none of the
nine names, and never to describe something a caller did.

**The producer's range is stated in prose, NOT narrowed in the type** — and the
choice is deliberate rather than an omission. `ScanOutcome.failures` is typed
`readonly SourceFailure[]`, the whole nine [read: `reading/types.ts` at
`71a8866e` — `readonly ReadFailure[]`, all nine, transported unchanged under the
rename; that file no longer declares the type at all]. A narrower list would
need an eighth exported name (`Extract<SourceFailureCause, …>` or a
`LexicalCause` alias) in a module whose entire argument is that **one**
vocabulary beats two, and both consumers would widen it straight back to nine
the moment they merge their own failures in. The sentence a type author cannot
miss is three paragraphs up: **`scan` constructs exactly four.** A consumer
merging lexical and structural failures into one list gets that assignment for
free, because the list is already the union.

One member was used by no consumer at all, and is now used by two.
`misplaced-dot` marks a `.` where a dotted tail cannot go, and a structure with
no improper list has no such position — in `skimming/`'s flat surface `.` is an
ordinary leaf and `(1 2 . 3)` reads as four elements. **That is a fact about a
SHAPE, not about a member.** `skimming/`'s cons surface has a tail slot and
constructs the cause (`skim-cons.ts`), and so does `reading/`'s build stage
(`build.ts`). The member stayed through a period when nothing built it, on the
ground that a cause is a fact about Scheme source text rather than about who
happens to report it; this paragraph used to argue that it should stay anyway,
and now records that the ruling was right.

## The refusal map — this seam's rows

Every "cannot proceed" is a **returned value**. The only **contract** throw is a
malformed call — a source that is not a string — because that is a fault in the
calling program and not a fact about anyone's Scheme. There is exactly one,
because there is exactly one argument. Separately, a defensive assertion throws
if a sub-scanner fails to advance the cursor: it forecloses an infinite loop no
type can express, and trading it for a returned value would trade a test failure
for a hung process.

| source                           | result                                                                                                                              |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| empty, or only atmosphere        | success, no tokens, no failures                                                                                                     |
| `"foo (bar`                      | one `unterminated-string`, and **zero tokens**. The `(` is string content, so no consumer ever sees a phantom open                  |
| `(foo "bar)`                     | one `unterminated-string` — and the two tokens before it still surface. The unclosed list is a consumer's finding, not this seam's  |
| `"a\qb"`                         | one `invalid-escape`, spanning the two characters `\q`. The escape is taken literally and the scan continues to the closing quote   |
| `"a\qb\zc"`                      | **two** `invalid-escape` failures, one per escape, each spanning its own two characters                                             |
| `"a\qb` with no closing quote    | **two** failures, both true: one `unterminated-string` over the whole literal and one `invalid-escape` inside it, found in one pass |
| `#\| a note` with no `\|#`       | one `unterminated-block-comment`                                                                                                    |
| `1.2.3`, `1e`, `#x1F`, `#true`   | one `unreadable-token` each                                                                                                         |
| `\|foo bar\|`                    | **two** `unreadable-token` failures, at offsets 0 and 8, plus the ordinary symbol tokens `foo` and `bar`                            |
| `.5`, `5.`, `+5`, `-.5`, `1e5`   | success — numbers, every one                                                                                                        |
| `...`, `+`, `-`, `->list`, `a'b` | success — each is an ordinary symbol                                                                                                |
| `[1 2]`                          | success — brackets tokenize exactly as parentheses do                                                                               |

Failures arrive in source order, by span start then span end. **No repair,
ever** — no missing delimiter is inserted, no intended one is guessed, and no
source is re-read under a different assumption.

## Scope of the syntax

**Lexed:** parentheses and brackets · symbols · integers · decimals, exponent
notation included (`1e5`, `1.5e-3`, `5.`, `-.5`, `+5`) · strings with the escape
table above · `#t` and `#f` · `;` line comments · `#| ... |#` block comments,
nesting · `#;` datum comments · the dot `.` · the four abbreviations `'`,
`` ` ``, `,` and `,@`.

The dot is on this list as a **token kind**, not as a dotted pair. Whether a
given `.` is a legal dotted tail is structural and belongs to a consumer's fold;
this seam only reports that one is there.

**Not lexed** — each is an `unreadable-token` failure, not a silent acceptance:
character literals `#\a` · radix prefixes (`#x`, `#b`, `#o`, `#d`) · exactness
prefixes (`#e`, `#i`) · the long booleans `#true` / `#false` · rationals (`1/2`,
`+1/2`, `-1/2`) · the **digit-bearing** complex forms (`+2i`, `2+3i`, `1e5i`) ·
symbol bar-notation `|foo bar|`, which refuses as **two** `unreadable-token`
failures, one per bar, because `|` terminates a token and neither bar can begin
a readable one.

**Vectors `#(...)` are a partial refusal, not a whole one.** `(` terminates the
`#`, so `#(1 2)` is **one** `unreadable-token` spanning the bare `#` plus the
list's own **four** ordinary tokens [measured: `scan('#(1 2)')` → 4 tokens, 1
failure]. Whatever a consumer reports for the whole form, at this level the list
is lexed normally.

**One rule decides which out-of-scope numbers refuse and which lex as ordinary
symbols, and it is not the grammar** — it is `NUMBER_START_PATTERN`,
`/^[+-]?\.?\d/` [read: `scan.ts`], which admits an optional sign and an optional
dot before the first digit — so the digit must fall **within the first three
characters**, and nothing but a sign or a dot may precede it [measured:
`scan('-.5')` → one `decimal`, the digit third; `scan('-.a')` → one `symbol`]. A
run that fails the pattern is classified as a word, and a word that is no number
and no reserved form is a `symbol`. So the line falls between forms that carry a
digit early and forms that do not, cutting straight across R7RS's own
categories:

| source                                 | result                      |
| -------------------------------------- | --------------------------- |
| `+inf.0`, `-inf.0`, `+nan.0`, `-nan.0` | **`symbol`, zero failures** |
| `+i`, `-i`                             | **`symbol`, zero failures** |
| `+2i`, `2+3i`, `1e5i`                  | one `unreadable-token`      |
| `1/2`, `+1/2`, `-1/2`                  | one `unreadable-token`      |

[measured: `scan()` on each of the twelve]. **Two claims that stood in
`reading/README.md` § Scope of the syntax are corrected here**, not one: the
infinities and NaNs were listed among the `unreadable-token` refusals, and
"complex numbers" was listed without qualification while `+i` and `-i` are its
two sign-led forms and neither refuses. Neither sentence was ever true of the
scanner. A consumer that wants any of these refused must refuse it itself, and
would be adding a rule rather than restoring one.

## What this seam excludes

- **Bracket structure, in every form.** No bracket matching, no datum, no
  balance. Block comments **do** nest, counted by depth — that is lexical and it
  happens here — but no bracket is ever matched against another. **The oracle
  for this, and it is a named test**: `scan` reports **no structural failure of
  any kind**. `"foo (bar` is one failure and zero tokens; `(foo "bar)` is one
  failure and still surfaces its two preceding tokens. `reading/` is designed to
  report **two** failures for the second source where the first yields one; the
  test that will pin it is `read.test.ts`'s
  `exceptions — the two stages meeting` suite, currently skipped against an
  unimplemented `read` (there is a second suite whose title also begins
  "exceptions", so the full one is cited). That asymmetry is the composition's,
  observable only where a structural cause can be constructed, which is not
  here.
- **Meaning.** Whether a list is a procedure call, a special form, or quoted
  data is a question for a stage that knows what a list is. This one does not.
- **The package's domain.** Inherited from the `lib/` tier's bar: no lifecycle
  payload, no language level, no lens.

## Design commitments

- **`scan` freezes nothing, and that is a published obligation.** No token
  record reaches any member's result, but one consumer outside the shelf
  publishes them: the embodiment module carries `scan`'s tokens in its facts
  ([`../README.md`](../README.md) § One consumer outside this region, by
  ruling), and freezes them itself. And the objects `scan` returns do reach
  every consumer: every span it measured and every failure it recorded travel
  **by reference** into a consumer's projections. Every span and failure `scan`
  returns is **owned and frozen by the caller that made that call**.
  Correspondingly, **nothing here may pool a span or a position, or adjust
  either after measuring it** — a consumer may build new span objects around
  these position objects, so a pooled position survives a correct span rule.

  **Stated per call, not as a shared object.** `read` and `skim` each take a
  `string` and each call `scan` themselves, so two calls produce two disjoint
  object graphs and no span is ever held by both modules at once. What the move
  changed is not sharing but **blast radius**: a pooled or post-adjusted span
  corrupts whichever consumer made the call, and there are now two modules that
  can be the victim where before there was one.

- **Total.** `scan` always reaches the end of its input. A fault is recorded and
  the scan resumes; no fault ever abandons source that is still there. The
  consequence a consumer relies on: **a failure never truncates the token
  sequence.** Both lists that come back are complete, which is what lets a
  consumer report every independent problem rather than one at a time.
- **Linear.** One monotonic cursor: the scan never re-reads source it has
  passed, though a token's characters are walked twice — once to find its
  boundary, once to count the lines it crosses. Lookahead is bounded at two
  characters. No cap on source length and no cap on the failure list.

## What lives here

```text
lib/scheming/lib/lexing/
  README.md        ← you are here — the seam, its contract, and its vocabulary
  DOCS.md            architecture, decisions, and the data flow
  LOSS-LEDGER.md     what the transport moved, reworded or dropped — a burn-down
  types.ts           the contract: token, span, failure
  scan.ts            the seam itself
  tests/             scan.test.ts, against real source strings
```

## Testing posture

One implementation file, one test subject. No I/O, no clock, no randomness, no
shared state and no injected code — a string in, tokens and failures out — so
every behavior is directly unit-testable against real inputs, with nothing
mocked and nothing to inject. Inline test data only, no shared fixtures.

The suite owns the escape table, the comment forms, number and symbol lexing,
token spans, and lexical recovery. It is also the oracle for the structural
ignorance above: remove that property and a named test fails.

## Navigation

- Up: [`../README.md`](../README.md) — the shared machinery under `scheming/`.
- Region: [`../../README.md`](../../README.md) — `scheming/` and its admission
  rule.
- Architecture and decisions: [`./DOCS.md`](./DOCS.md).
- What the transport moved, reworded or dropped:
  [`./LOSS-LEDGER.md`](./LOSS-LEDGER.md) — a burn-down; whoever empties it
  deletes it, and removes the two references above with it.
- Consumers: [`reading/`](../../reading/README.md) folds these tokens into
  datums; [`skimming/`](../../skimming/README.md) folds them into a flat n-ary
  array or into cons cells.
