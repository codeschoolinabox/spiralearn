import type Frame from './frame.js';

/**
 * Every frame one run has made, indexed by id. Owned by that run: a new frame
 * is appended, a changed one replaced at its id, and nothing else writes it.
 */
type FrameStore = Frame[];

export default FrameStore;
