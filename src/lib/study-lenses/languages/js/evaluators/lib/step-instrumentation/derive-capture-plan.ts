/**
 * Resolved options → the capture plan: the transform's per-node decisions
 * (DOCS phase 2 — sync, pure, internal; the instrumenting pass consumes
 * the plan and discards it). An on gate plans `capture`; an off gate plans
 * `count-only` — the meta-control touch a gated-off point keeps (README's
 * per-leg table; launch ruling 5's counting/recording split). The plan
 * grows one arm per feature increment; the operator→subkind tables
 * transport with the operators increment.
 *
 * @param options - The seam's resolved form.
 * @returns The frozen plan.
 */
import freezeInPlace from '../../../../../lib/utils/freeze-in-place.js';

import type {
	CapturePlan,
	ResolvedStepInstrumentationOptions,
} from './types.js';

export default function deriveCapturePlan(
	options: ResolvedStepInstrumentationOptions,
): CapturePlan {
	return freezeInPlace({
		statements: {
			expressionStatement: options.statements.expressionStatement
				? ('capture' as const)
				: ('count-only' as const),
		},
	});
}
