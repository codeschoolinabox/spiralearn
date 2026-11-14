import type {
	BarringEdge,
	Embodiment,
	EmbodimentModule,
	PhaseSpec,
	ResolvedSnippet,
	Snippet,
	StageCause,
} from '../../../../contracts/embodiments/types.js';
import expand from '../../lib/expanding/expand.js';
import scan from '../../lib/lib/lexing/scan.js';
import read from '../../lib/reading/read.js';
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
 * The program's embodiment: its tokens, read, skim and expansion, frozen, with
 * the one barring edge their failures set.
 *
 * @remarks
 * Returns, directly — never a promise — `{ barringEdge, facts }`, where
 * `facts` is `{ module: 'scm', tokens, read, skim, expansion }`, each stage
 * over the snippet's source exactly as written:
 *
 * - `tokens` is `scan(source)`, called first; `read` is `read(source)`; `skim`
 *   is `skim(source)`; `expansion` is `expand(skim)` when `read.ok`, and
 *   `null` when the read refused — the expander never runs then — or when
 *   the expander throws a `RangeError`, or an error whose `name` is
 *   `'InternalError'`: the forms the engines give a stack overflow, caught by
 *   class, so another error of either class also gives `null` (README §
 *   Stated limits). Any other throw from the expander is not caught. A `null`
 *   expansion sets no edge.
 * - `read`, `skim` and `expansion` are their modules' results handed on
 *   unchanged: nothing here walks, copies or re-freezes them, so the spans keep
 *   their missing prototype. Each equals what its module returns for the same
 *   source.
 * - `tokens` is frozen here, to the depth its type fixes and no deeper: the
 *   result, its `tokens` and `failures` arrays, every token and failure, each
 *   one's span, and the span's two positions. The token sequence is as long
 *   as the source makes it; the depth is not.
 *
 * The barring edge, read off the stages, at most one, the earliest that
 * applies:
 *
 * - the scan recorded a failure → `{ from: 'read', cause }`, the cause built
 *   from the scan's first failure, `stage: 'scan'`, framing
 *   `'something here is not a word Scheme knows'`;
 * - otherwise the read refused → `{ from: 'expansion', cause }`, the cause
 *   built from the read's first failure (`read.failures[0]`, in the read's
 *   own order: span start, then span end, lexing's before building's),
 *   `stage: 'read'`, framing `'the pieces do not fit together here'`;
 * - otherwise → `null`, whatever the expansion holds: its flags and any
 *   refusal render in the expansion phase, the last, and bar nothing.
 *
 * A cause is `{ stage, framing, message, offset, position }`: `message` is the
 * failure's `cause` id verbatim, `offset` its span's `start` in UTF-16 code
 * units, and `position` a fresh `{ line, column }` copied from the span's
 * `startPosition` — never that object itself. The edge, its cause and the
 * position are frozen here, as are the facts and the envelope.
 *
 * It reads the source alone — never `lang`, never `goal`, whether present or
 * not — and neither freezes nor changes the snippet, so the same source builds
 * an equal embodiment. It never throws on a string source within the
 * reader's and the skimmer's limits (README § Stated limits) — the
 * expander's overflow is caught as above; a source that is not a string is
 * outside the type, and the scanner's `TypeError` for it is not caught.
 */
function buildSchemeEmbodiment(
	snippet: ResolvedSnippet,
): Embodiment<SchemeFacts> {
	const { source } = snippet;
	const tokens = freezeTokens(scan(source));
	const reading = read(source);
	const skimmed = skim(source);
	const facts: SchemeFacts = Object.freeze({
		module: 'scm',
		tokens,
		read: reading,
		skim: skimmed,
		expansion: reading.ok ? expandOrNull(skimmed) : null,
	});
	return Object.freeze({
		barringEdge: pickBarringEdge(tokens, reading),
		facts,
	});
}

/**
 * The expansion of a skim, or `null` when the expander throws a `RangeError`,
 * or an error named `'InternalError'` — the forms a stack overflow takes, the
 * second SpiderMonkey's. Any other throw is not caught.
 */
function expandOrNull(
	skimmed: ReturnType<typeof skim>,
): ReturnType<typeof expand> | null {
	try {
		return expand(skimmed);
	} catch (error) {
		if (
			error instanceof RangeError ||
			(error instanceof Error && error.name === 'InternalError')
		) {
			return null;
		}
		throw error;
	}
}

/**
 * Freezes the scan's result to the depth its type fixes: the result, its two
 * arrays, each token and failure, each one's span and the span's two positions.
 * Never a recursive walk — the depth is the type's, not the source's.
 */
function freezeTokens(
	outcome: ReturnType<typeof scan>,
): ReturnType<typeof scan> {
	for (const item of [...outcome.tokens, ...outcome.failures]) {
		Object.freeze(item.span.startPosition);
		Object.freeze(item.span.endPosition);
		Object.freeze(item.span);
		Object.freeze(item);
	}
	Object.freeze(outcome.tokens);
	Object.freeze(outcome.failures);
	return Object.freeze(outcome);
}

/**
 * The earliest barring edge the stages set: a scan failure bars from `read`, a
 * refused read bars from `expansion`, otherwise none.
 */
function pickBarringEdge(
	tokens: ReturnType<typeof scan>,
	reading: ReturnType<typeof read>,
): BarringEdge | null {
	const [scanFailure] = tokens.failures;
	if (scanFailure !== undefined) {
		return Object.freeze({
			from: 'read',
			cause: buildCause(
				'scan',
				'something here is not a word Scheme knows',
				scanFailure,
			),
		});
	}
	if (!reading.ok) {
		return Object.freeze({
			from: 'expansion',
			cause: buildCause(
				'read',
				'the pieces do not fit together here',
				reading.failures[0],
			),
		});
	}
	return null;
}

/** A stage cause from a failure: its id, its span's start, a fresh position. */
function buildCause(
	stage: StageCause['stage'],
	framing: string,
	failure: ReturnType<typeof scan>['failures'][number],
): StageCause {
	const { line, column } = failure.span.startPosition;
	return Object.freeze({
		stage,
		framing,
		message: failure.cause,
		offset: failure.span.start,
		position: Object.freeze({ line, column }),
	});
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
