import type Origin from './origin.js';

/**
 * A leaf a rule introduced — a keyword such as `lambda` or `if`, a fresh name,
 * `<undefined>`, `#f`. Its origin always names a rule.
 */
type MintedLeaf = {
	readonly kind: 'minted';
	readonly text: string;
	readonly origin: Origin;
};

export default MintedLeaf;
