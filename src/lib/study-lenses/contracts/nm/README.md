# nm

The notional-machine kind. A **notional machine** (NM) is a machine a learner
can hold in their head: an **event vocabulary** — what the machine does as a
program runs — and the **state** those events change. An evaluator emits one
NM's events; a lens draws them. This directory states what every NM is, so that
a lens can draw a run without knowing which evaluator produced it, and an
evaluator can be written without knowing which lens will draw it. The package
[README](../../README.md) owns what the shared words mean; this document owns
the contract they name.

No DOCS.md: no data crosses this module's files.

## Whose a notional machine is

An NM belongs to **evaluators**, never to a language and never to a level. A
language may run under several NMs — a substitution model and an environment
model of one language are two machines — or under none. And **one NM may be
emitted by several evaluators**: different internals, one vocabulary. Nothing in
this contract ties an NM to a single evaluator. An NM is its own module, which
the evaluators that emit it and the lenses that draw it both import.

## An event

Every event of every NM has the same envelope ([`types.ts`](./types.ts)):

| member  | what it is                                                                             |
| ------- | -------------------------------------------------------------------------------------- |
| `step`  | the event's place in its run, counted from zero; how one event names an earlier one    |
| `kind`  | which event of the machine's vocabulary this is                                        |
| `label` | the event as learner copy: one of the machine's message ids, with typed slots          |
| `span`  | optional: the stretch of canonical source the moment belongs to                        |
| `at`    | optional: the ids of the static entities the moment belongs to; absent, never empty    |
| `diff`  | optional: what the moment changes in the machine's state; absent where it changes none |

**Order is the run's.** Step numbers are minted where the run happens and are
never renumbered on the way to a lens. Steps are counted over every moment of
the run, produced or filtered out; a diff names only steps a state-tracking
configuration keeps. The events one run emits, in that order, are its **trace**.

**Events refer to the static program; the static program never refers to
events.** An event points at the program two ways: by its `span`, a stretch of
the canonical text, and by `at`, the ids of the
[static entities](../map/README.md#static-entities) its moment belongs to — the
node being evaluated, the binding being read. The evaluator derives each id from
the program value it was handed, as the language's modules derive the same id at
build, so an event names an entity without ever having held it. `at` is absent
where a moment belongs to no entity and is never an empty list; its order means
nothing; and it is not derived from `span`, nor `span` from it — `span` stays
for a module that publishes no entities. A lens resolves an id in one step,
through the embodiment's `entwinement.byId`; an id no entity answers to is no
defect — that id has no entity in that embodiment, and the lens draws nothing
for it; the moment's `span`, and any other id it carries, still place it. An
event's diff may name static places and earlier steps: a static place — a scope,
a binding — by its entity's id, and a place a run made — a frame — by the step
that made it. The embodiment's own facts and entities know nothing of any run. A
diff carries no bare text a pack translates: a builtin or keyword is a `builtin`
or `keyword` [slot](../message/README.md), and a place is named by an identity
the initial state shares, never by a span — so a diff holds no place to convert,
and is handed on as the evaluator wrote it, as an event's ids are. How a lens
shows a diff's builtin and keyword slots is each machine's to state, in its own
document.

**The label is a message, never a sentence.** An event's vocabulary is learner
copy: a message id of the machine's own, with
[typed slots](../message/README.md). Events leave the evaluator canonical, and
are resolved into the code's human language — labels through the machine's
catalogs, builtin and keyword slots through the pack — before a lens receives
them. A lens receives **shown events**: the same moments with their labels
resolved and, where a moment has a `span`, its `written` beside it — the same
place in the source as written — their ids kept. A shown event's `span` is still
the canonical one its evaluator wrote. So a lens holds one meaning per name: it
draws `written`, on a shown event as on the entity an id resolves to, and reads
`span` where it needs the canonical text — to look an offset up in the
embodiment's `byOffset`, say. It converts neither.

## State, by diffs

**An event that changes the machine's state carries the change.** Its `diff` is
the machine's own type, and it is **reversible**: it carries what was there
before as well as what is there after, so the same diff moves the state forward
or back. An event that changes nothing — a moment worth showing that leaves the
state as it was — carries no diff.

An NM exports the two functions that use a diff: one **applies** an event's diff
to a state and one **reverts** it, each pure, each returning a new state. The
package's **fold** is applying a run's diffs, in step order, to its initial
state. They are the only way state is derived from events. A lens that shows
state calls them and never derives state for itself, so two lenses never
disagree about one program; and because diffs are reversible, a lens holding a
run's events can stand at any step, scrubbing forward and back, without the run
being replayed.

**The state a run starts from** is carried beside the evaluation that will
change it, by the embodiment that carries the evaluation. How it is derived is
each language's: a language whose static stages build the program's scopes
starts from that structure, holding no values, each place in it named by its
entity's id; a language with nothing static to start from starts empty. An
initial state is on the run's side of the one-way rule: it names entities, and
no entity names it. A whole-state machine — one whose state is a term being
rewritten — fits the same contract: its diff is the term before and the term
after.

## Filtering

An evaluator is handed an **event-filtering configuration**: which events to
emit and which to leave out. It is what sets the **grain** of a run: which of
the machine's events the run shows. **The NM types it**, so every evaluator of
one NM takes the same configuration and a lens need not know which evaluator it
drives. The lens that runs an evaluation supplies it. Every such configuration
obeys the same laws:

- every gate is on by default: an absent configuration emits everything;
- an unknown key is refused, never ignored;
- a shorthand is expanded once, by the NM's own `configure`, and the expanded,
  frozen form is the only one used afterwards — so no two evaluators of one NM
  expand a configuration differently;
- an event that is filtered out is never produced: nothing is emitted and then
  discarded;
- a configuration names what the machine does, never positions in a stream.

Filtering may leave out an event that carries a diff. An NM therefore says, for
any configuration, whether a run under it still **tracks state** — still emits
every diff. Where it does not, the run's state is unavailable, and a lens that
needs state runs with a configuration that tracks it. A filtered run's state is
never wrong; it is present or it is absent.

## What an NM owns

Its event types, its state and diff types, its two functions, its filtering
configuration and its **catalogs** — the wording of its event labels, one per
human language, the English one complete. Its own document,
`notional-machine.md`, documents the events and the state they change; where
that document is kept is the package README's to say. A machine with no state to
show has no diffs: every configuration tracks its state, and its runs start from
nothing.

## Conformance

What no type holds is checked by the NM conformance suite, a registering factory
under `tests/` that every NM's own tests call: applying a run's diffs in order
and reverting them in reverse returns the starting state; a diff applied and
reverted leaves the state as it was; both functions leave their inputs
untouched; every label's id is in the English catalog and every slot its
template names is on the event; an event's `at` is absent or holds at least one
id; a configuration that tracks state yields a run whose every state-changing
moment carries its diff.

## Glossary — the kind's terms

- **notional machine (NM)** — an event vocabulary and the state its events
  change; an evaluator's, never a language's or a level's.
- **event** — one moment of a run: a step, a kind, a label, and where it has
  them a span, the ids of the static entities it belongs to, and a diff.
- **shown event** — an event with its label resolved in the code's human
  language and, beside its span, the same place in the source as written, its
  ids kept; what a lens receives.
- **step** — an event's number in its run, from zero.
- **trace** — the events one run emits, in step order.
- **state** — what the machine holds at one step; the NM's own type.
- **diff** — the reversible change one event makes to the state; absent where an
  event makes none.
- **applying / reverting** — moving a state forward or back by one diff, with
  the NM's own functions.
- **initial state** — the state a run starts from, carried beside its
  evaluation.
- **event-filtering configuration** — which events an evaluator emits; typed by
  the NM, supplied by the lens that runs the evaluation. It sets a run's grain.
- **grain** — which of a machine's events a run shows.
- **tracks state** — said of a configuration under which every diff is still
  emitted.

## Navigation

- Parent: [`../README.md`](../README.md).
- [`types.ts`](./types.ts) — `NotionalMachineId`, `MachineEvent`, `ShownEvent`,
  `FilterRefusal`, `NotionalMachine`.
- Emitted by: [`../evaluators/`](../evaluators/README.md). Labels are
  [`../message/`](../message/README.md)'s; spans and entity ids are
  [`../map/`](../map/README.md)'s.
