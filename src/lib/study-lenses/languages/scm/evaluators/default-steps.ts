/**
 * The most machine steps a run may take when its spec names no cap. A run
 * stops at whichever comes first, this cap or the wall-clock budget.
 */
const DEFAULT_STEPS = 1_000_000;

export default DEFAULT_STEPS;
