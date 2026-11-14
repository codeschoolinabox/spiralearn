import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import type { SkimResult } from '../../../lib/skimming/types.js';
import describeNode from '../describe-node.js';
import type Pointing from '../types/pointing.js';

const SQUARE = skim('(define (square x) (* x x))');
const NOTHING: Pointing = { hovered: null, selected: null, focus: null };

const hovering = (path: string): Pointing => ({ ...NOTHING, hovered: path });
const selecting = (path: string): Pointing => ({
	hovered: null,
	selected: path,
	focus: path,
});

describe.skip('describeNode', () => {
	describe('Zero — nothing lit', () => {
		it('says there is nothing to draw for an empty program', () => {
			expect(describeNode(skim(''), NOTHING, false)).toBe(
				'Nothing to draw: the program is empty',
			);
		});

		it('says the same for a program of comments alone', () => {
			expect(
				describeNode(skim('; only a note\n#| and another |#'), NOTHING, false),
			).toBe('Nothing to draw: the program is empty');
		});

		it('counts one top-level part', () => {
			expect(describeNode(SQUARE, NOTHING, false)).toBe(
				'The whole program: 1 part',
			);
		});

		it('counts several top-level parts, leaves among them', () => {
			expect(
				describeNode(skim('(define x 1) x (display x)'), NOTHING, false),
			).toBe('The whole program: 3 parts');
		});

		it('says the whole program when the lit path names no part', () => {
			expect(describeNode(SQUARE, hovering('$.4'), false)).toBe(
				'The whole program: 1 part',
			);
		});

		it('does not read the focus', () => {
			expect(
				describeNode(
					SQUARE,
					{ hovered: null, selected: null, focus: '$.0.2' },
					false,
				),
			).toBe('The whole program: 1 part');
		});
	});

	describe('One — the lit part', () => {
		it('names a form, its parts, its head and its line', () => {
			expect(describeNode(SQUARE, hovering('$.0.2'), false)).toBe(
				'A form of 3 parts, headed by “*”, starting on line 1',
			);
		});

		it('names a leaf without its text', () => {
			expect(describeNode(SQUARE, hovering('$.0.2.1'), false)).toBe(
				'A leaf, starting on line 1',
			);
		});

		it('names an empty list', () => {
			expect(describeNode(skim('(a ())'), hovering('$.0.1'), false)).toBe(
				'An empty list, starting on line 1',
			);
		});

		it('says one part, not parts', () => {
			expect(describeNode(skim('(go)'), hovering('$.0'), false)).toBe(
				'A form of 1 part, headed by “go”, starting on line 1',
			);
		});

		it('names no head when the first element is a form', () => {
			expect(describeNode(skim('((f) x)'), hovering('$.0'), false)).toBe(
				'A form of 2 parts, starting on line 1',
			);
		});

		it('gives the line the part starts on', () => {
			expect(describeNode(skim('(a\n  (b c))'), hovering('$.0.1'), false)).toBe(
				'A form of 2 parts, headed by “b”, starting on line 2',
			);
		});
	});

	describe('Many — which part is lit', () => {
		it('the hover wins over the selection', () => {
			expect(
				describeNode(
					SQUARE,
					{ hovered: '$.0.1', selected: '$.0.2', focus: '$.0.2' },
					false,
				),
			).toBe('A form of 2 parts, headed by “square”, starting on line 1');
		});

		it('the selection is lit when nothing is hovered', () => {
			expect(describeNode(SQUARE, selecting('$.0'), false)).toBe(
				'A form of 3 parts, headed by “define”, starting on line 1',
			);
		});
	});

	describe('Boundary — shape only, long heads, missing spans', () => {
		it('names no head while shape only is on', () => {
			expect(describeNode(SQUARE, hovering('$.0.2'), true)).toBe(
				'A form of 3 parts, starting on line 1',
			);
		});

		it('describes a leaf the same in shape only', () => {
			expect(describeNode(SQUARE, hovering('$.0.0'), true)).toBe(
				'A leaf, starting on line 1',
			);
		});

		it('keeps a 14-character head whole', () => {
			expect(
				describeNode(skim('(fourteen-chars x)'), hovering('$.0'), false),
			).toBe(
				'A form of 2 parts, headed by “fourteen-chars”, starting on line 1',
			);
		});

		it('cuts a 15-character head to 14 with an ellipsis', () => {
			expect(
				describeNode(skim('(fifteen-chars-x x)'), hovering('$.0'), false),
			).toBe(
				'A form of 2 parts, headed by “fifteen-chars…”, starting on line 1',
			);
		});

		it('shows a head’s newline as a glyph', () => {
			expect(describeNode(skim('("a\nb" x)'), hovering('$.0'), false)).toBe(
				'A form of 2 parts, headed by “"a␊b"”, starting on line 1',
			);
		});

		it('quotes an abbreviation’s mark as written', () => {
			expect(describeNode(skim("'x"), hovering('$.0'), false)).toBe(
				"A form of 2 parts, headed by “'”, starting on line 1",
			);
		});

		it('quotes a head that looks like markup as typed', () => {
			expect(describeNode(skim('(<b>x</b> 1)'), hovering('$.0'), false)).toBe(
				'A form of 2 parts, headed by “<b>x</b>”, starting on line 1',
			);
		});

		it('says no line for a part with no span', () => {
			const result: SkimResult = {
				ok: true,
				tree: [['a']],
				spans: {},
				failures: [],
			};
			expect(describeNode(result, hovering('$.0'), false)).toBe(
				'A form of 1 part, headed by “a”',
			);
		});
	});
});
