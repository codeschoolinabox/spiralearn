import type { ReactElement } from 'react';

import type CorpusProgram from './types/corpus-program.js';

type SandboxProperties = {
	readonly corpus: ReadonlyArray<CorpusProgram>;
};

/**
 * The bench: the program, the harness and its controls, and one probe for
 * each thing it mounts — the shell's parts, the chosen drawing, the whole
 * exercise and slot-fill — each probe's render calling into the other
 * modules itself, so a throw takes down its own panel alone.
 */
export default function Sandbox(_properties: SandboxProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
