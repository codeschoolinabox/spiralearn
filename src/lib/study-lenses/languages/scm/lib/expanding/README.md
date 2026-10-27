# expanding

**Scheme expanded by hand, in skimming's shape.** It takes a skimmed program and
rewrites every derived form — `let`, `cond`, `do` and the rest — into the kernel
forms it stands for, the way R7RS writes them out (§ 7.3, § 5.3), keeping the
result in the shape a skim draws as: strings and arrays, one array where a
bracket would be. Beside the tree it publishes where every node came from in the
input, and every form it passed through without expanding.

`(let ((x 1)) (+ x 1))` skims to `[["let",[["x","1"]],["+","x","1"]]]` and
expands to `[[["lambda",["x"],["+","x","1"]],"1"]]` —
`((lambda (x) (+ x 1)) 1)`.

This module does not evaluate anything, does not print, and does not read
characters: its input is a skim and its output is a tree.

## Where this sits

A directory in [`languages/scm/lib/`](../README.md), Scheme's helpers. It
consumes [`../skimming/`](../skimming/README.md)'s element shape — its types
only; a caller skims and hands the result over, `expand(skim(source))`. It knows
no language level: which derived forms may fire is a plain parameter.

[`expand.ts`](./expand.ts) is the one entry point a consumer imports; there is
no barrel file.

## Ubiquitous language

- **form** — one top-level sexp of a skim, as skimming defines it; **head** — a
  branch's first item when it is a leaf. A branch whose first item is a branch,
  or an empty branch, has no head. An empty branch, `()`, is an application of
  nothing: never flagged.
- **kernel form** — a form every expansion ends in, walked by its own shape and
  never rewritten: an application, `quote` / `'`, `lambda`, `if`, `define` of a
  variable, `set!`, `begin` ([`kernel-heads.ts`](./kernel-heads.ts)). An
  **application** is any branch with no head, or whose head is on no list — the
  kernel, the quasiquote heads, the rules' keywords, the unknown keywords.
- **derived form** — a form a rule rewrites into other forms. The **macro set**
  is every rule, by name ([`rule-names.ts`](./rule-names.ts)).
- **rule** — one rewrite, named for its form: `let`, `named-let`, `let*`,
  `letrec`, `letrec*`, `scan-out`, `define-procedure`, `cond`, `case`, `and`,
  `or`, `when`, `unless`, `do`. Each follows R7RS literally — § 7.3's template
  for its form, § 5.3.1 for `define-procedure`, § 5.3.2 for `scan-out`; the
  exact template is in each rule's JSDoc.
- **admitted forms** — the rules allowed to fire in one call, the `forms`
  option; by default the whole macro set. A derived form that is not admitted
  stays as written, and its parts are still walked by their **positions** —
  expression, body, binder, datum — so its binders and clause data are never
  read as code. A form a rule introduces that is not admitted stays as written
  too (`case`'s `let` under `forms: ['case']`). `named-let` is its own name:
  admitting `let` does not admit it. `scan-out` desugars each procedure
  definition it scans itself, whether or not `define-procedure` is admitted, and
  marks what it introduces `scan-out`. When any definition in a body is
  malformed ([`is-definition.ts`](./is-definition.ts)) or headed by an unknown
  keyword, it scans out no definition; each form of the body is still walked,
  and the walk flags that definition alone.
- **body** — the forms after a `lambda`'s formals, a procedure `define`'s
  target, or the bindings of `let`, named `let`, `let*`, `letrec` or `letrec*`:
  definitions first, then at least one expression
  ([`is-body.ts`](./is-body.ts)). Every form that carries a body checks this,
  one level deep, as part of its shape; a definition's own shape is checked
  where the walk meets it. A `(begin …)` holding definitions inside a body is an
  expression, not spliced. `do`'s specs and commands are neither bindings nor a
  body; its rule checks them itself.
- **definition** — in a body, a branch headed `define`, or headed
  `define-syntax`, `define-record-type` or `define-values` — keywords on the
  unknown list, which count as definitions for the order check and are flagged
  where the walk meets them. A `define` is well formed as R7RS § 5.3 writes it —
  a leaf target other than `.` and exactly one expression other than the leaf
  `.`, or a non-empty procedure target its formals check passes and a body —
  decided in one place, [`is-definition.ts`](./is-definition.ts), for the body
  rule, the procedure rule and the kernel walk alike.
- **formals** — a `lambda`'s parameter list: one leaf other than `.`, or a
  branch of leaves with no `.` but, at most, one next-to-last, after at least
  one leaf ([`is-formals.ts`](./is-formals.ts)). A procedure `define` checks its
  whole target, name included, the same way, so `(f . args)` is well formed.
- **bindings** — the list of `(name init)` branches after `let`, named `let`'s
  name, `let*`, `letrec` or `letrec*`; neither the name nor the init may be a
  `.` leaf ([`is-bindings.ts`](./is-bindings.ts)). An empty list, `()`, is well
  formed.
- **unquote level** — inside a quasiquote's template, one at the start, one more
  for each nested quasiquote, one less for each `unquote` or `unquote-splicing`;
  an unquote's operand at level zero is code and is expanded
  ([`quasiquote-heads.ts`](./quasiquote-heads.ts)).
- **expansion** — the whole walk: every admitted derived form rewritten to a
  fixed point before the walk descends into what it became.
- **unknown form** — a form headed by a keyword this module does not expand
  ([`unknown-keywords.ts`](./unknown-keywords.ts)); it passes through verbatim.
- **malformed form** — a known form whose shape its rule does not match
  (`(let x)`, a body with a definition after an expression), a `.` outside
  quoted data anywhere but next-to-last in a formals list, or an unquote outside
  any quasiquote; it passes through verbatim.
- **flag** — the record of one unknown or malformed form: where it is in the
  output and in the input, its head (`null` where it has none), and its reason.
  Flags sit beside the tree.
- **copied node** — a node the source wrote and the expansion kept; **introduced
  node** — a node a rule minted: a keyword, a fresh name, a bracket no source
  wrote.
- **origin** — where a node came from: a copied node's own input path, or an
  introduced node's written form's input path and the rule that minted it.
  **provenance** — every output node's origin, keyed by its output path. It is
  not one-to-one: every node one rewrite introduces shares that rewrite's
  origin, and a copied node can be placed more than once — named `let`'s name, a
  `do` variable, a `letrec` or `letrec*` variable, a leaf `case` key — so
  several output nodes can share an origin.
- **fresh name** — a binder a rule introduces (`or`'s temporary, `do`'s loop): a
  stem plus the smallest suffix whose resulting name occurs neither as any input
  leaf nor in the form being rewritten — the empty suffix first, then `1`, `2`,
  … (`x`, `x1`, …) ([`pick-fresh-names.ts`](./pick-fresh-names.ts)). No stem
  spells an introduced free name (`not`, `memv`, `<undefined>`).
- **refusal** — the answer to a skim with failures: no tree, a deep frozen copy
  of the skim's failures handed back.
- **piece** — internal: one node of a tree being expanded, with its origin —
  copied (a written subtree held whole), built (a branch assembled by the walk)
  or minted (an introduced leaf).

## What it takes and produces (the boundary)

In: a [`SkimResult`](../skimming/types.ts) and, optionally,
`{ forms: RuleName[] }`. Out: an [`ExpandResult`](./types/expand-result.ts):

- **expanded** (`ok: true`) — `tree`, skim-shaped; `provenance`, total over the
  tree, keyed by output path on a null prototype; `flags`, in output-path order.
- **refused** (`ok: false`) — a deep frozen copy of the skim's `failures`: a new
  array of new failure records, each with a new copy of its span, deep-equal to
  the skim's and frozen at every depth, while the skim's own array, failures and
  spans are left as they were; and no tree.

Everything published is frozen and JSON. An expansion copies no span: a consumer
reads `spans[origin.from]` from the skim it passed in. A refusal's failures
carry their spans, copied.

Two deliberate throws, both a `TypeError` for a fault in the calling program,
both checked before any refusal: an argument that is not a skim result of the
element shape — an object whose `ok` is a boolean, whose `failures` is an array
and whose `tree` holds only strings and arrays, a hole (a missing array entry)
being neither — and a `forms` option that is present but not an array, or holds
an entry outside the macro set (a hole counting as one). A `skimCons` result is
refused this way whenever its tree holds a proper list, whose terminator is
`null`; one holding only leaves and dotted pairs passes the guard and is read as
element arrays — a stated limit, since the two shapes cannot be told apart
there.

The published tree shares no array with the input: the projection builds every
branch it publishes, so a caller's unfrozen skim cannot reach into the result.

## Owns vs. excludes

**Owns**: the rewrites and their templates; recognising kernel, derived and
unknown heads; the shape check that decides malformed; quasiquote's unquote
levels (R7RS 4.2.8) — code at level zero is expanded, everything else stays as
written, but for the dotted unquote ([§ Stated limits](#stated-limits)); fresh
names; provenance; refusal.

**Excludes**: evaluating; printing or layout (a drawing's); reading characters;
`syntax-rules` and every keyword on the unknown list; hygiene beyond fresh
binders; stepping one rewrite at a time; repairing a broken skim.

## Rules that hold everywhere

- **Abbreviations stay as typed.** Skimming keeps `'`, `` ` ``, `,` and `,@` as
  the head leaf of a two-item branch, and so does this module: it never rewrites
  them into `quote`, `quasiquote` or `unquote`, and treats the long spellings
  alike. Quoted data is never walked.
- **A rule checks the whole shape before it rewrites** — its body or bodies
  included, one level deep — so a flag always lands on a form the source wrote,
  never on an introduced one.
- **The walk dispatches in one order**: a rule's keyword and shape first (a
  procedure `define` is the rule's, a variable `define` the kernel's) —
  rewritten if admitted, walked by its positions if not; then the quasiquote
  heads; then the kernel; then the unknown keywords; anything else is an
  application.
- **Introduced quotes use the abbreviation** — `case`'s `'(datum …)` is
  `["'", [...]]` — and what the rules introduce is R7RS's own spelling: the
  leaves `<undefined>`, `#t`, `#f`, `not` and `memv`, and `do`'s `(if #f #f)`.
- **Nothing handed in is frozen or mutated.** A function freezes only the values
  it builds; anything it was handed — a skim, options, a piece, an array, an
  origin — is placed or read as it is, never frozen and never mutated.

## Stated limits

- **Keywords are recognised by name in head position, never by scope.** A
  program that rebinds `let`, or names a variable `cond`, is not detected.
- **Introduced free references assume the standard bindings**: `not`, `memv`,
  `<undefined>` — a program that rebinds `not` changes what `unless` means.
- **`<undefined>` is a leaf R7RS's text names and no value**: evaluating it is
  an unbound-variable error, not an unassigned-variable one.
- **One deviation from § 7.3**: `letrec`'s body is wrapped in `(let () …)`, as §
  7.3's own `letrec*` is, so a body holding internal definitions stays well
  formed; with no bindings, `letrec` is `(let () body …)` alone, since the
  template's inner `let` would have no body.
- **The walk recurses.** Input nesting and output nesting — an _n_-clause `cond`
  nests _n_ deep — are bounded by the call stack, and so is the guard: a tree
  that contains itself, which no skim builds, overflows the stack rather than
  throwing the guard's `TypeError`.
- **The dotted unquote stays template.** Inside a quasiquote, an `unquote` or
  `,` leaf in the middle of a list — `(a unquote x)`, which skimming keeps apart
  from `(a . ,x)` — is a leaf like any other, so its neighbour is not expanded
  as code; R7RS § 4.2.8 reads it as `(a . ,x)`.
- **A binder may be any leaf but `.`.** Leaves are never classified, so
  `(let ((1 2)) 1)` passes its shape check.
- **Duplicate binders are not checked**: `(lambda (x x) x)`,
  `(let ((a 1) (a 2)) a)` and two internal definitions of one name — which
  scan-out turns into two `letrec*` bindings of it — are not flagged.
- **A definition outside a body is not checked for its place**: a `define` in an
  expression position, `(+ (define x 1) 2)`, is walked as a definition.

## Testing posture

Pure: one skim in, one frozen value out, nothing injected. Tests build their
inputs with the real [`skim`](../skimming/skim.ts), never a mock, using its
outputs verbatim. `toStrictEqual`, not `toEqual`. Example tests per rule cite
the R7RS step they cover; the properties include capture-freedom and the
identity of a program with nothing to expand.

## What lives here

```text
expanding/
  README.md              ← you are here — the contract and the vocabulary
  DOCS.md                  the architectural sketch and the data flow
  expand.ts                entry point: a skim → an expansion or a refusal
  expand-sexp.ts           the walk: rewrite to a fixed point, then descend
  walk-kernel.ts           kernel forms by their shape
  walk-positions.ts        a derived form that is not admitted, by its positions
  expand-body.ts           a body, with its internal definitions scanned out
  expand-quasiquote.ts     a quasiquoted template, by unquote level
  pick-rule.ts             which rule a form's head and shape select
  rewrite-<form>.ts        one head-selected rule each, thirteen files
  scan-out-defines.ts      the body rule
  rewrite-table.ts         rule name → rewrite
  quasiquote-heads.ts      the quasiquote and unquote heads
  is-body.ts               whether some forms are a body
  is-definition.ts         whether a define is well formed
  is-formals.ts            whether a form is a formals list
  is-bindings.ts           whether a form is a binding list
  pick-fresh-names.ts      fresh names a rule binds
  collect-leaves.ts        the names a fresh name avoids
  items-of.ts              a branch piece's items
  leaf-text-of.ts          a leaf piece's text
  mint-leaf.ts             an introduced leaf
  mint-branch.ts           an assembled branch
  project-pieces.ts        pieces → the published tree, provenance and flags
  rule-names.ts            the macro set
  kernel-heads.ts          the kernel's heads
  unknown-keywords.ts      the keywords left alone
  types/                   the dynamic data, one type per file
```

There is no twin document. `twin-doc: none` is the recorded answer; the machine
story is [§ Execution phases](./DOCS.md#execution-phases).

## Navigation

- Up: [`../README.md`](../README.md) — `languages/scm/lib/`, Scheme's helpers.
- [`./DOCS.md`](./DOCS.md) — the architectural sketch.
- [`../skimming/README.md`](../skimming/README.md) — the input's contract.
