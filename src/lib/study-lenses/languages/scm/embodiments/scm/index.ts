import type {
	Embodiment,
	EmbodimentModule,
	ResolvedSnippet,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import skim from '../../lib/skimming/skim.js';

import type SchemeFacts from './types/scheme-facts.js';

/**
 * The Scheme embodiment module: it opts in on a snippet that lists Scheme,
 * builds the program's skim, and recognises its own facts.
 *
 * @remarks
 * No phase after `source` yet and no goal axis, so its embodiment carries no
 * barring edge yet. The module's public surface is this object.
 */
const schemeModule: EmbodimentModule<SchemeFacts> = Object.freeze({
	id: 'scm',
	label: 'Scheme',
	phases: Object.freeze([]),
	applicability: isSchemeSnippet,
	build: buildSchemeEmbodiment,
	guard: isSchemeFacts,
});

/**
 * Whether the snippet lists Scheme as its language.
 *
 * @remarks
 * True exactly when the snippet's `lang` is the string `'scm'` — the module's
 * own id, compared exactly: `'SCM'`, `'scheme'`, `' scm'`, `'scm '`, `'scmx'`,
 * a `lang` that is not a string and a snippet that lists no language are all
 * false. It reads `lang` and nothing else: never the source, never the goal,
 * never a parse.
 */
function isSchemeSnippet(snippet: Snippet): boolean {
	return snippet.lang === 'scm';
}

/**
 * The program's embodiment: its skim, frozen, with no barring edge.
 *
 * @remarks
 * Returns, directly — never a promise —
 * `{ barringEdge: null, facts: { module: 'scm', skim } }`, where `skim` is the
 * skimmer's result for the snippet's source exactly as written, handed on
 * unchanged: nothing here walks, copies or re-freezes it, so its spans keep
 * their missing prototype and a program of any depth the skimmer reads
 * builds. The envelope and the facts are each frozen here, shallowly; the skim
 * arrives frozen to the bottom. It reads the source alone — never `lang`,
 * never `goal`, whether present or not — and neither freezes nor changes the
 * snippet, so the same source builds an equal embodiment. A source the skimmer
 * cannot read whole still builds: its failures are in the skim. It never
 * throws on a string source within the skimmer's limits (README § Stated
 * limits); a source that is not a string is outside the type, and the
 * skimmer's `TypeError` for it is not caught.
 */
function buildSchemeEmbodiment(
	snippet: ResolvedSnippet,
): Embodiment<SchemeFacts> {
	const facts: SchemeFacts = Object.freeze({
		module: 'scm',
		skim: skim(snippet.source),
	});
	return Object.freeze({ barringEdge: null, facts });
}

/**
 * Whether these facts carry this module's mark: its own `id`.
 *
 * @remarks
 * True exactly when the value is a non-null object (`typeof` is `'object'`, so
 * an array counts and a function does not) with an own `module` data property
 * — enumerable or not — whose value is strictly equal to `'scm'`. An inherited `module`, another value under it, an
 * absent one, a primitive, `null` and `undefined` are false; an object without
 * a prototype is read like any other. The mark is trusted: a value that
 * carries it is taken to be this module's facts. Total over plain data — it
 * reads one own member and nothing else.
 */
function isSchemeFacts(facts: unknown): facts is SchemeFacts {
	if (typeof facts !== 'object' || facts === null) {
		return false;
	}
	const mark: unknown = Object.getOwnPropertyDescriptor(facts, 'module')?.value;
	return mark === 'scm';
}

export default schemeModule;
