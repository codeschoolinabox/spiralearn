import type BareFacts from '../../types/bare-facts.js';

/** Says whether a facts value is one the `bare` module built. */
export default function isBareFacts(_facts: unknown): _facts is BareFacts {
	throw new Error('isBareFacts: not implemented');
}
