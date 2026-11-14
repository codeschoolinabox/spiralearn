/**
 * The carrier's name (scripts/README.md § Child-process coverage, "carrier"):
 * the provider sets it in vitest's main process and each worker forwards its
 * value into `NODE_V8_COVERAGE` — one constant, so the two can never drift
 * apart.
 */
const CHILD_COVERAGE_CARRIER = 'CHILD_V8_COVERAGE_DIR';

export default CHILD_COVERAGE_CARRIER;
