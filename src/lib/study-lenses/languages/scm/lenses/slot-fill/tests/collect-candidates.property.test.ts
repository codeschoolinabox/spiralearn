import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../lib/shapes/sexp-at.js';
import walkSexps from '../../../lib/shapes/walk-sexps.js';
import type { Sexp, SexpPath } from '../../../lib/skimming/types.js';
import collectCandidates from '../collect-candidates.js';

// `walkSexps` is the region's own walk, written separately and recursive: its
// leaf visits, in its order, are what the candidates must be. `sexpAt` reads a
// path back without walking.
describe.skip('collectCandidates — properties', () => {
	it('the candidates are the walk’s leaves, each with its path, in the walk’s order', () => {
		const { sequence } = fc.letrec<{
			sexp: Sexp;
			branch: Sexp[];
			sequence: Sexp[];
		}>((tie) => ({
			sexp: fc.oneof(
				{ depthSize: 'small' },
				fc.oneof(
					fc.constantFrom(
						'x',
						'x',
						'*',
						"'",
						'`',
						',@',
						'.',
						'define',
						'constructor',
						String.raw`"a\nb"`,
						'λ',
						'▁',
					),
					fc.string({ unit: 'binary' }),
				),
				tie('branch'),
			),
			branch: fc.array(tie('sexp'), { maxLength: 4 }),
			sequence: fc.array(tie('sexp'), { maxLength: 4 }),
		}));
		fc.assert(
			fc.property(sequence, (tree) => {
				const visits: { sexp: Sexp; path: SexpPath }[] = [];
				walkSexps(tree, (sexp, path) => {
					visits.push({ sexp, path });
				});
				expect(collectCandidates(tree)).toEqual(
					visits
						.filter((visit) => typeof visit.sexp === 'string')
						.map((visit) => ({ path: visit.path, text: visit.sexp })),
				);
			}),
		);
	});

	it('every candidate’s path reads back its own text', () => {
		const { sequence } = fc.letrec<{
			sexp: Sexp;
			branch: Sexp[];
			sequence: Sexp[];
		}>((tie) => ({
			sexp: fc.oneof(
				{ depthSize: 'small' },
				fc.oneof(
					fc.constantFrom('x', 'x', "'", '.', ',@', 'car', 'cdr'),
					fc.string({ unit: 'binary' }),
				),
				tie('branch'),
			),
			branch: fc.array(tie('sexp'), { maxLength: 12 }),
			sequence: fc.array(tie('sexp'), { maxLength: 12 }),
		}));
		fc.assert(
			fc.property(sequence, (tree) => {
				expect(
					collectCandidates(tree).every(
						(candidate) => sexpAt(tree, candidate.path) === candidate.text,
					),
				).toBe(true);
			}),
		);
	});

	it('every candidate and the array are frozen', () => {
		const { sequence } = fc.letrec<{
			sexp: Sexp;
			branch: Sexp[];
			sequence: Sexp[];
		}>((tie) => ({
			sexp: fc.oneof(
				{ depthSize: 'small' },
				fc.constantFrom('x', "'", '.'),
				tie('branch'),
			),
			branch: fc.array(tie('sexp'), { maxLength: 4 }),
			sequence: fc.array(tie('sexp'), { maxLength: 4 }),
		}));
		fc.assert(
			fc.property(sequence, (tree) => {
				const candidates = collectCandidates(tree);
				expect(
					Object.isFrozen(candidates) &&
						candidates.every((candidate) => Object.isFrozen(candidate)),
				).toBe(true);
			}),
		);
	});
});
