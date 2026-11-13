/**
 * Which consumption path ignited the run, fixed for the handle's life. A
 * result-only source is always told `'batch'`.
 */
type ExecutionMode = 'iterate' | 'batch';

export default ExecutionMode;
