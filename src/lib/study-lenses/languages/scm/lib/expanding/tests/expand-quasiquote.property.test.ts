import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import expandQuasiquote from '../expand-quasiquote.js';
import mintBranch from '../mint-branch.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';

const CONTEXT: WalkContext = { avoid: collectLeaves([]), forms: {} };

describe.skip('expandQuasiquote — properties', () => {
	it('a template holding no unquote-headed branch comes back as the given piece', () => {
		fc.assert(
			fc.property(
				fc.letrec<{ node: Sexp }>((tie) => ({
					node: fc.oneof(
						{ depthSize: 'small' },
						fc.constantFrom(
							'a',
							'λ',
							"'",
							'.',
							'unquote',
							',',
							'toString',
							String.raw`"a\nb"`,
						),
						fc
							.array(tie('node'), { maxLength: 3 })
							.filter(
								(items) =>
									!['unquote', ',', ',@', 'unquote-splicing'].includes(
										String(items[0]),
									),
							),
					),
				})).node,
				(template) => {
					const form: Piece = {
						kind: 'copied',
						sexp: ['`', template],
						from: '$.0',
						flag: null,
					};

					expect(
						expandQuasiquote(form, CONTEXT, (piece) =>
							mintBranch([piece], { from: '$.9', rule: 'let' }),
						),
					).toBe(form);
				},
			),
		);
	});

	it('expandCode is called once per level-0 unquote', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.constantFrom(
						'a',
						[',', 'b'],
						[',@', 'c'],
						['`', [',', 'd']],
						['q', [',', 'e']],
					),
					{
						maxLength: 6,
					},
				),
				(template) => {
					const seen: Piece[] = [];

					expandQuasiquote(
						{ kind: 'copied', sexp: ['`', template], from: '$.0', flag: null },
						CONTEXT,
						(piece) => {
							seen.push(piece);
							return piece;
						},
					);

					expect(seen).toHaveLength(
						template.filter(
							(item) =>
								Array.isArray(item) &&
								(item[0] === ',' || item[0] === ',@' || item[0] === 'q'),
						).length,
					);
				},
			),
		);
	});
});
