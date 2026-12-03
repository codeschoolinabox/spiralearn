import { describe } from 'vitest';

import type { EvaluatorId } from '../../evaluators/types.js';
import type { Span, TextMap } from '../../map/types.js';
import type { BuildInput, EmbodimentModule } from '../types.js';

/**
 * What a module's own tests hand the suite: build inputs its language
 * supplies, facts that are not this module's, and what only the member can
 * reach.
 *
 * @remarks
 * `directory` is the module's own directory, as its tests find it from where
 * they sit — `new URL('..', import.meta.url)` from its `tests/` — never typed
 * out: the suite reads the module's id off that directory's path below the
 * package's axis `embodiments/`, its folders joined by `:`, and checks that
 * the module's `id` is it. `open` are inputs every stage of the module reads;
 * `barred` are inputs one
 * of its stages fails on; `foreign` are facts values of other modules, which
 * the module's guard must reject. `isBuilt` is the brand's guard, handed in
 * because a factory imports only contracts; `freezeExceptions` are the
 * objects the module holds but does not own, where the freeze stops.
 * `evaluators` are the evaluators the module lists, by id, with
 * whether each one's handle streams and the names of the members its handle
 * adds beside the kind's own — empty for a module that lists none.
 * `accepted` names, for each input, the evaluators whose evaluation its
 * embodiment must carry. `project`
 * is the function that projects a canonical span through a text map, handed
 * in for the same reason, so that each `written` is checked against its
 * `span`. `throwing` is the complete list of inputs on which a named
 * evaluator's applicability throws: for each, the embodiment carries no
 * evaluation of it and lists a fault, and every other input's embodiment
 * lists none — empty where the module offers no such evaluator.
 *
 * Rows the suite is to hold, once its body is written, against the module's
 * own declarations: `names` has one
 * entry for each folder of `id`, and each listed evaluator's `names` one for
 * each folder of its id; the ids in `evaluators` here are exactly the ids the
 * module lists; each listed entry's own keys are exactly `id`, `nm` and
 * `names`, so no function rides the list; every carried evaluation and every fault names a listed
 * evaluator; a carried evaluation's `nm` is its listed entry's; each names
 * entry's label and description are in its English catalog.
 */
type EmbodimentModuleCases = {
	readonly directory: URL;
	readonly open: ReadonlyArray<BuildInput>;
	readonly barred: ReadonlyArray<BuildInput>;
	readonly foreign: ReadonlyArray<unknown>;
	readonly isBuilt: (value: unknown) => boolean;
	readonly freezeExceptions: ReadonlyArray<object>;
	readonly evaluators: ReadonlyArray<{
		readonly id: EvaluatorId;
		readonly streams: boolean;
		readonly adds: ReadonlyArray<string>;
	}>;
	readonly accepted: ReadonlyArray<{
		readonly input: BuildInput;
		readonly evaluators: ReadonlyArray<EvaluatorId>;
	}>;
	readonly project: (map: TextMap, span: Span) => Span;
	readonly throwing: ReadonlyArray<{
		readonly input: BuildInput;
		readonly evaluator: EvaluatorId;
	}>;
};

/**
 * Registers the embodiment kind's conformance suite for one embodiment
 * module, handed the module's own directory among its cases, so that the
 * suite holds the module's id to its path.
 */
export default function describeEmbodimentModule(
	_module: EmbodimentModule,
	_cases: EmbodimentModuleCases,
): void {
	describe.todo('embodiment module conformance');
}
