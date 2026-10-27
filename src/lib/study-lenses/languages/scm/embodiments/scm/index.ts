import type {
	Embodiment,
	EmbodimentModule,
	ResolvedSnippet,
	Snippet,
} from '../../../../contracts/embodiments/types.js';

import type SchemeFacts from './types/scheme-facts.js';

/**
 * The Scheme embodiment module: it opts in on a snippet that lists Scheme,
 * builds the program's skim, and recognises its own facts.
 *
 * @remarks
 * No phase after `source` and no goal axis, so its embodiment never carries a
 * barring edge. The module's public surface is this object.
 */
const schemeModule: EmbodimentModule<SchemeFacts> = Object.freeze({
	id: 'scm',
	label: 'Scheme',
	phases: Object.freeze([]),
	applicability: isSchemeSnippet,
	build: buildSchemeEmbodiment,
	guard: isSchemeFacts,
});

/** Whether the snippet lists Scheme as its language. */
function isSchemeSnippet(_snippet: Snippet): boolean {
	throw new Error('isSchemeSnippet: not implemented');
}

/** The program's embodiment: its skim, frozen, with no barring edge. */
function buildSchemeEmbodiment(
	_snippet: ResolvedSnippet,
): Embodiment<SchemeFacts> {
	throw new Error('buildSchemeEmbodiment: not implemented');
}

/** Whether these facts carry this module's mark: its own `id`. */
function isSchemeFacts(_facts: unknown): _facts is SchemeFacts {
	throw new Error('isSchemeFacts: not implemented');
}

export default schemeModule;
