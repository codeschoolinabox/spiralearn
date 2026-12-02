import type { ExecutionBase } from '../../../../../contracts/evaluators/types.js';

import type LedgerResult from './ledger-result.js';

/**
 * The handle `ledger` answers with: a settle-only handle — awaited, never
 * iterated — widened with one echo of its own.
 *
 * @remarks
 * `count` is the number of words in the program, derived at creation and
 * read without starting the run. It names no place.
 */
type LedgerHandle = ExecutionBase<LedgerResult> & {
	readonly count: number;
};

export default LedgerHandle;
