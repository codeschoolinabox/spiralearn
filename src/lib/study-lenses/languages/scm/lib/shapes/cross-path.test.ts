import { describe, expect, it } from 'vitest';

import skimCons from '../skimming/skim-cons.js';
import skim from '../skimming/skim.js';
import type { SexpPath } from '../skimming/types.js';

import consAsSexp from './cons-as-sexp.js';
import consSpansAsSpans from './cons-spans-as-spans.js';
import crossPath from './cross-path.js';
import samples from './samples.js';
import sexpAt from './sexp-at.js';
import type CrossingSide from './types/crossing-side.js';
import type Crossing from './types/crossing.js';
import type DeclineReason from './types/decline-reason.js';
import walkSexps from './walk-sexps.js';

// Both shapes of one reading, built by the region's own readers and adapters,
// so no function under test builds the sides it is judged on.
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

// True unless `path` crosses to a node whose span differs from its own.
function landsOnSameSpan(
	path: SexpPath,
	here: CrossingSide,
	away: CrossingSide,
): boolean {
	const there = crossPath(path, here, away);
	return (
		there.kind !== 'crossed' ||
		(away.spans[there.path]?.start === here.spans[path]?.start &&
			away.spans[there.path]?.end === here.spans[path]?.end)
	);
}

function declinesOtherThan(crossing: Crossing, reason: DeclineReason): boolean {
	return crossing.kind === 'declined' && crossing.reason !== reason;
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

// The slice's fixtures beside the region's samples: the empty list in each
// place it stands, a terminator, a quoted atom, and ties whose last element
// is a list. None holds a `.` outside a proper dotted tail.
const FIXTURES: ReadonlyArray<string> = [
	'()',
	'(a ())',
	"'()",
	'(1 . ())',
	'(1 2)',
	"'x",
	'(a (b c))',
	"'(1 2)",
	'(* x x)',
];
const SOURCES: ReadonlyArray<string> = [
	...samples.map((sample) => sample.source),
	...FIXTURES,
];

describe('crossPath', () => {
	describe('zero', () => {
		it('a path into an empty source is absent', () => {
			const { elements, cons } = sidesOf('');
			expect(crossPath('$.0', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('one', () => {
		it('a form crosses to the pair that spans the same characters', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			expect(crossPath('$.0', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0',
			});
		});

		it('a leaf crosses to the car that holds the same atom', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			expect(crossPath('$.0.1', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});
	});

	describe('many — every path of every source, both directions', () => {
		it.each(SOURCES)(
			'%s: a crossed path from elements crosses back to where it started',
			(source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(elements).filter(
						(path) => !crossesBack(path, elements, cons),
					),
				).toEqual([]);
			},
		);

		it.each(SOURCES)(
			'%s: a crossed path from cons crosses back to where it started',
			(source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(cons).filter((path) => !crossesBack(path, cons, elements)),
				).toEqual([]);
			},
		);

		it.each(SOURCES)(
			'%s: a crossed path lands on a node with the same span',
			(source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(elements).filter(
						(path) => !landsOnSameSpan(path, elements, cons),
					),
				).toEqual([]);
			},
		);

		it.each(SOURCES)(
			'%s: from elements, the only decline is the dot',
			(source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(elements).filter((path) =>
						declinesOtherThan(crossPath(path, elements, cons), 'dot'),
					),
				).toEqual([]);
			},
		);

		it.each(SOURCES)(
			'%s: from cons, each decline is unwritten — a pair in a cdr, or a zero-width terminator',
			(source) => {
				const { elements, cons } = sidesOf(source);
				expect(
					pathsOf(cons).filter((path) => declinesUntruly(path, cons, elements)),
				).toEqual([]);
			},
		);

		it('a malformed source never throws, either direction', () => {
			const { elements, cons } = sidesOf('(define (square x) (* x x)');
			expect(() => [
				...pathsOf(elements).map((path) => crossPath(path, elements, cons)),
				...pathsOf(cons).map((path) => crossPath(path, cons, elements)),
			]).not.toThrow();
		});
	});

	describe('boundary — span ties: the longest path wins, and the round trip declines the pair', () => {
		it('a quoted atom: the leaf crosses to the car, not the pair that shares its span', () => {
			const { elements, cons } = sidesOf("'x");
			expect(crossPath('$.0.1', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});

		it('on a span tie the written list wins, not the structural pair', () => {
			const { elements, cons } = sidesOf('(a (b c))');
			expect(crossPath('$.0.1', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});

		it('the structural pair in that tie declines rather than crossing to the list', () => {
			const { elements, cons } = sidesOf('(a (b c))');
			expect(crossPath('$.0.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a quoted list: its structural tail declines', () => {
			const { elements, cons } = sidesOf("'(1 2)");
			expect(crossPath('$.0.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it("a body's tail ending in a form declines: square's (* x x)", () => {
			const { elements, cons } = sidesOf('(define (square x) (* x x))');
			expect(crossPath('$.0.1.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});
	});

	describe('boundary — the node class is load-bearing', () => {
		it('around a stray dot: ( . ) is a branch in one reading and () in the other, and the class keeps them apart', () => {
			const { elements, cons } = sidesOf('( . )');
			expect(crossPath('$.0', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});
	});

	describe('boundary — the empty list is its own node class', () => {
		it('the empty branch crosses to the leaf () at the top level', () => {
			const { elements, cons } = sidesOf('()');
			expect(crossPath('$.0', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0',
			});
		});

		it('the empty branch as an element crosses to its car, not the pair holding it', () => {
			const { elements, cons } = sidesOf('(a ())');
			expect(crossPath('$.0.1', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});

		it('the pair holding a written () declines', () => {
			const { elements, cons } = sidesOf('(a ())');
			expect(crossPath('$.0.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a quoted () crosses to its car', () => {
			const { elements, cons } = sidesOf("'()");
			expect(crossPath('$.0.1', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});

		it('a written () as a dotted tail crosses to the cdr', () => {
			const { elements, cons } = sidesOf('(1 . ())');
			expect(crossPath('$.0.2', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.0.1',
			});
		});
	});

	describe('exception — it declines with its reason, in order', () => {
		it('a path that names nothing is absent', () => {
			const { elements, cons } = sidesOf('(a)');
			expect(crossPath('$.9.9', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('a path that is not a path is absent', () => {
			const { elements, cons } = sidesOf('(a)');
			expect(crossPath('$', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('a path walkSexps would not mint is absent, though sexpAt reads it', () => {
			const { elements, cons } = sidesOf('(a)');
			expect(crossPath('$.00', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('a sexp with no span is unanchored', () => {
			const { cons } = sidesOf('(a)');
			const synthetic: CrossingSide = { tree: [['a']], spans: {} };
			expect(crossPath('$.0', synthetic, cons)).toEqual({
				kind: 'declined',
				reason: 'unanchored',
			});
		});

		it('a dot with no span is unanchored, not dot: the span is tested first', () => {
			const { cons } = sidesOf('(a)');
			const synthetic: CrossingSide = { tree: [['a', '.', 'b']], spans: {} };
			expect(crossPath('$.0.1', synthetic, cons)).toEqual({
				kind: 'declined',
				reason: 'unanchored',
			});
		});

		it('the dot of an improper list is dot', () => {
			const { elements, cons } = sidesOf('(1 2 . 3)');
			expect(crossPath('$.0.2', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'dot',
			});
		});

		it('a terminator a close synthesizes is unwritten', () => {
			const { elements, cons } = sidesOf('(1 2)');
			expect(crossPath('$.0.1.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it("a quoted atom's tail pair is unwritten", () => {
			const { elements, cons } = sidesOf("'x");
			expect(crossPath('$.0.1', cons, elements)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('the stated limit: a quote whose datum is a stray dot declines unwritten', () => {
			const { elements, cons } = sidesOf("' .");
			expect(crossPath('$.0', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});
	});

	describe('boundary — hand-built sides, outside what the readers mint', () => {
		// One leaf `x` at `$.0`, and a target holding that span at the given paths.
		function tied(
			keys: ReadonlyArray<string>,
			tree: CrossingSide['tree'] = Array.from({ length: 11 }, () => 'x'),
		): { from: CrossingSide; to: CrossingSide } {
			const { elements } = sidesOf('x');
			const span = elements.spans['$.0'];
			return {
				from: elements,
				to: {
					tree,
					spans: Object.fromEntries(keys.map((key) => [key, span])),
				},
			};
		}

		it('a span entry that is undefined is no span at all', () => {
			const { from, to } = tied(['$.0']);
			const holed: CrossingSide = {
				...to,
				spans: { ...to.spans, '$.1': undefined },
			};
			expect(crossPath('$.0', from, holed)).toEqual({
				kind: 'crossed',
				path: '$.0',
			});
		});

		it('a span for a path with no sexp is skipped', () => {
			const { from, to } = tied(['$.5', '$.0']);
			expect(crossPath('$.0', from, { ...to, tree: ['x'] })).toEqual({
				kind: 'crossed',
				path: '$.0',
			});
		});

		it('a span with the same start and a different end is not the same span', () => {
			const { from, to } = tied(['$.0']);
			const span = to.spans['$.0'];
			const longer: CrossingSide = {
				...to,
				spans: { '$.0': span && { ...span, end: span.end + 1 } },
			};
			expect(crossPath('$.0', from, longer)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a leaf and the leaf () are of different node classes', () => {
			const { from, to } = tied(['$.0'], ['()']);
			expect(crossPath('$.0', from, to)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('of two paths with as many steps, the first in key order wins, a longer string or not', () => {
			const { from, to } = tied(['$.1', '$.10']);
			expect(crossPath('$.0', from, to)).toEqual({
				kind: 'crossed',
				path: '$.1',
			});
		});

		it('of two paths of one length and one depth, the first in key order wins', () => {
			const { from, to } = tied(['$.2', '$.1']);
			expect(crossPath('$.0', from, to)).toEqual({
				kind: 'crossed',
				path: '$.2',
			});
		});

		it('more steps win over a longer string', () => {
			const tree = [['x', 'x'], ...Array.from({ length: 1000 }, () => 'x')];
			const { from, to } = tied(['$.0.1', '$.1000'], tree);
			expect(crossPath('$.0', from, to)).toEqual({
				kind: 'crossed',
				path: '$.0.1',
			});
		});

		it('a candidate path walkSexps would not mint is no match, so every crossing comes back', () => {
			const { from, to } = tied(['$.00'], ['x']);
			expect(crossPath('$.0', from, to)).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a path with no leading zero and several digits is a minted path', () => {
			const { elements, cons } = sidesOf('a b c d e f g h i j k');
			expect(crossPath('$.10', elements, cons)).toEqual({
				kind: 'crossed',
				path: '$.10',
			});
		});

		it('a path with a prefix before its $ is absent', () => {
			const { elements, cons } = sidesOf('(a)');
			expect(crossPath('x$.0', elements, cons)).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('the result cannot be changed', () => {
		it('a crossing is frozen', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			expect(Object.isFrozen(crossPath('$.0', elements, cons))).toBe(true);
		});

		it('a decline is frozen', () => {
			const { elements, cons } = sidesOf('(1 2 3)');
			expect(Object.isFrozen(crossPath('$.9', elements, cons))).toBe(true);
		});
	});
});
