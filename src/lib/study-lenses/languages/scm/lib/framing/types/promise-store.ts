import type PromiseCell from './promise-cell.js';

/**
 * Every promise one run has made, indexed by id. Owned by that run: a new
 * promise is appended, a forced one's cell replaced at its id.
 */
type PromiseStore = PromiseCell[];

export default PromiseStore;
