# Twin documents

What Phase 0 step 0.2 produces when the twin ask names a model
([the skill's § 0.2](./SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)):
the `twin-doc` value that records which twins are owed, where each twin lives,
what it is named, and what each kind holds.

## The twin-doc value

`twin-doc` names **which model this work owes a written account of**. Values:

| Kind            | Values                                   |
| --------------- | ---------------------------------------- |
| software work   | `machine` · `user` · `data` · **`none`** |
| curriculum work | `learner` · `teacher` · **`none`**       |

**The value is settled by asking — the twin ask, at Phase 0 step 0.2**. The
question, both of its branches, which values each kind of work is offered, what
silence means, and where the answer is recorded are stated once, in
[the `phase-0` skill § 0.2](./SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)'s
twin ask — not restated here, so the two cannot drift apart.

**A value may name more than one model, written as a `+` list in the canonical
order — `machine + user + data` for software work, `learner + teacher` for
curriculum work**. `both` is **retired from new records** and survives only as
the historical value it was: in a commit body written before 2026-09-01 it means
the two documents that kind of work named, which is unambiguous there because
the row had exactly two members when it was written. Its meaning is kept on the
naming table's own row in
[§ Where twins live and what they are named](#where-twins-live-and-what-they-are-named),
which is where a reader who lands on a historical `both` goes to decode it.

**Flatten before you grep, and match the value token, never the full list.** A
list is longer than the quantifier it replaces, and the settings line wraps (a
long one is hard-wrapped in the body) — so a break falling inside a list defeats
both `twin-doc: machine + user` and the line-anchored `twin-doc:.*machine`, and
it defeats them worst for whichever value sits last in canonical order. The
wrap-immune form puts the record separator **before** each commit, so flattening
yields one line per commit with its SHA attached, and anchors the match on the
settings line's own prefix so the pattern cannot wander into prose:

```bash
git log --all --format='%x00%H %B' | tr '\n' ' ' | tr -s ' ' | tr '\0' '\n' \
  | grep -E 'work: [a-z]+ (-|·) twin-doc: [a-z+ ]*machine'
```

The canonical order stays append-only, and it is _the_ order and not _an_ order
— two renderings of one set would defeat the grep this retirement exists to buy.

**`data` is a software value only.** The curriculum row **gains no new value** —
whether a curriculum unit owes a data model is unruled, and no curriculum unit
has yet been owed a twin. It does lose `both`, because the list grammar is
grammar and applies to both kinds; its canonical order is given above so that a
curriculum unit owing two twins has a form to record, which retiring the
quantifier without one would have taken away.

**What the axis can admit is stated rather than left implicit.** "Model … of"
admits anything nameable, so without a stop the axis drifts toward a value per
artifact. The stop: **a value is admitted where a module owes a written account
that must precede its own contract, and no 0.1 or 0.3 artifact can carry it at
the size it needs.** Both halves are required, and the second is what the `data`
row argues in [§ The data twin](#the-data-twin). The `user` row argues something
different — its name and its menu — which is itself the point: each value earns
its row on its own ground. Note also what `twin-doc` is not: this is a
**documentation** axis, and `twin` is its inherited name, not a claim on
`spiralearn/frogramming-and-vibetoading/ontology.md` § 4's predict-and-twin
stance — which is the same point the blockquote closing this section already
makes from the other direction.

**The curriculum row is defined, and no curriculum unit has yet been owed a
twin** ([§ Unnamed values, and the default](#unnamed-values-and-the-default)
measures it). Phase 0's artifacts are a module `README.md`, its types, a
`DOCS.md` sketch where one is owed and a test suite, none of which a curriculum
document has. How curriculum work reaches the twin ask is therefore an open
seam; the values above are what it is offered when it does.

> **Declaring a `twin-doc` names which model is owed a document. It never
> asserts that the author holds that twin.** The taught term for producing the
> artifact of a practice without the stance behind it is
> _ceremony-without-twin_, and it is a failure symptom. No `twin-doc` value is
> evidence of twinning, and neither is any dial's setting.

## Where twins live and what they are named

**Twin documents live beside the module's other DDD artifacts, and are named
after the twin they hold**. A twin sits in the module directory next to
`README.md` — and `DOCS.md` where one is owed — not in a separate tree, not
under a docs root.

| `twin-doc`           | The artifact it names                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `machine`            | a notional-machine document, `.md` beside the README — under a language directory, a lens on the language's canon (the rule below) |
| `data`               | a data-model document, **data-model.md**, beside the README — or, below the size threshold, a section inside the README; see below |
| `user`               | a ux directory beside the README — see below                                                                                       |
| `learner`, `teacher` | **unnamed** — no instance has ever been owed                                                                                       |
| `both`               | **historical** — retired 2026-09-01; the two documents that kind of work named                                                     |
| `none`               | nothing; the recorded answer discharges 0.2                                                                                        |

## The machine twin

**Notional machines under a language directory: canon, lens, projection**. A
language's own `notional-machine.md`, at `languages/<id>/`, is the **canon** —
one model of the language's machine, and the only one. Every module below it is
"implied to have the same nm as their parent lang dir unless they specify
otherwise in a nm.md": a module without a `notional-machine.md` of its own
inherits the canon, and the canon is what its `machine` twin names; a module
that holds one _is_ specifying otherwise, and its document is a **lens** on the
canon — "re-interpretive, subtractive" — never a second source of truth about
the machine. A level's notional machine is a **projection**: "they only provide
a filter on static code for the orchestrator to gate. they truly define
sub-languages not different languages". A kind contract's notional machine
(`contracts/evaluators/notional-machine.md`) models the kind, not a language,
and stands outside this rule. A language's canon is its language's Phase 0 to
author, never a transport's to concatenate; until it is written, a module
without its own document has nothing to inherit (not yet ruled —
[HUMANS.md § Governance rationale › phase-0](../../../HUMANS.md#phase-0)).

## The user twin

**The user twin is a directory, and which documents it holds is the module's own
call**. It is a conventionally-named sub-directory sitting beside the module's
README, like every other twin.

**Its name is ux.** **A user twin is named for the concern its menu serves, not
for the thing it models**, which is where this row and the machine row part
company: a notional-machine document names what it models because it is one
document about one thing, and a directory holding a menu cannot.

What goes inside is a **menu, not a fixture**. Which items exist is decided per
module and justified where that module documents itself; **the menu below names
what each item models and when it is owed, and nothing on it is required**.

| item                 | what it models                                           | owed when the module's risk is…                                   |
| -------------------- | -------------------------------------------------------- | ----------------------------------------------------------------- |
| **personas**         | who arrives, and what they already believe               | serving readers who differ in what they can already do            |
| **user journeys**    | one person's path through a session, in order            | **pacing** — sequence, what a wrong turn earns, when help appears |
| **wireframes**       | the interface met at each state, not the person          | **arrangement** — panels, controls, what sits beside what         |
| **user stories**     | one capability, with Given/When/Then acceptance criteria | a capability whose done-ness is arguable                          |
| **story sequencing** | which capability must exist before which                 | a build whose increments are not obviously ordered                |

**Naming the menu is not pinning it.** A surface whose risk is pacing owes a
journey, one whose risk is arrangement owes wire-frames, a module may owe both,
and a module may owe something not listed — the row that fits nothing here is a
reason to add a row (its ruling recorded in the commit body that adds it, its
reason in
[HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale)),
not a reason to force one of these.

**Two reference shapes, answering different questions.** For a finished twin,
`src/lib/study-lenses/languages/js/lenses/spellme/ux/` — `user-journeys.md` over
five journeys and `wireframes.md` over five states. For the **form** of personas
and stories, which `spellme` did not need, this org's own curriculum carries the
templates it teaches: `0-zakey/0-planning-and-collaborating/06-user-personas.md`
(Bio / Needs-Goals / Frustrations / Scenario) and `07-backlog.md` (_"As a [type
of user] I want to [do something] so that [I achieve some goal]"_,
Given/When/Then, bucketed Must / Should / Could). **Prefer the curriculum's
forms to inventing house ones** where the module's audience is taught them — a
twin in a private vocabulary is one more thing between the module and the people
it models.

## The data twin

**The data twin is one document, named for what it models**. Where the machine
twin models what does the processing, the data twin models what is processed —
the plumbing, and the negative-space shape the water takes. A module may owe
both; neither is nested in the other, and this row therefore follows the machine
row's formula rather than the user row's.

**Why it is not a `## Data model` section in `DOCS.md` — gate position.**
`DOCS.md` is written at step 0.3, alongside the types, so a section there can
only describe them. A twin is written at 0.2, before the types, and reviewed
beside the README as the account the types must answer to
([checklist 1](../adversarial-review/checklists.md#1-readme-and-twins)), so it
constrains them. Identity, residency and lifetime are decisions that belong
before a contract locks, not after.

**Why it is not a section in the README either — volume and separability, not
gate position.** The README also sits before the types, at 0.1, so gate position
alone does not choose between them and it is not claimed to. Two other things
do. A data model large enough to constrain the types is large enough to
unbalance a README whose job is to explain the module in plain language — the
same reason the machine twin is a document rather than a README section, and the
machine twins now run from 116 to 840 lines. And a separate document is
separately reviewable, separately staleable, and separately citable from the
prose that introduces the module. **Below that size the separate document is not
owed and a README section is right — the value is still recorded**, because what
the value names is the account, not the file it happens to live in. The
threshold is a judgement and no number is pinned; the machine twins' floor of
116 lines is the usable marker, against a section case of 33 [measured
2026-09-01 against **committed** state, since the working tree may carry a
peer's edits — for the floor, `git ls-files | grep 'notional-machine.md' | while
read f; do git show HEAD:$f | wc -l; done | sort -n | head -1`; for the section
case, the span between its heading and the next `##` — `grep -n '^## '` on
`src/lib/study-lenses/languages/js/lib/questioning/README.md` gives 407 and 440.
The obvious awk range form is wrong here and returns 1, because its end pattern
also matches its start line]. That section case is worth reading before
deciding: `git grep -n 'Ownership boundary'` finds holder-ownership, a shared
coordinate system and a between-calls lifetime rule, carried in a README and
reaching the review exactly as a twin would.

**Where the machine twin ends and the data twin begins — the split matters more
than any other boundary here, because the two documents sit side by side**. A
machine twin already models entities, not merely run phases:
`git grep -n '^### Bindings'` finds a machine twin giving each binding a scope
it lives in, a `'tdz' | 'initialized' | 'dead'` status, and a declare-to-dead
lifecycle, beneath a containment model that distinguishes direct containment
from reference. Identity, ownership, lifetime and temporal invariants, all of
them, in a notional-machine document. **The line is whose data it is.** A
machine twin models the entities the modelled machine holds as part of being
that machine — the language's bindings, scopes and realms are furniture of the
machine a reader must predict. A data twin models the shapes **this module
itself** produces, holds and hands on: what crosses its boundary, what lives in
its own holders, and what a consumer receives.

**Where the module _is_ the machine, "whose" does not decide, and the tie-break
is what a reader needs the shape for**. This is not the edge case but the common
one: only the language-level machine twins model something other than their own
module, and in `lib/engine` the handle, the item stream and the time budget are
each simultaneously furniture of the modelled machine and a shape the module
hands on. So: if a reader needs the shape to **predict what the machine will
do**, it is machine-twin material — which is what a machine twin's
`## Predictions worth making` section is usually for. **That heading is where
the test tends to be written down, not a precondition for applying it**: seven
of the ten machine twins carry it, and the designated first instance is not
among them, yet the test still decides its central object below [measured
2026-09-01: `git grep -ln 'Predictions worth making' -- '*notional-machine.md' |
wc -l` → 7, against `git ls-files | grep -c 'notional-machine.md'` → 10; these
counts move, so re-measure rather than quoting them]. If a reader needs it to
**hold the value correctly once received** — who owns it now, how long it lives,
whether it is ground or recomputable, what makes two of them the same — it is
data-twin material, **even though this module produced it**. The designated
first instance turns on exactly this: its machine twin already says its
published sequence is "derived from the channels plus the source, never by
scanning again", which is a prediction about the machine; that sequence's
holders and lifetime are not, and they are what its data twin is for.

**What the data twin owns, stated against the artifacts that overlap it.** The
types carry one shape's structure; a `## Data flow` diagram carries the route,
its nodes shapes and its edges transformations. For the module's own shapes, the
data twin carries what neither can state: what makes two values **the same**
value; which holder **owns** each shape, where the data-flow rules make holders
deliberately invisible; each shape's **lifetime**, its creation and destruction
conditions; which shapes are **ground truth** and which are recomputable cache;
the invariants binding two separately-held values **at the same instant**; and
**non-persistence stated positively** — this shape is never written down, it
exists only between here and there. The last of those is why the row exists at
all: a shape that is only generated or transformed looks identical to a
persisted one in every other artifact.

**One boundary rule, because the two names are one word apart.** A
`## Data flow` section is the route; the data twin is the water. The flow draws
each shape as a node and each transformation as an edge, and **a statement that
fits in a node label or an edge label belongs in the flow** — where no DOCS is
owed, in the JSDoc of the stub that makes the shape. What the twin adds about a
node it cannot draw — who holds that shape, how long, what makes two of them the
same, and whether it is ground or cache — belongs here.

**Deliberately unrepresentable states are not this document's alone.** The types
are the enforcement mechanism and stay authoritative for the illegal states a
union can foreclose. The data twin names the ones the type system **cannot**
reach — temporal ("this must never outlive that") and cross-holder ("these two
must never disagree") — and records which reachable-illegal states were left
representable, and why.

**No format is pinned and no menu is named.** What the document owns is fixed
above; which sections it uses is the module's own call, justified where that
module documents itself. Revisit when a second module owes one, and record the
ruling in the commit body and its reason in
[HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale). For
the shape of this material as the repo writes it today,
`git grep -n 'State residency'` finds the closest thing there is.

**`data`, not `state` — the synonym is dispatched here rather than left
standing**. The axis value is `data`, because _state_ names a subset: what a
holder currently holds. This row also covers shapes produced and handed straight
on without ever being held, which is the non-persistence case it exists for. A
module that titles a section of its data twin `## State residency` is using the
narrower word correctly; the value stays `data`, and step 0.1's synonym rule is
discharged by saying which is which rather than by picking one and hoping.

**Why this row is named while `learner` and `teacher` stay unnamed, when all
three have zero instances**. The row is a **precondition** of its first instance
in a way a menu is not: without the value, the twin ask at 0.2 has nothing to
offer and the commit body nothing to record, so the first data model could not
be written at all. `learner` and `teacher` have no pending instance, so naming
their documents would be invention rather than precondition. That is the test —
not that someone intends to write one.

**`embody` is the designated first instance** — the data core of the
study-lenses region, whose model is derived from learner needs intersected with
the ECMAScript specification and the Acorn / ESLint tooling models.
`orchestrate` is the next candidate, and its transport is gated on its own next
Phase-0 reshape, under a loss ledger then rather than now.

## Unnamed values, and the default

**`learner` and `teacher` stay parked, deliberately.** Neither has ever been
owed [measured 2026-10-04:
`git log --all --format='%x00%H %B' | tr '\n' ' ' | tr -s ' ' | tr '\0' '\n' | grep -E 'work: [a-z]+ (-|·) twin-doc: [a-z+ ]*(learner|teacher)'`
→ no output]. Naming a document nobody has written yet is how a convention gets
invented ahead of its use. **Name each one when the first is owed, and record
its ruling in the commit body and its reason in
[HUMANS.md § Governance rationale](../../../HUMANS.md#governance-rationale).**

**No README block is owed at `twin-doc: none`**: the recorded answer to the twin
ask discharges step 0.2
([§ 0.2](./SKILL.md#02-the-twin--and-the-twin-ask-that-settles-whether-one-is-owed)),
and nothing is written into the README for it.
