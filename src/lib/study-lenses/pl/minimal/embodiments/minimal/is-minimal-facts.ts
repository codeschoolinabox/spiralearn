import type MinimalFacts from '../../types/minimal-facts.js';

/** Says whether a facts value is one the default `minimal` module built. */
export default function isMinimalFacts(
	_facts: unknown,
): _facts is MinimalFacts {
	throw new Error('isMinimalFacts: not implemented');
}
