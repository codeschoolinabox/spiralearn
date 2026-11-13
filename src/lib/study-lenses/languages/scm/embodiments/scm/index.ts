import type {
	Embodiment,
	EmbodimentModule,
	PhaseSpec,
	ResolvedSnippet,
	Snippet,
} from '../../../../contracts/embodiments/types.js';
import skim from '../../lib/skimming/skim.js';

import type SchemeFacts from './types/scheme-facts.js';

/**
 * The three phases after `source`, in dependency order: the tokens, the cons
 * cells the reader builds from them, and the kernel forms the expansion leaves.
 *
 * @remarks
 * Static — the same for every snippet. The labels are learner copy and carry
 * no machine vocabulary; each short label is authored, never a truncation.
 */
const SCHEME_PHASES: ReadonlyArray<PhaseSpec> = Object.freeze([
	Object.freeze({
		name: 'tokens',
		label: 'Tokens · the words',
		shortLabel: 'Tokens',
	}),
	Object.freeze({
		name: 'read',
		label: 'Pairs · the structure',
		shortLabel: 'Pairs',
	}),
	Object.freeze({
		name: 'expansion',
		label: 'Expanded · the core forms',
		shortLabel: 'Expanded',
	}),
]);

/**
 * The Scheme embodiment module: it opts in on a snippet that lists Scheme,
 * builds the program's tokens, read, skim and expansion with the one barring
 * edge their failures set, and recognises its own facts.
 *
 * @remarks
 * Three phases after `source` and no goal axis. The module's public surface is
 * this object and its `types/`.
 */
const schemeModule: EmbodimentModule<SchemeFacts> = Object.freeze({
	id: 'scm',
	label: 'Scheme',
	phases: SCHEME_PHASES,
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
