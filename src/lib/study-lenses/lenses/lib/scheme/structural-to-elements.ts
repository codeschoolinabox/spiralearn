import type { SexpPath } from '../../../lib/scheming/skimming/types.js';

/**
 * Cross a path back out of the cons grammar where there is no source.
 *
 * @remarks
 * A run of cdr steps ending in a car is an element index. A path that ends
 * on cdr steps names a STRUCTURAL CELL — a cell standing for a sublist nobody
 * wrote — and there is no element node for it, so it is declined.
 *
 * The inverse of the downward crossing on every path the downward crossing
 * can produce: round-tripping is exact, and that identity is a standing gate.
 *
 * ⚠ Same brand gap as its counterpart: element grammar in, element grammar out,
 * though the input is really a cons path. See the loss ledger.
 */
export default function structuralToElements(_path: SexpPath): SexpPath | null {
	throw new Error('structuralToElements: not implemented');
}
