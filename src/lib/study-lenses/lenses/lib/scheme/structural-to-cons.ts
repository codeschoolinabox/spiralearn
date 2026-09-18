import type { SexpPath } from '../../../lib/scheming/skimming/types.js';

/**
 * Cross a path down into the cons grammar where there is no source.
 *
 * @remarks
 * A skeleton has no spans to match on, so the crossing walks both shapes
 * together instead: element index `n` becomes `n` cdr steps followed by a car.
 *
 * TOTAL — every element path has a cons counterpart, so this always answers.
 * Exact for a tree nobody typed, because an element array cannot express an
 * improper tail and every list it describes is proper.
 *
 * ⚠ It takes and returns the ELEMENT grammar's path type, though what it
 * produces is a cons-grammar path. The brand does not reach here, so the
 * compiler will not catch a caller who feeds this result to an element-grammar
 * consumer. **Open** — see the loss ledger.
 */
export default function structuralToCons(_path: SexpPath): SexpPath {
	throw new Error('structuralToCons: not implemented');
}
