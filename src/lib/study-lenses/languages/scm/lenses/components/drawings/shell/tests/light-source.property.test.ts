import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import indexSource from '../../../../../lib/shapes/index-source.js';
import segmentSource from '../../../../../lib/shapes/segment-source.js';
import type SourceSegment from '../../../../../lib/shapes/types/source-segment.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import skim from '../../../../../lib/skimming/skim.js';
import type { SexpPath } from '../../../../../lib/skimming/types.js';
import lightSource from '../light-source.js';

// A soup of tokens the reader meets, most of it malformed: the pane lights a
// source that failed to read as readily as one that did.
const TOKENS = [
	'(',
	')',
	'[',
	"'",
	'x',
	'12',
	'"s"',
	'"',
	'\n',
	';c\n',
	'#;',
	'()',
	'(12 . x)',
] as const;

function sources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 20 })
		.map((tokens) => tokens.join(' '));
}

function factsOf(source: string) {
	const result = skim(source);
	const index = indexSource(source, result.tree, result.spans);
	const paths: SexpPath[] = [];
	walkSexps(result.tree, (_sexp, path) => paths.push(path));
	return {
		segments: segmentSource(source, index, result.failures),
		spans: result.spans,
		paths,
	};
}

// A path the tree holds, or a string that may name nothing.
function pointed(paths: SexpPath[]): fc.Arbitrary<SexpPath | null> {
	const junk = fc.string({ unit: 'binary', maxLength: 8 });
	return paths.length === 0
		? fc.option(junk)
		: fc.option(fc.oneof(fc.constantFrom(...paths), junk));
}

function scenarios() {
	return sources().chain((source) => {
		const facts = factsOf(source);
		return fc.record({
			facts: fc.constant(facts),
			hovered: pointed(facts.paths),
			selected: pointed(facts.paths),
			focus: pointed(facts.paths),
		});
	});
}

function ownSpan(
	spans: ReturnType<typeof factsOf>['spans'],
	path: SexpPath | null,
) {
	return path !== null && Object.hasOwn(spans, path) ? spans[path] : undefined;
}

type Span = ReturnType<typeof ownSpan>;

// The rules' containment, stated once for the oracles below.
function liesInside(segment: SourceSegment, span: Span): boolean {
	return (
		span !== undefined && span.start <= segment.start && segment.end <= span.end
	);
}

function liesOutside(segment: SourceSegment, span: Span): boolean {
	return span !== undefined && !liesInside(segment, span);
}

describe.skip('lightSource — properties', () => {
	it('one lit segment per segment, in order, its own fields unchanged', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const lit = lightSource(facts.segments, facts.spans, handed);
				expect(
					lit.map(({ lit: _l, exact: _e, outside: _o, ...rest }) => rest),
				).toEqual(facts.segments);
			}),
		);
	});

	it('lit is exactly containment in the lit node’s own span, the hovered node first', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const litPath = handed.hovered ?? handed.selected;
				const span = ownSpan(facts.spans, litPath);
				const lit = lightSource(facts.segments, facts.spans, handed);
				expect(lit.map((s) => s.lit)).toEqual(
					facts.segments.map((s) => liesInside(s, span)),
				);
			}),
		);
	});

	it('exact is lit and owned by the lit node', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const litPath = handed.hovered ?? handed.selected;
				const lit = lightSource(facts.segments, facts.spans, handed);
				expect(lit.map((s) => s.exact)).toEqual(
					lit.map((s) => s.lit && s.path === litPath),
				);
			}),
		);
	});

	it('every segment the lit node owns is exact, over a real reading', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const litPath = handed.hovered ?? handed.selected;
				fc.pre(ownSpan(facts.spans, litPath) !== undefined);
				const lit = lightSource(facts.segments, facts.spans, handed);
				const owned = lit.filter((s) => s.path === litPath);
				expect(owned.map((s) => s.exact)).toEqual(owned.map(() => true));
			}),
		);
	});

	it('outside is exactly non-containment in the focus’s own span, and false with no focus node', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const span = ownSpan(facts.spans, handed.focus);
				const lit = lightSource(facts.segments, facts.spans, handed);
				expect(lit.map((s) => s.outside)).toEqual(
					facts.segments.map((s) => liesOutside(s, span)),
				);
			}),
		);
	});

	it('never throws, and the result is frozen through', () => {
		fc.assert(
			fc.property(scenarios(), ({ facts, ...handed }) => {
				const lit = lightSource(facts.segments, facts.spans, handed);
				expect(Object.isFrozen(lit)).toBe(true);
				expect(lit.every((s) => Object.isFrozen(s))).toBe(true);
			}),
		);
	});
});
