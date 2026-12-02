import { describe } from 'vitest';

import type { Span, TextMap } from '../../map/types.js';
import type { BuildInput, EmbodimentModule } from '../types.js';

/**
 * What a module's own tests hand the suite: build inputs its language
 * supplies, facts that are not this module's, and what only the member can
 * reach.
 *
 * @remarks
 * `open` are inputs every stage of the module reads; `barred` are inputs one
 * of its stages fails on; `foreign` are facts values of other modules, which
 * the module's guard must reject. `isBuilt` is the brand's guard, handed in
 * because a factory imports only contracts; `freezeExceptions` are the
 * objects the module holds but does not own, where the freeze stops.
 * `evaluators` are the language's evaluators the module offers from, by name
 * with their applicability — empty for a module that offers none. `project`
 * is the function that projects a canonical span through a text map, handed
 * in for the same reason, so that each `written` is checked against its
 * `span`. `throwing` are inputs on which a named evaluator's applicability
 * throws — empty where the module's language has no such evaluator.
 */
type EmbodimentModuleCases = {
	readonly open: ReadonlyArray<BuildInput>;
	readonly barred: ReadonlyArray<BuildInput>;
	readonly foreign: ReadonlyArray<unknown>;
	readonly isBuilt: (value: unknown) => boolean;
	readonly freezeExceptions: ReadonlyArray<object>;
	readonly evaluators: ReadonlyArray<{
		readonly name: string;
		readonly applicability: (program: never) => boolean;
	}>;
	readonly project: (map: TextMap, span: Span) => Span;
	readonly throwing: ReadonlyArray<{
		readonly input: BuildInput;
		readonly evaluator: string;
	}>;
};

/** Registers the embodiment kind's conformance suite for one embodiment module. */
export default function describeEmbodimentModule(
	_module: EmbodimentModule,
	_cases: EmbodimentModuleCases,
): void {
	describe.todo('embodiment module conformance');
}
