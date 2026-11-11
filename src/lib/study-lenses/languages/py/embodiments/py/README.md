# py (embodiment module) — initial draft

**Status: draft, pre-implementation.** This document states the module's
intended shape against the current embodiment spine contract
([`../../../../embody/README.md`](../../../../embody/README.md)) and records
what is still open. Nothing here is a "human ruling" — those get made and cited
once a decision is actually taken; this draft exists to give the first such
decisions something concrete to react to.

## What this module is

The Python embodiment module: the passive object under this directory that
answers _what is true about a Python program_, for every consumer that opts in
against it (lenses, evaluators, language levels). It is one embodiment module
among possibly several for the `py` language — the spine's join contract is
built for exactly that plurality (multiple modules per language, chosen by
applicability, a fence, or a session choice), so nothing about this module's
existence forecloses a second Python embodiment later if a learning goal needs a
different reading of the same source (see [§ Open questions](#open-questions)).

Per the spine, this module owns: its `id`, `label`, static `phases`, optional
`goals`, a snippet-only `applicability`, a `build` that returns a frozen
`{ barringEdge, facts }`, and a `guard` that recognizes its own `facts`. It owns
nothing about pedagogy, rendering, or evaluation — those are a level's, the
orchestrator's, and an evaluator's, respectively.

## Why static-only is plausible for Python

The blocking question going in was whether Python's line-by-line execution model
even permits a static embodiment the way JavaScript's does. It does: CPython
compiles an entire source file to an AST, then to bytecode, before executing
anything — a syntax error anywhere in the file (including inside a function body
that is never called) is raised at that compile step, not when execution reaches
it. Scope classification (Python's LEGB rule — local / enclosing / global /
builtin) is also decided statically, by the compiler, from each function's own
assignments; it is _binding existence at runtime_ that stays dynamic
(`NameError` / `UnboundLocalError`), not the scope structure itself.

That gives this module the same shape as JavaScript's static pipeline:

1. tokenize the source
2. parse the tokens to an AST
3. entwine source, tokens, and AST into one navigable graph
4. statically resolve names against Python's LEGB rule
5. hand off to an evaluator for anything execution-shaped

The one genuinely dynamic case — source text passed to `exec()`/`eval()`, not
known until that call runs — parallels JavaScript's `Function()` constructor and
dynamic `import()`: a real edge, but not evidence against a static pipeline for
the source the learner actually wrote.

## Phases

The spine reserves `source` for the orchestrator; a module's own `phases` are
its own vocabulary. JavaScript's are `tokens · ast · environment · evaluation` —
generic engineering terms. Per discussion, this module's names should draw on
the Python Language Reference's own vocabulary instead of borrowing
JavaScript's, where the spec has a term to borrow. Entwining is not a phase (in
JS or here) — it is a derived property indexing the facts, not a place a learner
stops:

| name (proposed) | label (proposed)   | Python Language Reference source                                                                                                       |
| --------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`        | Lexical Analysis   | ch. 2, "Lexical analysis"                                                                                                              |
| `ast`           | Syntax Tree        | no dedicated spec chapter — grammar lives in ch. 6–8; `ast` is the `ast` stdlib module's own name, kept for lack of a better spec term |
| `binding`       | Naming and Binding | ch. 4 §4.2, "Naming and binding" — the LEGB mechanism, more precise than JS's "environment"                                            |
| `evaluation`    | Execution          | ch. 4, "Execution model" (umbrella term; ch. 6 §6.1 covers expression evaluation order specifically)                                   |

Two of these are not yet settled and should be treated as open going into
whatever review gate this module passes through next:

- **`ast`** has no clean spec-native name. Keeping the JS-borrowed name is the
  path of least resistance, not a spec-derived choice — worth flagging rather
  than silently inheriting.
- **`binding`** vs. keeping `environment` — `binding` is the more accurate term
  to the spec, but every consumer that currently reasons in terms of "the
  environment phase" (level docs, lens gates, glossary entries, if any are
  written expecting this module) would need to reason in Python's terms instead.
  That is likely correct for a Python-native module, but the naming choice
  should be made once, deliberately, not drift in from this draft.

## Facts (draft)

Mirroring the stages above, `facts` is expected to carry — tagged
success/failure per stage, per the spine's stage-cause contract:

- **tokens** — the token stream Python's own tokenizer produces (`tokenize`
  module vocabulary: `NAME`, `OP`, `NEWLINE`, `INDENT`/`DEDENT`, etc. — Python's
  lexical structure is indentation-sensitive, which has no JS analogue and will
  need its own stage-cause vocabulary for e.g. a `TabError`/`IndentationError`).
- **ast** — the parse tree. Python's own `ast` module is the natural reference
  shape (`ast.parse(source)` produces exactly this), analogous to acorn's role
  for the JS module.
- **entwined** — the source⇄tree binding, decided (see next section): the stage
  tying source text, token stream, and AST into one navigable graph.
- **binding** — the static LEGB scope structure: for each name, its
  classification (local / enclosing / global / builtin) per enclosing function,
  and — distinctly from JS — whether a name requires an explicit `global` or
  `nonlocal` declaration to be written from a nested scope. This stage is where
  the pedagogically load-bearing content sits (see
  [§ Pedagogical grounding](#pedagogical-grounding)).
- **evaluation** — not derived here; this module carries no execution handles,
  per the spine ("Not owned — evaluator knowledge"). An evaluator for Python
  (`run` / `intercept` / a future `trace`, mirroring the JS evaluators' tiers)
  is a separate, later region.

## Entwining — decided

This module has entwinement. Python's `ast` nodes already carry
`lineno`/`col_offset`/`end_lineno`/`end_col_offset` natively (unlike ESTree
nodes, which carry none), but those fields only answer "where does this node
sit" — a lens still needs the reverse and lateral directions entwining provides
for JS: offset → deepest node, node → its owned tokens, a token's stream
neighbors, and one shared identity (`byPath`) a consumer can persist and compare
across renders. Native position fields are a head start on building the binding,
not a substitute for it. This module derives its own entwined stage the way the
JS module does — tying source text, token stream, and AST into one navigable
graph — with the design work still open being how the containment rule adapts to
Python's grammar (indentation tokens, implicit line joins inside brackets,
multi-line strings), not whether to build it at all.

## Pedagogical grounding

The LEGB stage is not just a port of JS's environment stage for completeness —
Python has a set of static-binding-driven confusions and intentional-use
patterns with no direct JS equivalent, which is the actual argument for why this
stage matters on its own terms:

- **`UnboundLocalError` from whole-function static classification** — a name
  assigned anywhere in a function is local for the entire function body, so a
  read before that assignment fails even though it looks like it should reach an
  outer scope.
- **`count += 1` inside a closure fails without `nonlocal`** — the single most
  common closure-authoring trap, same root cause as above.
- **Late-binding closures in loops** — `[lambda: i for i in range(3)]` all
  return `2`, because `i` resolves by lookup at call time, not by value at
  closure-creation time.
- **Loop variables leak; comprehension variables don't** — an asymmetry with no
  signal in the syntax itself.
- **Assigning to a global without `global` silently shadows** — no error,
  divergent state discovered later, not at the mistake's site.

These are strong candidates for predict-then-run lenses once a Python language
level exists to consume this module's `binding` facts, mirroring how `jej/`
consumes the JS module's `environment` facts today.

## Boundary (draft)

**In** — a snippet (source text; `lang: 'py'`) and, if this module ever declares
goals, the resolved goal.

**Out** — the frozen `{ barringEdge, facts }` envelope; `facts` opened only
through this module's `guard`.

**Depends on** — undecided. The JS module depends on one shared `lib/`
tokenizing leaf; whether Python gets an analogous shared leaf (e.g. wrapping a
`tokenize`-equivalent) or embeds its own is an implementation choice for
`DOCS.md`, not this document.

**Not owned** — per the spine, identical to every module: rendering, roster
composition, language-level pedagogy, evaluator knowledge, and (for this module
specifically, until decided otherwise) any execution-time semantics —
`exec`/`eval`, C-level interpreter internals, and library/FFI calls (e.g. numpy)
are all out of scope for a static embodiment and belong, if modeled at all, to a
Python evaluator's own `notional-machine.md` — which is free to black-box them
the same way the JS evaluators' docs black-box V8's engine internals.

## Open questions

Carried forward from discussion, for whoever picks this module up next:

1. Does Python warrant a _second_ embodiment module (a different `id` under this
   same `languages/py/embodiments/` directory) for a different learning goal, or
   does one level-blind module suffice with the tiering handled entirely in a
   future `python-levels/` sibling to `jej/`? Nothing explored so far argues for
   a second module — the static pipeline is uniform regardless of goal — but the
   refactor this module is being built under exists specifically to keep that
   door open.
2. `ast` phase naming — accept the JS-borrowed name, or find a better
   spec-native term.
3. `environment` → `binding` rename — decide once, apply everywhere this
   module's facts are consumed.
4. How the entwining containment rule adapts to Python's grammar — indentation
   tokens, implicit line joins inside brackets, and multi-line strings all have
   no JS equivalent and need their own containment treatment.
5. Indentation-sensitivity's own stage-cause vocabulary (`IndentationError`,
   `TabError`) — these have no JS parse-error analogue and need their own
   `framing` design.

## What lives here (planned)

| File                  | Audience       | What it is                                  |
| --------------------- | -------------- | ------------------------------------------- |
| `README.md` (this)    | contributors   | domain model + open questions — draft       |
| `DOCS.md`             | developers     | architectural sketch + decisions, once made |
| `notional-machine.md` | contributors   | the machine twin, once written              |
| `data-model.md`       | contributors   | the data twin, once written                 |
| `types.ts`            | every consumer | the keystone contracts, once written        |

## Navigation

- Spine: [`../../../../embody/README.md`](../../../../embody/README.md) — the
  contract this module is held to.
- Sibling module for reference:
  [`../../../js/embodiments/js/README.md`](../../../js/embodiments/js/README.md)
  — note its internals (per-embody accessibility derivation, lens gating and
  attaching inside the module) predate the spine's current courier-model
  contract and should not be copied uncritically; its _content_ model (facts
  stages, failure-as-data) is the useful reference, its _internal plumbing_ is
  not necessarily this module's target shape.
