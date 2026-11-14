import type MachineState from './types/machine-state.js';
import type RedexOutcome from './types/redex-outcome.js';
import type Term from './types/term.js';

/**
 * Rewrite one redex by the rule its shape calls for.
 */
export default function rewriteRedex(
	_redex: Term,
	_state: MachineState,
): RedexOutcome {
	throw new Error('not implemented — its slice writes the rules and tests');
}
