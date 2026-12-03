# user journeys — study-lenses

The second half of the user twin: the readers in [`personas.md`](./personas.md)
moving through the instrument, written from where they sit. Not a specification
— the package [README](../README.md) and the orchestrator's
[README](../orchestrate/README.md) are that. This document exists so the thing
most likely to be wrong about an arrangement can be wrong on paper first.

**What is most likely to be wrong here is what the instrument communicates while
nothing is happening.** Every behaviour a session has can be pinned by tests.
None of that says whether a learner looking at the band knows where the machine
is, whether a thin kit reads as a lesson or as a breakage, or whether leaving
the editor feels like a decision or a loss. So the journeys are written with a
clock, and the places where the writer does not believe his own design are
marked **⚠ doubt**.

**These journeys are deliberately arrangement-neutral.** They name a control
only where that control is already the model's — the three lists of the selector
row, the level's control and its posture, the untranslated posture's control,
the UI HL toggle, the lifecycle display, the settings a lens offers inside it.
Where a learner reaches for something else, the journey says what they are
trying to do and does not say what they touch: these journeys describe what a
learner is trying to do, so they stay usable against whatever the frame becomes,
and they can judge the next arrangement too.

Twelve journeys, and their numbers are stable, since other documents cite them
by number. Ten keep a clock at the instrument; Journeys 8 and 9 walk the model's
terms rather than a clock; Journeys 10 and 11 are the two a program's languages
add, and Journey 12 follows one learner from a first program to the language's
own depth. Journeys 5 and 6 — the keyboard and the screen reader — exist because
those readers meet what no one else does.

After the twelve come eight **learning journeys**, lettered A to H so that the
numbers stay as they are: paths a learner takes across sittings, most of them
changing one thing and watching what stays.

## Journey 1 — the program that never leaves the editor

A learner pasted a program they found. They have no intention of opening
anything; they want it to work.

**0:00 — the instrument arrives.** Their code is in the editor, which is where
they expected it. Above it sits a band they have not read. They start typing.

**0:20 — they break it.** A missing brace. The editor hands the program up, and
the instrument changes above them: something in the band now says the machine
stopped, and where.

This is the moment the whole arrangement is judged for this learner, and it is
judged on one question: **can they find the sentence that tells them what to
fix, without having read anything else first?** They are not curious about the
lifecycle. They have an error and they want its location.

> ⚠ **doubt.** The cause the instrument shows them carries the machine's own
> message — `Unexpected token (2:8)` — inside a learner-worded framing, in the
> language their code is written in. The framing is copy, written per language
> by someone who knows what the parser means; where it is thin, this journey's
> most important moment delivers machine text to someone who came for help, and
> no arrangement fixes that.

**0:35 — they fix it.** The band settles back. Whatever it said about where the
machine stopped goes away, and the lifecycle reads whole again.

**1:10 — they leave.** They never chose another lens, never held a level, never
read the guide. **This is a complete and successful journey**, and any
arrangement that makes it feel incomplete — a progress affordance, an unopened
lens drawn as an omission, a nudge — has broken the package's own rule that the
fade is pull and not push.

**What this journey asks of an arrangement:** that where the machine stopped is
legible to someone who never read the band, and that nothing in the band implies
the learner owes it attention.

## Journey 2 — the empty middle

A learner wearing the Frogrammer's hat. They came because someone told them this
thing shows you what the machine does with your code.

**0:00 — the lifecycle.** They read its phases in order — for the JavaScript in
front of them: source, tokens, ast, environment, evaluation. This is the moment
the package's central claim lands or does not — that a program has a lifecycle,
real steps it moves through, each worth looking at.

**0:15 — and the kit is short.** Two lenses apply to their program, and neither
looks inside most of those phases. The phases are real steps of a real machine
that nothing yet lets them open.

**This is the load-bearing moment of the whole arrangement.** Two readings are
available and the arrangement decides which one the learner gets:

- _"Spelling, grammar, names, and running are distinct things the machine does,
  and this kit can only show me some of them so far."_ — true, honest, and
  itself a lesson.
- _"Most of this is broken."_ — false, and corrosive, because it teaches the
  learner to distrust the instrument on their first screen.

Nothing about the underlying data distinguishes them. **The whole difference is
arrangement and copy.**

> ⚠ **doubt.** The author does not know which reading a learner gets, and cannot
> know it from a document. This is the single question most worth putting in
> front of a real learner at a running dev server, and it is the one the
> wire-frames are least able to settle on their own — a display with nothing
> beside it drawn in ASCII looks deliberate in a way the same display on a
> screen may not.

**0:40 — they choose one of the lenses that apply.** From here they are in
Journey 3.

**What this journey asks of an arrangement:** that the machine's health and the
kit's richness are told apart — a phase the machine reached reads as reached
whether or not any lens looks into it, and a short list of lenses never reads as
a failure of the machine.

## Journey 3 — leaving the editor

The same learner, choosing another lens.

**0:00 — the editor goes away.** This is by design: one lens is mounted at a
time, and the editor is one of them. In the editor the learner authors; in
another lens they exercise a practice surface over a program that moves only if
that lens itself raises a new one. The cost is deliberate — they cannot type
while that surface reacts.

**The question this journey exists to ask is whether that cost is felt as a
commitment or as a loss.** Those are the same mechanic and opposite experiences.
A commitment is "I have put my code down to go and work on it". A loss is "where
did my code go".

**0:02 — the two seconds that decide it.** One lens is unmounted and another
mounted; the page's height may change. Unless the arrangement marks the
transition, the only evidence that this was intentional is that the lens list
now names something else.

> ⚠ **doubt.** The author believes a permanent line naming what is mounted would
> convert loss into commitment for almost nothing, and is aware that believing
> it is not knowing it. It is also possible the swap is fine and the real
> complaint is only the height change.

**2:30 — they come back.** They choose the editor again. Their program is as
they left it, which they had no particular reason to doubt but also no evidence
for.

**2:35 — they switch the frame's language instead.** The lens is mounted afresh
under them, because a lens is told the UI HL only at mount, and nothing is ever
sent into a mounted lens. From the machine's side this is a correctness
guarantee. From the learner's side **a thing they were working on disappeared
because they touched an unrelated control**, and nothing explained the
connection.

**What this journey asks of an arrangement:** that what is mounted is a named
place a learner moves between, not an anonymous box whose contents change; and
that a change which remounts a lens says it did.

## Journey 4 — blocked, and the code steps outside

A learner who holds a level, in a session set to block, deliberately, because
they want to stay inside it.

**0:00 — conforms.** The lifecycle display says so.

**0:10 — they look for it where they are working, and it is not there.** They
hold a level to be told when they leave it, so they look at the code they are
typing. Nothing is marked there. The verdict lives in the lifecycle display, in
the frame, away from the text it is a verdict about — and the learner has to
keep glancing at the frame to learn something about a line.

That is the model's own shape and not an accident of layout: a level's report
carries the spans where the code steps outside, and no lens ever sees a level or
its verdict, the editor included. So where the code steps outside is said beside
the code, never in it.

> ⚠ **doubt, and it bears on the arrangement.** A report that names a line the
> learner must then find by eye is a weaker thing than a mark on that line, and
> the band is being asked to carry all of it. How much band a report deserves —
> and whether a learner can carry a position from the frame to the editor
> without losing it — no drawing can settle.

**0:30 — they write something the level does not admit.** Under the default
posture they would be warned — the verdict and its report in the lifecycle
display, nothing held back. In this session the block falls: the study is held
back. The code can still be edited, and the level and the posture can still be
changed — which is not the same thing as "every control that could restore
conformance", and the difference is this journey's own subject: changing the
posture does not restore conformance, it lifts the guardrail.

**The question is whether _blocked_ reads as paused or as broken.** The design's
whole claim is guardrail-up rather than scaffolding-down: nothing was taken
away, the boundary is explained, and the learner can lift it at any time. If the
blocked state reads as punishment, the claim is false in experience whatever the
architecture says.

**0:35 — they read the blocked sentence.** It names the level and what the
report found first. This is the copy doing the entire job of keeping "guardrail"
honest, and it is one sentence.

> ⚠ **doubt.** Under this posture, three things are simultaneously true and hard
> to hold: the code can be edited, the study is held back, and the way out is
> one click. A learner who reads "blocked" as "locked out" will reach for the
> posture to escape rather than for the code to conform — which lifts the
> guardrail and teaches the opposite of the lesson. The author does not know
> which reach is more natural and suspects it depends almost entirely on where
> the two sit relative to what is held back.

**1:20 — they break the parse instead.** Now the level says it cannot judge.
Nothing is blocked. **A typo never reads as a level violation** — and this
carve-out is invisible unless the arrangement makes "cannot judge" a visibly
different state from "steps outside", rather than a third shade of the same
mark.

**What this journey asks of an arrangement:** that a level's answers are each a
legible state and not one control with several strings, and that the way back to
conformance is nearer to hand than the way out of the guardrail.

## Journey 5 — by keyboard only

Sighted, no mouse. The question is what the instrument costs them and what it
does by accident.

**0:00 — they tab into the instrument.** They traverse the selector row in
reading order, which is also the order a study is defined in, which is a small
piece of luck the arrangement should not squander.

**0:12 — the accident an arrangement must make impossible.** Moving through the
list of lenses, **a lens opens.** Not on a choice — on the traversal itself. The
editor goes away. They were not going there.

A control whose value changes as it is traversed, and commits on each change,
does exactly this — and only to this reader: with a mouse the same control
commits on a choice. Changing the lens is an explicit pedagogical commitment,
and any control that commits while being passed over turns that sentence into a
fiction.

**0:20 — they get back.** The editor is in the lens list, where every lens is.

**0:25 — and now they are nowhere, unless focus was moved.** If focus fell to
the document body when the lens changed, the next Tab starts them at the top of
the page, outside the instrument entirely, and every change of lens costs a full
traversal home.

> ⚠ **doubt.** The fix — move focus into the lens when it mounts — is standard
> and cheap. What is not obvious is where focus should land when a control the
> learner did **not** aim at the lens remounts it under them, as a change of the
> frame's language does in Journey 3. Leaving focus on the toggle they just used
> is defensible; so is putting it in the remounted lens. The author has no
> principled answer and suspects only a real learner produces one.

**1:00 — they reach the far end of the frame.** The cost of getting there must
not have grown with the size of the kit.

**What this journey asks of an arrangement:** that no traversal commits
anything; that focus lands somewhere meaningful after every change of lens; and
that the distance across the frame does not scale with how many lenses exist.

## Journey 6 — through a screen reader

The same instrument, heard rather than seen. This journey is separate from
Journey 5 because sight was doing more work than it looked like.

**0:00 — orientation.** They look for structure to jump between. It is there
only if the frame was built with it: a named region each for the selector row,
the lifecycle display and the lens. Without them they arrive by linear traversal
or not at all.

**0:30 — they reach the lifecycle.** A phase the machine reached and a phase it
did not must sound different, and the cause must be attached to the place the
machine stopped: a sentence about three phases at once, heard after passing
them, names none of them.

**0:45 — they change the lens.** One lens unmounts; another mounts elsewhere in
the document. Unless the session says so, **nothing is announced**, and focus
has not moved either. They cannot tell the lens changed, and they will discover
it by traversing to where the editor used to be.

**1:30 — they trip the block.** The study is held back beneath them. The
sentence explaining why has to be spoken when the block falls: a status message
mounted with its text already in place is the pattern screen readers reliably do
not announce. **Otherwise the most important sentence in the instrument arrives
in silence, at the exact moment surfaces stopped responding.**

> ⚠ **doubt.** What this journey cannot tell anyone is whether an announced
> instrument is a _pleasant_ one — announcements that fire on every raise would
> be worse than none, and the editor raises whenever typing pauses. The line
> between "narrate the change of lens" and "narrate everything" is not drawn in
> this document and needs to be.

**What this journey asks of an arrangement:** that a change of lens and the
blocked state are both spoken; that a phase the machine did not reach gives its
reason where it is named; and that the instrument offers some structure to
traverse other than its own beginning.

## Journey 7 — asking a language model for a program

A learner who chooses the lens that asks a model for a program. A local model
sits behind it, and that is what sets the pacing.

**0:00 — they choose it.** The editor is replaced, exactly as any lens replaces
it. Their program is there as a read-only seed — the ask is a remix of what they
already wrote, not a blank page.

**0:05 — they write their intent and ask.** A warning already told them this
takes a while and that leaving ends it.

**0:08 — the wait begins, and it is a different kind of wait.** The first ask
may spend a long time not generating anything: probing what the device can run,
then downloading a model measured in hundreds of megabytes.

> ⚠ **doubt, and it is the reason this journey is here.** A stage label that is
> honest at 800ms may be a lie at four minutes. "Getting ready" with no
> indication that it is fetching something large, no sense of how far along it
> is, and a cancel whose consequence — losing the download — is invisible, is a
> worse experience than no such lens. The twin cannot settle this: nobody has
> watched a learner wait for this model. What the twin can do is refuse to let
> an arrangement assume the wait is short.

**0:12 — it refuses.** The device cannot run a model in a browser. The refusal
says so and says what would work instead.

**This is the honest failure and the arrangement must keep it honest.** A
refusal that reads as a bug invites the learner to retry forever; one that reads
as a fact about their device lets them move on.

**4:30 — on another device, it answers.** A candidate, previewed, with a line
saying what produced it. They accept, and the lens raises it — so the session
adopts it exactly as it adopts a program the editor raises, and everything is
derived from it as if they had written it.

**What this journey asks, and of whom:** that a wait of unknown length is drawn
as one, that cancelling names what it costs, and that a refusal is a fact rather
than an error. **None of the three is the band's** — they belong to that lens's
own surface, which documents itself. They are stated here because this twin is
where the learner's experience of waiting is written down, and handed across
explicitly so they are not left ownerless by a document that cannot act on them.

## Journeys 8 and 9 — the model in motion

Two walkthroughs showing the domain model in motion. [README.md](../README.md)
owns the model and its glossary; [DOCS.md](../DOCS.md) owns the architectural
shape; these two follow the people who meet at the package boundary — the
**author** embedding a snippet and the **learner** studying one — step by step
through that model. They walk the model's terms rather than keep a clock.

### Journey 8 — an author curates a snippet

An educator embeds a program on their site. They hand the study environment the
snippet: its source in the human language they wrote it in, its `extension`, its
`hl`, a title. With it they hand a lens to open on, one that runs (run first);
where they care which, the module that reads the snippet and an evaluator beside
it; per-lens configuration; and a level to start with, at the default **warn**
posture.

```mermaid
sequenceDiagram
    participant A as author site
    participant O as orchestrator
    participant L as learner
    A->>O: snippet + a lens that runs + configs + a level
    O->>O: check each choice against what is supported · resolve the cascade per lens
    O->>L: the session, opened on the lens that runs
    L->>O: switches lens · changes level · changes a language
    Note over L: changes a lens's own settings inside the lens — unseen by the orchestrator, gone at its next remount
    Note over A,L: the author curates the start; the learner owns the session
```

What happens, in the model's terms:

1. **At mount**, the door reads the author's choices once and checks each
   against what is supported. The configuration cascade resolves per lens: the
   host's layers over the lens's own defaults.
2. **The opening lens is honored, not obeyed.** It is mounted only when it reads
   the snippet's notation and applies to the program as built. If the curated
   program stopped at a stage the lens needs, the session opens on the editor
   instead and the lifecycle display says why — a starting lens is never a
   bypass.
3. **Every curated choice of the frame is a default, not a lock.** Language,
   level, lens: all learner-overridable for the session, and so is the posture;
   a lens's configuration, wherever that lens offers the setting. There is no
   author-side lock anywhere in the frame; a configuration value a lens offers
   no setting for stays as the author set it.
4. **The snippet stays in its author's language.** It is stored as written; a
   learner may read it in another human language wherever its programming
   language has a translation, offered with the share of the program that
   translation covers, and an author who needs the translations pinned serves a
   snapshot of them and passes its address.
5. **What the author never gets:** a lens or a level of their own, learner
   identity, progress, grades, or a telemetry channel. Curating the stepping
   stone is the whole job; the path belongs to the embedding LMS.

### Journey 9 — a learner studies pasted code

A learner pastes a program they found — any program, currently broken.

```mermaid
sequenceDiagram
    participant L as learner
    participant E as editor lens
    participant S as session
    L->>E: pastes a broken program
    E->>S: raises — the stage that failed is shown with its cause, later phases barred
    L->>E: fixes the typo
    E->>S: raises — every phase reached, the lens list re-filtered
    L->>S: holds a level · sets the posture to block
    S->>L: a verdict with its report · a block only while outside the level
    L->>S: chooses the lens that runs (it replaces the editor)
    S->>L: output per audience · cancel available
    L->>S: chooses the editor — it returns, the program intact
```

1. **The broken text is already worth studying.** A lens that needs only the
   text applies to any text; the lifecycle display shows the stage that failed
   with the machine's real error and a learner-worded framing. Downstream phases
   render barred, carrying the cause the upstream failure gave them.
2. **A level never blames a typo.** With a level held, a program the machine
   could not read is never judged outside the level: the report names no
   violation and nothing is blocked — the level honestly says it cannot judge
   yet.
3. **Fixing the typo is the transition.** The editor builds the fixed program
   and raises it; every phase is reached, and the lens list holds the lenses
   that apply to the code as it now stands. Lenses that don't apply simply
   aren't there.
4. **Levels are self-assessment, on demand.** Holding a level gets a verdict for
   that level, with a report of where the code steps outside. Setting the
   posture to **block** turns the level into a guardrail: the study is held back
   while the code is outside the level, the code stays editable, and the learner
   lifts the guardrail at any time.
5. **Running is studying.** Running is a lens: output renders per audience —
   dialogs speak to the learner-as-user, the console to the developer — and a
   run can be canceled. Choosing it replaced the editor and fixed the program
   for as long as it is mounted; returning to the editor unmounts it and cancels
   the in-flight run, and the next mount is fresh against the code as edited.
6. **The kit leaves with the learner.** Nothing above depended on the snippet
   being curated — the same environment, lifecycle, and lenses serve whatever
   code they meet next.

## Journey 10 — the code in another human language

A learner who reads and writes French, in front of a program written with
English keywords, under a French frame.

**0:00 — two languages on one screen.** The selectors and the guides are in
French; the code, the phase labels and everything said about the program are in
English. Both are choices, and they are two choices: the frame's language is the
session's, the code's is the program's.

**0:10 — they change the code's language.** French is in the list with its
share, and here that share is the whole program: the French translation covers
every feature it uses. A language that covered only some of them would be listed
too, and would say how much. The program is rendered in French and built again,
and the lens is mounted afresh. The keywords are French now, and so is what the
machine says about them.

**0:40 — their own name gets in the way.** They name a variable with a word the
translation also uses. The program can no longer be read back into the form the
machine runs, and the lifecycle display says so, in French, at the first stage:
the name is the problem, and nothing after that stage is reached.

> ⚠ **doubt.** "Your name collides with a keyword of your own language" is a
> sentence no English-speaking learner ever has to read, and it lands on exactly
> the learners this package exists to include. Whether it reads as a fact about
> the program or as the tool rejecting their language is copy, and it is the
> most delicate copy in the package.

**1:10 — they use something the translation does not have.** One edit later the
program uses a feature French does not cover. As the session stands, the
lifecycle display says so at the first stage, naming the word French has no
translation for, and French's share is no longer whole. Had they chosen to let
such words through, the word would stay in English and the display would say
that instead. Either way the program is still theirs and still studied.

**1:40 — they switch the frame to English.** No program is rebuilt. The
selectors change language; the code and what is said about it stay French. The
lens is mounted afresh, as in Journey 3, and whatever view state it kept is
gone.

**What this journey asks of an arrangement:** that the two language choices are
visibly two; that the row reads in the frame's own direction; that a language's
share is legible before it is chosen, and a partly covered language never reads
as a broken one; and that a program which was wholly covered and is no longer
says what changed. How the share is drawn, and where the learner sets what
becomes of an untranslated word, is the orchestrator's and open.

## Journey 11 — the wrong programming language

A learner pasted Python into a session opened on JavaScript.

**0:00 — everything is an error.** The machine stopped at its first stage, and
the cause is true and useless: the text is not JavaScript.

**0:10 — they change the programming language.** The same source is loaded again
as a Python program. The lifecycle is Python's now — other phases, other labels
— the list of lenses is the lenses that read Python's module and apply to the
program, and the lens is mounted afresh.

**0:30 — they pick the wrong one on the way.** A slip in the list, and their
Python is loaded as Scheme: errors again, a third lifecycle. Nothing was lost —
the session kept the program it replaced, and one step back returns it.

> ⚠ **doubt.** A change of language is the largest thing a single selector does:
> it replaces the program, the lifecycle, the kit and the lens at once. Whether
> a learner experiences that as one decision or as the instrument falling apart
> depends on whether the change says what it did, and the author does not know
> how much saying is enough.

**What this journey asks of an arrangement:** that a change of programming
language reads as one deliberate act with one visible way back, and that a
program which fails in every phase points at the language choice rather than at
the learner.

## Journey 12 — the same learner, a year apart

One learner, two sittings. The instrument is the same; what they ask of it is
not.

**First sitting, 0:00 — a first program.** A host opened the session on the
editor with a small level held. The learner types three lines. The band says
little: the machine read the program, and the code is inside the level.

**0:40 — they step outside without knowing it.** A construct their level does
not admit. They are warned, in the language their code is written in, and the
report says where. Nothing is taken away: the program is still built whole, and
every lens it was offered is still offered.

**1:30 — they open one lens.** It asks them to predict before it shows. That is
the whole of what the instrument has put in front of them: an editor, a warning,
one exercise.

**A year on, 0:00 — the same door.** They drop the level in one move; nobody is
asked, and nothing marks it as an achievement.

**0:20 — they go looking for the machine.** They choose a lens that steps the
program and set it to show every event, where a year ago they would have drowned
in them. Then they take another machine, one an evaluation of the program names,
because the one they had did not show the step they are curious about. They take
it in the row, where each evaluator the program carries is an entry of its own,
paired with the module, or inside that lens, where it offers one.

**1:00 — they put the support back.** A construct they have never met. They take
a small level again for ten minutes and nothing about the instrument treats that
as going backwards.

> ⚠ **doubt.** Every control this journey uses exists for the beginner too, on
> the same screen. The claim is that a beginner never has to look at them — that
> depth is opened, never shown. The author believes it and has watched nobody
> test it: a level control and a lens list that an expert finds obvious may be
> exactly the clutter that stops a first program.

**What this journey asks of an arrangement:** that the first screen asks nothing
of a beginner beyond their code; that every step toward more depth, and every
step back, is the learner's own and costs one move; and that no step is drawn as
a rank.

## The learning journeys

Eight paths a learner takes across sittings, lettered so that the twelve keep
their numbers. They are what
[PEDAGOGY.md § Notations, machines and what they afford](../PEDAGOGY.md#notations-machines-and-what-they-afford)
asks the instrument to support: in most, the learner changes one thing and sees
what stays. They walk the model's terms, not a clock, and each names the terms
it introduces — the plain word first, the field's term after the experience it
names. Where a journey needs a notation, a surface language or a machine the
package does not have, it says so. Comparing and sequencing them is a
curriculum's work; the instrument only makes each step possible.

### Journey A — the same program, another notation

A learner writes with blocks, then opens the text beside the blocks, then writes
text alone. (The package has no blocks notation.) The run they watch does not
change when the notation does, and that is the anchor: the same program, written
another way. What does change is the work — some things are quicker to say in
text and easier to see in blocks.

> ⚠ **doubt.** Whether two notations side by side split a beginner's attention,
> and whether a beginner tells a notation from a language at all, has been
> watched by nobody.

**Introduces:** "the same program"; then **notation**; much later, **abstract
syntax**.

**What this journey asks of an arrangement:** that changing how a program is
written reads as a different act from changing its language (Journey G).

### Journey B — my language first

Journey 10's learner, over months: French keywords first, and later English code
found elsewhere. To them French keywords are a more familiar notation of the
same program, a choice independent of Journey A's. Their language is not a stage
they are moved out of; the day they read English code, the French is still there
to write in.

> ⚠ **doubt.** The instrument can show one program in both languages. Whether
> that is bridge enough for a learner meeting English code for the first time is
> unobserved.

**Introduces:** "my language"; then **human language**; and that a program's
keywords in another human language are another notation of the same program.

**What this journey asks of an arrangement:** that the code's human language
changes in one move and back, like a notation, and that nothing draws English as
where a learner ends up.

### Journey C — the same code, a deeper machine

The learner runs a program; then steps a run, predicting each step before it is
shown; then asks to see more of the steps; then takes another machine for the
same language — Scheme under the substitution model, then under the environment
model. Two different choices are made on this path: which machine the program is
watched under, and how many of that machine's events are shown.

> ⚠ **doubt.** Whether a learner makes these as two choices or hears both as
> "deeper" is unobserved. So is whether "the machine" that stepped their program
> is, to them, the same machine that stopped at their typo in Journey 1.

**Introduces:** "the machine"; then **notional machine**, **model**, **grain**
and **trace**.

**What this journey asks of an arrangement:** that which machine a run is
watched under and how many of its events are shown are two separate choices, and
neither drawn as a rank. The first is the learner's in the row, as a pairing,
and inside a lens that offers it; the second inside the lens, where it offers
it.

### Journey D — a script against a module

The same JavaScript text, read as a script and then as a module. The learner
predicts the difference before seeing it. What changed is the program — which
grammar its text is read by, and with it strict mode, which is always on in a
module — and not the machine.

**Introduces:** **sourceType**.

**What this journey asks of an arrangement:** that whether the text is read as a
script or a module is visible beside the program. No control of the frame
changes it: a lens that raises, or a curriculum's two snippets, does.

### Journey E — strict against non-strict

The same script, with and without the directive that switches strict mode on. A
learner will also meet the non-strict mode called sloppy mode. The language is
the same language; one of its modes refuses some of what the other lets through,
and runs some of the rest differently.

**Introduces:** **semantics**, as what has modes.

**What this journey asks of an arrangement:** that what strict mode refuses
names the mode, so it reads as the language's rule and not the instrument's.

### Journey F — applicative against normal order

The same Scheme expression, evaluated arguments-first and then only-when-needed.
For most programs the result is the same; for some it is not, and the learner
predicts which. Here the rules of evaluation themselves differ. (The package's
Scheme evaluators are applicative order only: it has no normal-order one.)

**Introduces:** **semantics**, as what a run's rules are.

**What this journey asks of an arrangement:** that the order a run follows is
named beside the run, where a language has more than one.

### Journey G — one step at a time toward another language

Python, then Hy, then Scheme. Python to Hy changes how programs look —
parentheses, the operator first — and keeps what they mean: Hy is a surface
language, and its programs run as Python. Hy to Scheme keeps the look and
changes the language. (The package has no Hy module.)

> ⚠ **doubt.** That Hy eases the way to Scheme is the argument for its place,
> and nobody has watched it do so. Journey 11's doubt applies in full: a change
> of language replaces the program, the lifecycle, the kit and the lens at once.

**Introduces:** **surface language**; and "another language" as an act of its
own, where the program is loaded again.

**What this journey asks of an arrangement:** that moving to Hy reads as staying
in Python, and moving to Scheme as the one step of the two that loads the
program again.

### Journey H — an educator sets a start

Journey 8's author, with these terms in hand: "this exercise — blocks, in
French, run only." (The package has no blocks notation, as in Journey A.) A
notation with an evaluator, and so, where it emits one, a model; a human
language; a lens with its settings — the grain among them, where it offers it —
and where it helps a level: nameable choices, each a default the learner may
change. The educator is the one reader who needs the terms before the
experience, to write the start and the words around it.

**Introduces:** no term of its own: the educator needs the terms of Journeys A
to G before the learner meets them.

### Which journey introduces which term

The glossary of
[the package README](../README.md#glossary--the-ubiquitous-language) gives each
term, and the learner's first word for it where one is settled. This is where
each is first needed. A first program — Journey 1, and the first sitting of
Journey 12 — needs none of them by name.

| Term             | The learner's first word | First needed in       |
| ---------------- | ------------------------ | --------------------- |
| language level   | none settled             | Journey 4             |
| intent           | the term itself          | Journey 7             |
| notation         | the term itself          | Journey A             |
| abstract syntax  | "the same program"       | Journey A             |
| human language   | "my language"            | Journey B, Journey 10 |
| notional machine | "the machine"            | Journey C             |
| model, grain     | none settled             | Journeys 12 and C     |
| trace            | none settled             | Journey C             |
| sourceType       | none settled             | Journey D             |
| semantics        | the term itself          | Journeys E and F      |
| surface language | the term itself          | Journey G             |

Where no first word is settled, the word on a screen is chosen by whoever owns
that screen's text — the orchestrator for its frame, a lens for its own — with
the curriculum around it.

## One thing every journey above assumes

(Journeys 1 to 7 and 10 to 12 — Journeys 8 and 9 walk the model, not the band,
and so do Journeys A to H.)

Each journey treats what the band shows as a faithful report of what the machine
did. The lifecycle display draws what the embodiment says and adds nothing, so
where an embodiment's barring is wrong the display is wrong with it — and in an
uncomfortable direction: **the better the arrangement gets at rendering the
machine faithfully, the more clearly it will render that falsehood.** Showing
what the embodiment says is the design goal; where the embodiment is wrong, that
goal is a magnifier. Keeping it right is each embodiment module's own work, held
by the contract's conformance suite.

## What this document is asking of the design review

1. **Journey 2 is the one that decides an arrangement**, and it is the one a
   document cannot answer. A lifecycle with a thin kit beside it either teaches
   the shape of the machine or reads as breakage, and only a learner at a
   running dev server settles it. Every arrangement should be judged against
   this journey first.
2. **Journey 1's most important moment rests on copy.** A learner who came for
   help reads a framing around the machine's own message; that is copy, not
   layout — but no arrangement can succeed at Journey 1 without it, so each
   language owes it, in its catalogs, in every human language.
3. **Journey 3 asks whether a deliberate cost is felt as one.** If changing the
   lens reads as loss rather than commitment, the design that created the cost
   is still right and its presentation is still wrong, and those need to be
   judged separately.
4. **Journey 4 contains a trap the writer cannot see around**: if the way out of
   the guardrail is easier to reach than the way back into conformance, a block
   teaches escape. That is a geometry question, and the wire-frames should be
   asked it explicitly.
5. **Journeys 5 and 6 describe requirements rather than uncertainties.** They
   should be read as such, not as observations.
6. **Journey 7 bets that the wait will be long.** The writer thinks that bet is
   safe and notes that it is still a bet.
7. **Journeys 10, 11 and 12 are written from the model, not from a learner.**
   What a change of language feels like, and whether a beginner's screen stays a
   beginner's, has been watched by nobody.
8. **Journeys A to H are a hypothesis, walked on paper.** Four of them need what
   the package does not have — a blocks notation (A and H), a normal-order
   evaluator (F), the surface language Hy (G) — and none has been watched. Which
   to put in front of a learner first, and with which course, is open.
9. **No journey here is its writer's own.** Every one is written by someone
   holding the whole design in their head, which is the one reader who can never
   have these experiences.

## Navigation

- The package: [`../README.md`](../README.md) — the model these journeys walk.
- Sibling twin document: [`personas.md`](./personas.md) — who these readers are
  and what each needs made cheap.
- The orchestrator: [`../orchestrate/README.md`](../orchestrate/README.md), and
  its wireframes,
  [`../orchestrate/ux/wireframes.md`](../orchestrate/ux/wireframes.md) — the
  arrangements these journeys are used to choose between.
