import type HarnessState from './types/harness-state.js';

/**
 * The harness state kept across a reload, read back from its stored text —
 * the initial state where there is none or it does not read.
 */
export default function readKept(_text: string | null): HarnessState {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
