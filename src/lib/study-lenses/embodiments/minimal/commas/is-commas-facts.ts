import type CommasFacts from './types/commas-facts.js';

/** Says whether a facts value is one the `commas` module built: a separator count, numbers that are static entities, and a total. */
export default function isCommasFacts(_facts: unknown): _facts is CommasFacts {
	throw new Error('isCommasFacts: not implemented');
}
