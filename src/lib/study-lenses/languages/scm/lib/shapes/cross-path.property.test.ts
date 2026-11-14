import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skimCons from '../skimming/skim-cons.js';
import skim from '../skimming/skim.js';
import type { SexpPath } from '../skimming/types.js';

import consAsSexp from './cons-as-sexp.js';
import consSpansAsSpans from './cons-spans-as-spans.js';
import crossPath from './cross-path.js';
import sexpAt from './sexp-at.js';
import type CrossingSide from './types/crossing-side.js';
import type Crossing from './types/crossing.js';
import walkSexps from './walk-sexps.js';

// A source is a soup of tokens the reader meets — brackets of both kinds,
// every prefix, atoms, strings, comments, a written () and two proper dotted
// tails — joined by spaces, so most are malformed: the reader is lenient and
// both shapes must still cross. No bare `.` token: around a stray dot the two
// readers recover differently, the reasons' stated limit
// (`./types/decline-reason.ts`).
const TOKENS = [
	'(',
	')',
	'[',
	']',
	"'",
	'`',
	',',
	',@',
	'x',
	'12',
	'"s"',
	'"',
	'\n',
	';c\n',
	'#;',
	'()',
	'#t',
	'(12 . x)',
	'(x . ())',
] as const;

function sources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 24 })
		.map((tokens) => tokens.join(' '));
}

function sidesOf(source: string): {
	elements: CrossingSide;
	cons: CrossingSide;
} {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		elements: { tree: elements.tree, spans: elements.spans },
		cons: { tree: consAsSexp(cons.tree), spans: consSpansAsSpans(cons.spans) },
	};
}

function pathsOf(side: CrossingSide): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(side.tree, (_sexp, path) => paths.push(path));
	return paths;
}

function isCrossingTo(crossing: Crossing, path: SexpPath): boolean {
	return crossing.kind === 'crossed' && crossing.path === path;
}

// True unless `path` crosses and its crossing comes back somewhere else.
function crossesBack(
	path: SexpPath,
	here: CrossingSide,
	away: CrossingSide,
): boolean {
	const there = crossPath(path, here, away);
	return (
		there.kind !== 'crossed' ||
		isCrossingTo(crossPath(there.path, away, here), path)
	);
}

// A structural pair: a branch in a cdr, below the top level.
function isStructural(side: CrossingSide, path: SexpPath): boolean {
	return (
		path.split('.').length > 2 &&
		path.endsWith('.1') &&
		typeof sexpAt(side.tree, path) !== 'string'
	);
}

function isTerminator(side: CrossingSide, path: SexpPath): boolean {
	return side.spans[path]?.start === side.spans[path]?.end;
}

// A decline from cons that is not unwritten, or not of a node nobody wrote.
function declinesUntruly(
	path: SexpPath,
	here: CrossingSide,
	away: CrossingSide,
): boolean {
	const crossing = crossPath(path, here, away);
	return (
		crossing.kind === 'declined' &&
		!(
			crossing.reason === 'unwritten' &&
			(isStructural(here, path) || isTerminator(here, path))
		)
	);
}

describe('crossPath', () => {
	it('every crossed path from elements crosses back to itself', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(elements).filter(
						(path) => !crossesBack(path, elements, cons),
					),
				).toEqual([]);
			}),
		);
	});

	it('every crossed path from cons crosses back to itself', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(cons).filter((path) => !crossesBack(path, cons, elements)),
				).toEqual([]);
			}),
		);
	});

	it('every path in the elements shape crosses, or is the dot of a dotted tail', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { elements, cons } = sidesOf(source);
				const declined = pathsOf(elements).filter((path) => {
					const crossing = crossPath(path, elements, cons);
					return crossing.kind === 'declined' && crossing.reason !== 'dot';
				});
				expect(declined).toEqual([]);
			}),
		);
	});

	it('every decline from cons is unwritten, and is a pair in a cdr or a zero-width terminator', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(cons).filter((path) => declinesUntruly(path, cons, elements)),
				).toEqual([]);
			}),
		);
	});

	it('any string as a path is a crossing or a decline, never a throw', () => {
		fc.assert(
			fc.property(sources(), fc.string(), (source, path) => {
				const { elements, cons } = sidesOf(source);
				expect(['crossed', 'declined']).toContain(
					crossPath(path, elements, cons).kind,
				);
			}),
		);
	});
});
