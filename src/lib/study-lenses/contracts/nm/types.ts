/**
 * The notional-machine kind's contract: an event vocabulary, the state its
 * events change, and the functions that move that state forward and back.
 * README.md carries the domain model and the glossary.
 *
 * A notional machine belongs to evaluators, never to a language: one may be
 * emitted by several evaluators, and a language may run under several.
 */

import type { EntityId, Placed, Span, Unplaced } from '../map/types.js';
import type { Catalog, Message, ResolvedMessage } from '../message/types.js';

/** The id of a notional machine, unique within its programming language. */
export type NotionalMachineId = string;

/**
 * One moment of a run, as an evaluator emits it.
 *
 * @remarks
 * `step` orders the run's moments from zero, minted where the run happens and
 * never renumbered; it is how one event names an earlier one. Steps are
 * counted over every moment of the run, produced or filtered out. `kind` is
 * the event's place in the machine's vocabulary. `label` is the event as
 * learner copy — a message id of the machine's own, with typed slots. `span`
 * is the stretch of canonical source the moment belongs to, where it has one:
 * an event refers to the program's static structure, never the reverse. `at`
 * names the static entities the moment belongs to, by ids the evaluator
 * derives from the program value; it is absent where the moment belongs to
 * none and is never empty, its order means nothing, and neither it nor `span`
 * is derived from the other.
 *
 * `diff` is what the moment changes in the machine's state, in a form that
 * can be undone as well as done — it carries what was there before as well
 * as what is there after. It is absent where the event changes no state.
 * `Diff` is the machine's own type. That a diff is reversible is a fact the
 * machine's conformance suite checks; no type holds it.
 */
export type MachineEvent<Kind extends string = string, Diff = unknown> = {
	readonly step: number;
	readonly kind: Kind;
	readonly label: Message;
	readonly span?: Span;
	readonly at?: ReadonlyArray<EntityId>;
	readonly diff?: Diff;
};

/**
 * An event as a lens receives it: the same moment with its label resolved in
 * the code's human language and, where it has a span, the same place in the
 * source as written beside it; its ids are kept as the evaluator wrote them.
 *
 * @remarks
 * `span` stays canonical, as the evaluator wrote it, and `written` is that
 * span projected through the text map; an event with no span has neither,
 * and a machine whose events always carry a span has shown events that always
 * carry both — so a shown event is still its machine's event, for `apply` and
 * `revert`.
 * Distributive over a union of events, so narrowing a shown event on its
 * `kind` narrows its `diff` with it.
 */
export type ShownEvent<Event extends MachineEvent = MachineEvent> =
	Event extends MachineEvent
		? Omit<Event, 'label'> & {
				readonly label: ResolvedMessage;
			} & (undefined extends Event['span'] ? Placed | Unplaced : Placed)
		: never;

/** The refusal a machine answers an event-filtering configuration with. */
export type FilterRefusal = {
	readonly refused: true;
	readonly reason: string;
};

/**
 * A notional machine: what evaluators that emit it and lenses that draw it
 * both import.
 *
 * @remarks
 * `apply` moves a state forward by one event and `revert` moves it back, so
 * a holder of a run's events can stand at any step; each is pure, returns a
 * new state, and returns the state it was given for an event with no diff.
 * They are the only way state is derived from events: a lens that shows state
 * calls them, and two lenses never disagree about one program. The state a
 * run starts from is offered beside the evaluation that will change it; how
 * it is derived is each language's.
 *
 * `Filter` is the machine's event-filtering configuration: one type for every
 * evaluator that emits the machine, mirroring its vocabulary. `configure`
 * turns a configuration as supplied into the expanded, frozen form every
 * evaluator of the machine uses, or refuses it — an unknown key is refused,
 * never ignored — so no two evaluators of one machine expand it differently.
 * `tracksState` says whether a run under a configuration still emits every
 * diff — where it does not, the run's state is unavailable, never wrong.
 *
 * `catalogs` word the machine's event labels, one per human language, the
 * English one complete.
 *
 * The bare `NotionalMachine` names the shape only: a machine with its own
 * event, state and filter types is not assignable to it, since its functions
 * take those types. Whatever holds machines of several kinds holds them by
 * id.
 */
export type NotionalMachine<
	Event extends MachineEvent = MachineEvent,
	State = unknown,
	Filter = unknown,
> = {
	readonly id: NotionalMachineId;
	readonly apply: (state: State, event: Event) => State;
	readonly revert: (state: State, event: Event) => State;
	readonly configure: (filter: Filter) => Filter | FilterRefusal;
	readonly tracksState: (filter: Filter) => boolean;
	readonly catalogs: ReadonlyArray<Catalog>;
};
