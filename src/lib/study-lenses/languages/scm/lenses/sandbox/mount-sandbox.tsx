import type CorpusProgram from './types/corpus-program.js';

/**
 * Mount the bench in the page's host element, over the corpus the dev server
 * bundled.
 *
 * @remarks
 * `createRoot(host)` and one render of `<Sandbox corpus={corpus} />` inside
 * `<StrictMode>`. The dev server's page calls it once, on load.
 */
export default function mountSandbox(
	_host: Element,
	_corpus: ReadonlyArray<CorpusProgram>,
): void {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
