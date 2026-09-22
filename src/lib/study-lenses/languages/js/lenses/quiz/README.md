# quiz

The `quiz` lens — a **click an element, answer for it, get graded** exercise
over the frozen embodiment, for the `source` phase. The program is drawn once,
read-only and **un-colorized**, and every syntax element in it is clickable.
Clicking one opens the question or questions that element carries; answering one
is graded against ground truth the machine derived, and the answer is met with
an explanation in the notional machine's own vocabulary.

Complement of the open register the `socratize` lens surfaces, and the
difference is who judges: **socratize asks what a human reads; quiz asks what a
machine grades.** Every question here carries its own answer key, so the loop
closes immediately and without a reader.

## Why this lens exists

A learner who can read a program cannot necessarily say what any one piece of it
_is_. The Block Model's text-surface and execution dimensions name that gap at
the atom, block and relation levels — what kind of element is this, what does
this name do here, where was it declared, what does this keyword mean — and each
of those has an answer a machine can derive rather than a teacher's opinion.
This lens turns the program itself into the question surface: there is no
separate worksheet, because the code **is** the worksheet.

Two things make the answers trustworthy, and neither is this lens's doing. The
language level excludes the constructs that would make the answers guesses — no
functions, no `var`, no classes — so scope, temporal dead zone and
creation-phase questions are statically decidable rather than probable. And the
questions are generated from facts the embodiment already published, so no
answer key was authored by hand and none can drift from the program it
describes.

**What the learner earns is shown on the program, not in a score.** Answering
correctly accrues mastery for the _concept group_ the question belongs to, and
every element carrying that group is redrawn — so mastery earned on one
occurrence of a variable shows on all of them. That is the point of grouping
rather than counting: the surface reports understanding of a concept, and never
a tally of clicks.

## What it reads

Everything it draws comes from the embodiment's facts and from two engines that
read them. It derives no fact of its own.

The program's **syntax elements** come from
[`lib/classifying`](../../lib/classifying/README.md), which turns the source,
the token stream and the syntax tree into one classified element per source
token — its category, its role, and its `[start, end)` span. Those spans **are**
this lens's clickable anchors.

The **questions** come from
[`lib/questioning/quizzing`](../../lib/questioning/quizzing/README.md), which
takes the same facts plus that classified stream and returns auto-gradable
questions, each carrying its own answer key, its concept group, and the
explanation to surface. The same module grades a learner's answer.

⚠ **The classified stream is projected from the facts, and this lens parses
nothing.** The narrowing is one line at the boundary — the classifier's own
contract names it: "A consumer holding an `Embodiment` projects these from its
facts (`facts.source.value`, `facts.tokens.value.tokens`, `facts.ast.value`);
the narrowing is the caller's one-line boundary" [read:
[`../../lib/classifying/types.ts`](../../lib/classifying/types.ts), the
`ClassifyInput` doc]. There is one reading of the program and every consumer
shares it.

**"Derives no fact" is not "derives nothing."** This lens derives a **mastery
state** from the verdicts it has seen and a **decoration projection** from that
state. The line being held is that no element, no question and no answer key is
decided here.

## The lens object

The module's default export is a frozen `Lens` per
[`../../../../contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts):

- `name: 'quiz'` · `phase: 'source'` — the **pedagogical target**, not a
  statement about which facts are read. This lens consumes the syntax tree, and
  what it teaches understanding of is the program's text surface: _what is this
  piece, and what does it do here_ is a question asked at the code's surface. A
  lens with no declared phase is panel-excluded and mounts only by explicit
  request, which is not what this lens wants.
- `label: 'answer for each element'` — what a learner reads where this lens is
  offered. It names the whole loop in the learner's own terms and carries no
  contract vocabulary; `name` is machine vocabulary and no surface may draw it.
  ⚠ _element_ means something narrower here than in the `spellme` family — see
  [§ Glossary — lens terms](#glossary--lens-terms).
- `main` — the React component: `<div data-lens="quiz">`, the read-only
  un-colorized program, the question panel, and the verdict region.
- `applicability(facts)` — **the facts assemble, the level admits this snippet
  type, and the level reports no finding.** Three conditions, not two.
- `config(overrides?)` — present. See [§ Configuration](#configuration).
- `recommend` — **absent.** This lens proposes no next study step; the optional
  field is omitted rather than implemented as an empty result.

### The gate, and why it costs what it costs

The gate is the **whole** refusal channel. A lens whose applicability is false
is never offered, so `main` carries no refusal arm and there is no
unserviceable-program notice anywhere in this contract [read:
[`../../../../contracts/lenses/README.md`](../../../../contracts/lenses/README.md)
§ Totality].

That places the whole admission decision here, and admission has three
conditions that fail for different reasons:

| facts assemble | type admitted | level reports | served? | what it is                                                 |
| -------------- | ------------- | ------------- | ------- | ---------------------------------------------------------- |
| yes            | yes           | nothing       | **yes** | a program this lens can ask trustworthy questions about    |
| yes            | yes           | a finding     | no      | outside the level — the answers would be confidently wrong |
| yes            | **no**        | —             | no      | read under a snippet type the level does not describe      |
| no             | —             | —             | no      | a stage the projection needs did not complete              |

⚠ **The snippet-type row is easy to lose and is not optional.** Level admission
is a **two-axis** judgment and consulting the level's findings is only one axis:
the level also names which snippet types it describes at all, and the host's own
marking checks that axis **before** it looks at any finding. This level admits
**modules only** — its models describe strict-mode semantics natively, and a
program read as a **script** has sloppy-mode semantics and puts its top-level
names on the global scope rather than a module scope. Those are precisely the
facts the declaration-site, usage and binding questions read. So a script-typed
program with otherwise level-legal syntax would produce **zero findings and
confidently wrong answers** — the exact failure the second row exists to
prevent, arriving through a door the second row does not cover.

**The fourth row names one condition, not a parse failure.** The projection the
level consults needs four stages to have completed, and only two of them are the
parse; the other two are the syntax-tree index and the scope analysis. A failure
in any of them is embody's own machinery reporting at its own site, never a
property of the program — so the lens declines silently rather than reporting a
defect it did not cause.

The second row is the load-bearing one, and it is why this gate consults a
language level at all. The questions' ground truth — which binding a name
resolves to, whether it is in its temporal dead zone, what the creation phase
did — is statically decidable **only** because the level excludes functions,
`var` and classes. A program that parses but steps outside the level would
produce questions that are confidently wrong, which is worse than no questions.
Refusing at the gate dissolves that at the lens boundary, and is why the shared
question generators stay level-blind: they must never be narrowed to compensate
for a consumer that failed to gate.

⚠ **This gate is more expensive than the kind's rule contemplates, and the
exception is deliberate** (human ruling 2026-09-10). The region's contract says
"Applicability is synchronous and budgeted to the Facts it reads — no
derived-model construction inside a gate" [read:
[`../../../../contracts/lenses/README.md`](../../../../contracts/lenses/README.md)
§ Rules every lens obeys], and consulting the level walks the whole syntax tree.
The exception is granted rather than worked around because **admission to the
level is a whole-tree property**: a single disallowed construct anywhere makes
every answer on the program untrustworthy, so there is no cheaper predicate that
answers the same question. What is bounded instead is the frequency — the host
asks each lens once per settled program — and the known cost, stated rather than
optimized away, is that the level is consulted twice per settled program in a
session that also lints against it. [§ Future direction](#future-direction)
names the shape a shared answer would take.

**The decline is silent** — no logging, no side effect of any kind. This
function is pure and synchronous over the facts alone.

**How it reaches a learner: `quiz` belongs on the built-in roster**, which is
what every default mount offers. ⚠ Registration itself is a **Phase-2
obligation**: a lens with no working `main` cannot be put on a roster a learner
meets. `quiz` is **not** injected anywhere in the meantime — injected **and**
registered puts one name on the roster twice and joining throws on the
collision.

## Configuration

One key is declared, and it is **documented rather than consumed**.

```ts
categories?: ReadonlyArray<Category>;
```

It is an **allow-list**: the element categories that stay clickable. It is
declared now, ahead of its consumer, because the question generator has a
matching **concern** upstream — a declared, oracle-pinned no-op filter with a
`categories` field of its own [read:
[`../../lib/questioning/quizzing/types.ts`](../../lib/questioning/quizzing/types.ts),
the `QuizFilter` doc — "Declared, not yet consumed … the no-op is
oracle-pinned"] — and this lens is the recorded holder of the lens-side half.

⚠ **It is the projection of that field, not the same field, and the two do not
line up in either shape or default.** Both differences are permanent, and
writing them down is the point of declaring the key at all:

- **Shape.** Upstream is a record keyed by category. This kind's configuration
  admits primitives and primitive arrays only, so a lens **cannot** carry that
  shape — the array is the serializable projection of it, permanently.
- **Default, and they are opposite.** Upstream is **deny-shaped**: a key present
  and false excludes that category, and a **missing key still passes**. This key
  is **allow-shaped**: naming a category is what keeps it. So a naive
  translation — turning each named category into one true key — produces a
  filter that excludes **nothing**, because every category the learner did not
  name is still passing upstream.

⚠ **And a third mismatch, cheap now and expensive later.** The upstream field is
matched against an element whose own categories are **plural and
primary-first**. Whether naming a category keeps an element on its **primary**
category or on **any** of them is unstated at both ends, and nothing forces the
question until something consumes the key.

**So the mapping is itself the unbuilt contract event**: an allow-list becomes
per-key booleans over the **closed** category set, with everything unnamed set
false. The increment that consumes this key settles both ends, and neither end
can be changed alone.

⚠ It is typed to the closed category union rather than to bare strings, so a
misspelled category is a compile error rather than a silently ineffective
filter. The union is string literals throughout, so the key stays within what
this kind's configuration admits.

Every value is a primitive or an array of primitives, as the kind requires; a
nested object is forbidden.

**The configuration is open-shaped, and the factory preserves what it does not
know.** Declaring a key documents what this lens reads; it does not narrow what
the record may carry. Keys this lens has no use for **today** pass through the
factory unchanged rather than being dropped — the record the factory receives is
already this lens's own slice of the cascade, so anything unfamiliar in it was
addressed to this lens by someone, and a factory that discarded it would be
answering a configuration nobody wrote. The declared key is the read surface,
never the accepted one.

## UI structure

```text
<div data-lens="quiz">
  <main data-quiz-editor data-quiz-phase="anchor|answer">
                                  — the program, read-only and un-colorized
    every syntax element is a focus target, in source order, behind a
    SINGLE stop; focus moves between them from there. Activating the
    focused element picks it in anchor phase and stages it while armed —
    the same span a click resolves to
    .cm-quiz-anchor-hit           — the picked element; suppressed while armed
    .cm-quiz-progress-N           — channel 1: accrual density, N of four
    .cm-quiz-wrong                — channel 2: the outstanding mark
    .cm-quiz-pending              — the staged selection, while armed
  <aside data-quiz-panel>         — the picked element's questions; absent
                                    until an element is picked
    <div data-quiz-tablist role="tablist">   — present wherever selecting is
                                    something the learner still has to do
      <button data-quiz-tab="<id>" role="tab" aria-selected="true|false">
                                  — an answer-neutral label: a bare index
    — the ACTIVE tab's body, by its own gesture:
      panel gesture:  <button data-quiz-option="<id>">      — one per choice
      code gesture:   <button data-quiz-confirm>            — grades the staged;
                                    HOW MANY are staged is in its text content
                      <button data-quiz-cancel>             — returns to anchor
    <div data-quiz-verdict="correct|incorrect|malformed" aria-live="polite">
                                  — the ACTIVE question's verdict, and the only
                                    region on this surface that announces
</div>
```

`data-lens="quiz"` on the root is the region invariant. The `data-quiz-*`
attributes and the `.cm-quiz-*` decoration classes are harness selectors and CSS
hooks; renaming any is a contract change.

**Selectors bind to attributes, never to label text.**

⚠ **Throughout these documents a _click_ stands for any activation of an element
— by pointer or by keyboard — which this section contracts. Where the two
differ, it is said.** The shorthand is declared once here rather than qualified
at every occurrence, because it appears dozens of times and a qualifier at each
would bury the places the difference is real.

**Every syntax element is reachable without a pointer** (human ruling
2026-09-10). Picking is the only way into this lens — there is no question a
learner can reach without first choosing an element — and answering a
code-gesture question is a second act of the same kind. A surface where both are
a click at a coordinate is a surface a learner who cannot use a pointer cannot
begin.

⚠ **It is contracted here rather than deferred to a stylesheet, because it is
not a styling question.** Focusability and an activation that resolves to a span
are structure; adding them to a DOM contract after the fact is a change across
this section, the sketch and the component's tests. **What is deliberately _not_
contracted is what focus looks like**, which is an arrangement question a
running surface answers — [the twin leaves it open](./ux/wireframes.md).

**Two things fall on the structure side of that line and are therefore
contracted too**, because an implementer cannot derive either and would have to
invent one:

- **The program is one stop, not one per element.** Focus enters the program
  once and moves between elements from there. A program of even two short lines
  carries a dozen elements and a real one carries hundreds; a learner who must
  pass through every element of a program to reach the panel beyond it has been
  given a worse surface than the pointer one, not an equal one.
- **Focus moves between elements once inside the program, and enters on the
  picked element** — or on the first, where nothing is picked. ⚠ **The entry
  element matters because of the rule two sections down**: while the program is
  armed, activating is staging rather than picking, so a learner arriving by
  keyboard must land somewhere they can predict. Entering on the element the
  question is about is that place. **The key bindings themselves are
  deliberately not contracted** — which keys move focus is an arrangement
  question a running surface answers, and naming them here would freeze a choice
  no one has tested.
- **A focused element announces that it is a target, and what has become of
  it.** The decoration channels are style and are invisible to assistive
  technology, so whether an element is picked, staged or carries earned mastery
  must reach a learner some other way. ⚠ **This is the same reasoning the
  verdict region already got** — a live region is only worth what its text
  content says — and it was not run here until the design review asked for it.

The elements are already an ordered sequence with boundaries, which is what
makes this cheap: **the two anchor resolutions are independent of how the offset
arrived.** A pointer and a keyboard produce the same span and everything
downstream is unchanged — the same independence § Future direction relies on for
a surface drawn without an editor.

**The staged count rides the Confirm control's own text content**, and that is
contract rather than copy: it is the only place the size of a staged selection
is readable, and a surface that graded an unknown number of spans on one press
would be asking the learner to count boxes.

**The verdict region is a live region and it carries text.** ⚠ The pairing is
the point: the family already has one recorded instance of a live region
contracted with no text content, which therefore announces nothing. This one
holds the explanation, so a learner who cannot see the panel is still told the
outcome. **The mastery change is not announced** — the propagating marks have no
live region, which is a real gap and is
[the twin's own item 8](./ux/user-journeys.md).

**Display content renders as framework-escaped text, never
`dangerouslySetInnerHTML`.** This is a rule about untrusted text, not tidiness:
prompts, option text and explanations are **built from the learner's own
source** — a question about a variable names that variable — so the learner's
program is an input to the strings this surface draws. The program itself
renders through the editor's own document model rather than as markup. ⚠ **The
one change that would reintroduce the hazard is the span-rendered surface** §
Future direction keeps open, because drawing one span per element means the
lens, not the editor, places the learner's characters.

⚠ **There is no fallback notice, and its absence is the gate's doing.** A
program this lens cannot serve never reaches `main`, so there is no
unserviceable state to draw and no `role="alert"` in this contract. A reader
arriving from the prior architecture will find one there; it was a second copy
of the gate rendered as a surface, and the greenfield contract has exactly one
gate.

**Tab labels are answer-neutral, and that is load-bearing rather than minimal.**
A tab labelled with its own prompt — or with a verb naming its gesture — leaks
the answer to a co-anchored question about what kind of element this is. A bare
index says only that there is more than one question here.

**The verdict is held per question, not per pick.** Switching tabs must never
show one question's verdict under another's prompt, and that requirement is the
sole reason the verdicts are keyed at all.

**`data-quiz-phase` reflects the active tab and is not stored.** It reads
`anchor` when a click in the program re-picks, and `answer` when a click in the
program **is** the answer. [§ Interaction contract](#interaction-contract) says
how it moves.

**Four decoration channels can land on one element at once**, and they are
separated on four independent axes for exactly that reason: the picked element's
is a background, accrual is underline density, the outstanding mark is an
overline, and the staged selection is a box outline — never `text-decoration`,
which the first two have already spent. Both mastery channels draw with the
inherited colour and neither relies on hue, so a learner with colour-vision
deficiency reads both.

## The un-colorized program

**The program is drawn with no syntax highlighting, and that is a ruling rather
than an omission** (human ruling 2026-09-10, R-4a). The editor carries no
language mode, no theme and no highlight extension. The lens's own decorations
are the only visual signal on the surface, and syntax colour would compete with
all four of them for the same attention — on a surface whose entire content is
what those four channels say.

It matches the ruling already standing for the open register's lens, so a
learner moving between the two faces of one program meets one drawing convention
rather than two.

⚠ **This property is carried by this document and a running surface, and
deliberately not by a test.** A test environment never runs the editor's
highlight pass, so asserting the absence of highlight classes there would pass
whether or not the property held — false confidence, which is worse than no
assertion. The read-only property **is** pinned, and those pins survive
colorization: a future decision to colorize would meet no failing test, and must
consult this section instead.

## Interaction contract

The lens has **two phases**, and neither is stored: the phase is **the active
question's own gesture**. A question answered in the panel leaves the program in
anchor phase; a question answered by clicking in the program arms it.

1. **Pick.** A click in the program resolves to a source offset, then to the
   element whose `[start, end)` span contains it. That element is marked, and
   the panel opens with **every** question anchored at that span, as
   answer-neutral tabs. A click that lands on no element clears the pick.

   ⚠ **The span is half-open, and the boundary rule is not a detail.** A click
   exactly on an element's end offset belongs to the **next** element, or to
   whitespace — `start ≤ offset < end`. The half-open **convention** is
   inherited; comparing against it is this lens's own resolution and is pinned
   here.

   ⚠ **What makes that resolution single-valued is that the elements do not
   overlap — and that property is inherited AND unpinned.** The drops that
   produce it, the end-of-program marker and every zero-width element, are
   asserted upstream; non-overlap itself is asserted nowhere. So it is a
   precondition this lens rests on and no test defends, which is why it is
   written down here rather than assumed.

2. **Anchor phase** — the active question is answered in the panel, or none is
   selected. A click in the program **re-picks**. Choosing an option grades it
   immediately, and the verdict appears for that question alone. **The answer
   key is never echoed** — the explanation comes from the verdict, and where the
   lens reveals a correct answer it reveals it from the question it already
   holds.

3. **Answer phase** — the active question is answered by clicking in the
   program, and has not been answered yet. **Selecting that tab arms the
   program**, on the tab selection itself and with no click in the program. A
   click in the program is now the answer rather than a re-pick: it **stages** a
   span, and a visible **Confirm** grades what is staged.

   The two code gestures share this one substrate and differ only in how a click
   stages: the single-target gesture keeps one slot, so a click replaces what is
   staged; the exhaustive gesture keeps a set, so a click toggles membership on
   exact span equality. Grading is the same exact set-equality either way, which
   is precisely **why** the toggle compares whole spans — a toggle-set equals
   the target set if and only if exactly the targets were toggled, so adjacent
   but unequal spans are distinct members and toggling twice is doing nothing.

   ⚠ **A click on nothing while armed is a no-op** — it neither grades nor
   exits. **Every armed state has a visible way back**, and a graded question
   disarms on its own.

   ⚠ **Staging and grading are separate acts, and that separation is a safety
   property rather than an extra step.** A moment before arming, a click in this
   same program merely picked an element. If an answering click graded on
   contact, one stray click would become a graded answer — and a wrong one sets
   an outstanding mark against the learner — on a surface where the identical
   gesture had just been consequence-free. Staging makes a stray click
   recoverable and makes submission deliberate, which is why both code gestures
   share one substrate instead of the single-target one grading immediately.

4. **Re-answering.** A panel question re-grades on a fresh choice within the
   same pick. A code-gesture question is **finished for that pick** once graded,
   and re-picking the element is the retry. There is no in-place retry control,
   and its absence is deliberate: staging is already the deliberation step.

### The editor never arms itself

The default active tab is the **first panel question in the bundle** — found by
scanning the whole bundle, never by taking the first tab — and where a bundle
carries no panel question, **no tab is selected at all**.

⚠ **This is what makes arming an act rather than an accident.** Arming is what
turns a click in the program from a re-pick into a graded answer, and a default
that happened to land on a code-gesture question would arm the program the
moment a learner picked an element — on a surface where, a moment earlier, the
same click merely picked. The rule is stated as a **property of this lens** and
not as a consequence of the order questions arrive in, so it survives any change
to that order.

⚠ **Which leaves a state this contract must answer and the prior architecture
did not: a pick whose questions are all code-gesture ones.** No tab is selected
on arrival, so there is no active question — and a panel drawn around the active
question would render **nothing**, leaving the learner an element that appears
to carry no questions at all.

**So the tab list belongs to the pick rather than to the active question, and it
is present wherever selecting is something the learner still has to do.** Two
conditions, and the rule is one sentence rather than a count:

- **more than one question** — there is always a choice to make; or
- **exactly one, and its tab is not selected on arrival** — the choice is
  whether to select it, and the tab is the only thing that can offer that.

**Only one case draws no tab list: a single question whose tab is selected on
arrival** — the common one, a lone panel question, where a tab would be a
control with nothing to decide. ⚠ Stating this as an arity rule is what got it
wrong: "absent above one question" reads as a tidiness rule about counts, and it
silently strands the **one-unselected-question** case, which is precisely the
state this paragraph exists to close. Both are unreachable today, because the
category question fires on every element — which is exactly why they have to be
contracted rather than left to a registry's current behaviour.

### The reset matrix

All learner state is per-mount and disposable: nothing is written down, and
nothing survives the lens closing.

| what happens                   | what clears                                        | what survives             |
| ------------------------------ | -------------------------------------------------- | ------------------------- |
| a new program                  | everything                                         | nothing                   |
| picking a different element    | the verdicts, the staged selection, the active tab | **the mastery**           |
| switching tabs within one pick | the staged selection                               | the verdicts, the mastery |

The split is principled rather than incidental. A **verdict** is feedback on one
attempt; **mastery** is the record of what has been understood, and it is what
the program is redrawn from — so it has to outlive the pick that earned it, or
the surface would forget every correct answer the moment the learner looked
somewhere else.

## What the panel admits

The question generator runs its whole registry, so what comes back is a mixed
stream: several question forms, across several answer gestures, and **more than
one of them at the same span is the norm rather than the exception**. On
`let x = 1; x;` the reference to `x` carries a category question and a usage
question answered in the panel **and** a declaration-site question answered by
clicking — three questions, two gestures, one element.

**The panel admits by gesture, never by form.** A form allowlist would have to
enumerate a registry that grows, and would silently drop any newly registered
form; admitting by gesture accepts a new form of a gesture already handled and
excludes an unhandled gesture by construction.

⚠ **And admission tests a question rather than narrowing the set it keeps.** The
admitted questions stay the **whole** heterogeneous kind — a bundle is
`[panel, panel, code]` and the panel dispatches across it — so narrowing at
admission to one gesture's shape would only force a re-widening at the panel
that has to render all of them. The discriminant every consumer already
dispatches on is the gesture, and admission is the one place that must **not**
consume it.

Two of the five gestures the question vocabulary names are not admitted, and
neither is refused — **no generator emits them**: the line-click gesture is
graded but never generated, and the multi-select panel gesture is named but not
built.

⚠ **A wrong-shaped answer is unreachable in normal play, and that is a property
of where answers are built.** Each gesture's answer is constructed **inside its
own narrowed branch**, carrying that question's own gesture plus the learner's
input verbatim. So the answer's gesture always equals the question's, and the
grader's mismatch arm is never reached. An answer built once, before the branch,
would type-check against the wrong shape and could send a mismatch — the one
path to a malformed verdict in normal play, and to wrongly marking a learner.
This is a rule about construction, not about which tab was rendered.

## Glossary — lens terms

The package glossary owns the shared meanings;
[`lib/classifying`](../../lib/classifying/README.md) owns _category_ and _role_,
and [`lib/questioning`](../../lib/questioning/README.md) owns _register_,
_question_, _verdict_ and the Block Model vocabulary. These are this lens's own.

⚠ **Six words in this module's neighbourhood are homonyms, and all six are
resolved here rather than left to collide.**

- **_armed_** — reserved for **the program**: a click in it is now an answer
  rather than a pick. It is never said of a tab; a tab is **selected**. ⚠ **The
  two invert in the ordinary case**, which is why the word is rationed: the
  default selected tab is a panel question, and selecting a panel question is
  exactly what leaves the program **un**armed. So "a tab is armed" would mean
  the opposite of what a reader carrying the program sense expects, on the one
  word that carries this lens's whole safety property.

- **_element_** — here, a **syntax element**: one classified token, which is
  what this lens makes clickable. ⚠ The `spellme` family uses the same word,
  hundreds of times, for an **input element** — the specification's own reading,
  which tiles the source exactly and therefore includes whitespace, line breaks
  and comment runs. **The two are different partitions of one program**, and on
  the same source they give different counts and different boundaries: this
  lens's elements have gaps between them, and that family's do not. A learner
  meets both words on the same program at different lifecycle phases. This
  document writes _syntax element_ wherever the distinction could bite, and the
  lens's own label is the one place it appears unqualified.
- **_phase_** — two senses, one document. The **lifecycle phase** is what this
  lens declares (`source`): which phase of the machine's work it teaches
  understanding of. This lens's own **interaction phase** is `anchor` or
  `answer`, and it is what `data-quiz-phase` carries. The prose above says
  _lifecycle phase_ wherever the first is meant and never the bare word.
- **_gate_** — here it means `applicability` alone: whether the lens is offered.
  It is never a learner-facing rule, as it is in the `spellme` family, and this
  lens has nothing of that sort.
- **_cell_** — every question carries the Block Model cells it probes, on the
  question register's axis. ⚠ The recommender's axis of the same name is a
  **different, non-isomorphic** partition, and it does not exist in this tree at
  all. This lens displays the first and produces none of the second. See
  [`../../lib/questioning/README.md`](../../lib/questioning/README.md) §
  Glossary for the forward guard.
- **_verdict_** — here, the outcome of grading one answer. ⚠ The orchestrator
  carries a differently-shaped verdict for a program's standing against a
  language level. This document never means that one.

And this lens's own:

- **anchor** — a clickable syntax element, held as its `[start, end)` span.
  Every classified element is one. ⚠ **Resolving an anchor is two steps, not
  one**, and the pair is the reason both exist: one resolves a click's offset to
  the element containing it, and drives the marking; the other resolves that
  element's span to the questions anchored there, and drives the panel. They are
  distinct because one span routinely carries several questions.
- **the pick** — the element a learner most recently clicked in anchor phase,
  and **the scope almost everything on this surface lives in**. A verdict, a
  staged selection and an active tab all belong to one pick and die with it; the
  mastery is the one thing that does not. When this document says _within one
  pick_ or _the pick's other verdicts_, this is the unit it means. There is no
  pick on a fresh mount, and a click that lands on no element ends the current
  one.
- **the panel** — the region beside the program holding the picked element's
  questions: the tab list wherever there is still something to select, the
  active question's prompt and its answering controls, and the verdict. It is
  **absent rather than empty** wherever it has nothing to show — which is both
  when nothing is picked **and** when what is picked carries no questions at
  all. ⚠ That second case needs saying now that the panel belongs to the pick:
  under the older rule it answered itself, because no questions meant no active
  question meant no panel. It is this lens's own word — the question family
  upstream has no panel, because it has no surface.
- **the bundle** — every question anchored at the picked span, in the order the
  generator emitted them. Heterogeneous by nature: several forms, several
  gestures, one element.
- **the active question** — the one whose tab is selected. Its gesture **is**
  the interaction phase; there is no second place that fact is written down.
- **gesture** — how a question is answered: in the panel by choosing, or in the
  program by clicking one span or by selecting a set of them and confirming. ⚠
  Distinct from **form**, which is which generator produced a question — a finer
  axis this lens never dispatches on.
- **the staged selection** — the spans a learner has clicked for the active
  code-gesture question, before confirming. Empty in anchor phase.
- **concept group** — the axis mastery accrues on, carried by every question as
  a namespaced key. Questions sharing a group are the same idea asked at
  different places, and mastery is a property of the **group**, never of one
  question or one element — which is what lets one correct answer redraw every
  element that carries it.
- **mastery — two channels.** Per group, and two orthogonal channels so neither
  depends on hue: **accrual**, which rises with correct answers and never falls,
  and **the outstanding mark**, which is set by a wrong answer and cleared only
  by getting that group right again.

  ⚠ **Accrual is monotonic, and that is a pedagogical position rather than an
  implementation convenience.** A wrong answer records that something is
  outstanding; it does not confiscate what was already understood. The curve is
  a **0-to-1 accrual** — ruled at the prior architecture's Phase-0 human gate
  (2026-06-28), over a consecutive-correct counter and over a
  threshold-to-unlock. Four correct answers saturate a group, and the four
  reachable levels are exactly the four the accrual density draws.

- **earned credit** — answering a "sameness" question correctly — _click every
  occurrence of this variable_ — credits **one step to every group that question
  names**, not only its own. ⚠ **The asymmetry is deliberate**: a peer group
  gains accrual only, and a peer's outstanding mark is cleared solely by
  answering that peer's own question. A wrong answer credits nothing and marks
  only its own group. Credit is paid in group keys and never in question
  identities, which is what lets it survive a re-keying.
- **malformed** — a verdict meaning the answer could not be read against the
  question: a wiring defect, never a wrong learner. ⚠ **Mastery does not move on
  one, in either direction.** A defect in this lens must not cost a learner what
  they have earned, and that no-penalty rule is pinned across two test files
  rather than one.
- **decline** — `applicability` answering false, so the lens is never offered.
  Nothing about a decline is visible here, because in that state this lens is
  not drawn.

## Edge cases

- **An empty program — served**, and the reason is the gate's shape rather than
  neutrality. Zero elements, so nothing is clickable and no panel ever opens.
  Declining it would route a perfectly well-formed program to the phase's
  empty-station copy, which is the right destination for one that **cannot** be
  served and a lie about one that merely has nothing in it. A learner who clears
  the editor and watches the lens vanish learns something false about their
  program.
- **A program of only whitespace, or only comments** — the same case, and it is
  the one the phrase "empty program" hides: it also yields zero syntax elements
  while plainly not looking empty to the learner reading it. Served, for the
  same reason.
- **A program read as a script** — **declined at the gate.** The level describes
  module semantics only, and this lens's questions read exactly the facts that
  differ. See
  [§ The gate, and why it costs what it costs](#the-gate-and-why-it-costs-what-it-costs).
- **A program that parses but steps outside the level** — **declined at the
  gate**, and therefore never drawn. See
  [§ The gate, and why it costs what it costs](#the-gate-and-why-it-costs-what-it-costs).
- **A program that does not parse** — declined at the gate for a different
  reason, and the learner meets the phase's own empty-station copy, which
  belongs to the orchestrator.
- **A click that lands on no element** — whitespace, or past the end of a line.
  In anchor phase the pick clears; while armed it is a no-op. Neither is an
  error, and neither is drawn.
- **An element carrying exactly one question, answered in the panel** — no tab
  list. Its tab is selected on arrival, so a tab would be a control with nothing
  to decide. The common case.
- **An element carrying exactly one question, answered by clicking** — the tab
  list **is** rendered, holding its single tab. ⚠ **This is the case an arity
  rule gets wrong**, and it is the worst one: nothing is selected, so with no
  tab there is nothing to select, and **nothing ever arms the program** — the
  learner meets an element that appears to carry no questions at all. See
  [§ The editor never arms itself](#the-editor-never-arms-itself) for the rule
  that covers it.
- **An element whose questions are all code-gesture ones** — the same state at
  higher arity, and the tab list covers it the same way.
- **An element carrying no questions at all** — **no panel is drawn**, exactly
  as when nothing is picked. ⚠ It needs its own row now that the panel belongs
  to the pick rather than to the active question: the older rule answered this
  case by accident, and the new one does not.
- None of the three above arises from any generator today, because the category
  question fires on every element — which is exactly why all three are
  contracted rather than left to a registry's current behaviour.
- **An element mastered in several groups at once** — the accrual channel draws
  the **highest** level across its groups, once. Co-anchored questions in the
  same group collapse to the same single drawing.
- **A group key that refines another** — matching is exact. A key refined by a
  role matches no question keyed without one, and this is a match rather than a
  near-match by design.
- **Answering the same question again** — accrual rises again, capped. Nothing
  records that this particular question was seen, because practice here is
  disposable and repetition is not cheating.

## Where this lens stops

- **Deriving anything the two consumed engines derive.** Not the elements, not
  the questions, not the answer keys, not the verdict. This lens reads results.
- **Judging anything a machine cannot.** An answer a human must read belongs to
  the open register and its own lens; the boundary is **who judges**, and it is
  not a matter of question difficulty.
- **Changing the program.** The editor is read-only and this lens never writes
  to the program the host holds.
- **Persistence, scoring, and progress reporting.** Mastery dies with the mount.
  A record that outlived the excursion would be a different product decision,
  and it is not this lens's to make by writing a file.
- **Narrowing the shared generators to this lens's level.** They are level-blind
  on purpose; the admission decision is the gate's and belongs at the boundary.
- **Binding the mastery channels to hues.** The two channels are specified as
  hue-free; what the surface draws them with resolves through the stylesheet,
  and the package-wide palette question is not this lens's to settle.
- **The empty-station caption.** When this lens declines, what a learner meets
  is the orchestrator's copy.

## Future direction

- **Consuming the categories key.** The declared knob wants a control and an
  upstream consumer, and it settles both ends at once. See
  [§ Configuration](#configuration).
- **A shared answer from the language level.** The gate consults the level, and
  so does the host's own linting of the same program — twice per settled
  program, projection included, in a session that does both.

  ⚠ **It is not merely unbuilt; as things stand it is unreachable, and two
  independent things block it.** A gate receives the program's facts and
  **nothing else** — a pre-computed answer cannot be handed in without changing
  the contract for every lens of this kind. And the ordering runs the wrong way:
  every gate is asked during the embodiment's own settling, while the host's
  shared answer is built from the settled result afterwards, so the gate runs
  before the thing it would reuse exists. The only routes out are the embodiment
  carrying a level's verdict — which contradicts its own rule that no field of
  it knows what a language level is — or the kind's contract widening. Both are
  region-contract events, which is what makes this a named seam rather than an
  optimisation waiting for someone to get to it.

- **Recommending a next step.** Every question carries the Block Model cells it
  probes, which is the raw material for a coverage report. It needs a mapping
  onto the recommender's own axis, and that axis does not exist in this tree
  yet.
- **A gesture that answers by line**, and **a panel question with several
  correct choices**. Both are already named in the question vocabulary and
  already gradable; each needs a generator before this lens can meet one, and
  neither needs a change here when it arrives.
- **Rendering the program without the editor.** The click-to-offset resolution
  is the editor's only load-bearing contribution, and both anchor resolutions
  are independent of it — so a surface drawing one span per element would reuse
  them unchanged. That independence is a structural constraint rather than a
  plan.

## Navigation

- Region:
  [`../../../../contracts/lenses/README.md`](../../../../contracts/lenses/README.md)
  — the lens kind's mechanics.
- Kind contract:
  [`../../../../contracts/lenses/types.ts`](../../../../contracts/lenses/types.ts).
- [`DOCS.md`](./DOCS.md) — this lens's architectural sketch and decisions.
- [`types.ts`](./types.ts) — the lens-local domain model.
- [`LOSS-LEDGER.md`](./LOSS-LEDGER.md) — what this module's documents
  transported from the prior architecture, and what did not survive.
- The questions and the grading:
  [`../../lib/questioning/quizzing/README.md`](../../lib/questioning/quizzing/README.md).
- The classification the anchors come from:
  [`../../lib/classifying/README.md`](../../lib/classifying/README.md).
- The open register over the same program:
  [`../../lib/questioning/socratizing/README.md`](../../lib/questioning/socratizing/README.md).
- Embodiment contract:
  [`../../embodiments/js/types.ts`](../../embodiments/js/types.ts).
