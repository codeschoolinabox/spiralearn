import type MinimalFacts from '../../types/minimal-facts.js';

/** Says whether a facts value is one the default `minimal` module built: numbers that are static entities, and a total. */
export default function isMinimalFacts(
	_facts: unknown,
): _facts is MinimalFacts {
	throw new Error('isMinimalFacts: not implemented');
}
