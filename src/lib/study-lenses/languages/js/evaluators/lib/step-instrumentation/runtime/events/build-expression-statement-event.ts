/**
 * The expressionStatement builder — klve-004's statement grain under the
 * adopted event vocabulary (the first of the transported event-generator
 * layer's builders; each is pure: a baked site in, the unstamped event
 * out — the collector's emit tail numbers, stamps, and freezes).
 *
 * @param site - The baked observation site the instrumented text
 *   registered.
 * @returns The event, sans its emission ordinal.
 */
import type { BakedSite, ExpressionStatementEvent } from '../../types.js';

export default function buildExpressionStatementEvent(
	site: BakedSite,
): Omit<ExpressionStatementEvent, 'step'> {
	return {
		semantics: 'statement',
		category: 'expressionStatement',
		event: 'evaluate',
		nodePath: site.nodePath,
		type: site.type,
		loc: site.loc,
		start: site.start,
		end: site.end,
		source: site.source,
	};
}
