import { describe, expect, it } from 'vitest';

import makeClosure from '../make-closure.js';
import type LocatedDatum from '../types/located-datum.js';

describe('makeClosure', () => {
	describe.skip('zero — no parameters', () => {
		it('(lambda () 1) → a closure of no parameters', () => {
			expect(
				makeClosure(
					0,
					null,
					[],
					[{ datum: { k: 'integer', l: '1' }, path: '$.0.1.1.0' }],
					0,
					'$.0',
				),
			).toStrictEqual({
				type: 'closure',
				id: 0,
				name: null,
				parameters: [],
				body: [{ datum: { k: 'integer', l: '1' }, path: '$.0.1.1.0' }],
				frameId: 0,
				origin: '$.0',
			});
		});
	});

	describe.skip('one — a named closure of one parameter', () => {
		it('square, made in frame 0 → every field as given', () => {
			expect(
				makeClosure(
					3,
					'square',
					['x'],
					[{ datum: { k: 'symbol', l: 'x' }, path: '$.2.1.1.0' }],
					0,
					'$.2',
				),
			).toStrictEqual({
				type: 'closure',
				id: 3,
				name: 'square',
				parameters: ['x'],
				body: [{ datum: { k: 'symbol', l: 'x' }, path: '$.2.1.1.0' }],
				frameId: 0,
				origin: '$.2',
			});
		});
	});

	describe.skip('many — several parameters and body forms', () => {
		it('the parameters keep their order', () => {
			expect(
				makeClosure(
					0,
					null,
					['a', 'b', 'c'],
					[{ datum: { k: 'symbol', l: 'a' }, path: '$.0.1.1.0' }],
					0,
					'$.0',
				).parameters,
			).toStrictEqual(['a', 'b', 'c']);
		});

		it('the body keeps its order', () => {
			const first: LocatedDatum = {
				datum: { k: 'symbol', l: 'a' },
				path: '$.0.1.1.0',
			};
			const second: LocatedDatum = {
				datum: { k: 'symbol', l: 'b' },
				path: '$.0.1.1.1.0',
			};
			expect(
				makeClosure(0, null, ['a'], [first, second], 4, '$.0').body,
			).toStrictEqual([first, second]);
		});

		it('the frame it was made in is kept', () => {
			expect(
				makeClosure(
					1,
					null,
					[],
					[{ datum: { k: 'integer', l: '1' }, path: '$.0' }],
					7,
					'$.0',
				).frameId,
			).toBe(7);
		});
	});

	describe.skip('boundaries — new arrays, the same elements', () => {
		it('the parameters are a new array', () => {
			const parameters = ['x'];
			expect(
				makeClosure(
					0,
					null,
					parameters,
					[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
					0,
					'$.0',
				).parameters,
			).not.toBe(parameters);
		});

		it('the body is a new array', () => {
			const body: [LocatedDatum] = [
				{ datum: { k: 'symbol', l: 'x' }, path: '$.0' },
			];
			expect(makeClosure(0, null, [], body, 0, '$.0').body).not.toBe(body);
		});

		it("a body's located datum is the same object", () => {
			const located: LocatedDatum = {
				datum: { k: 'symbol', l: 'x' },
				path: '$.0',
			};
			expect(makeClosure(0, null, [], [located], 0, '$.0').body[0]).toBe(
				located,
			);
		});

		it('a later write to the parameters passed in does not reach it', () => {
			const parameters = ['x'];
			const closure = makeClosure(
				0,
				null,
				parameters,
				[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
				0,
				'$.0',
			);
			parameters.push('y');
			expect(closure.parameters).toStrictEqual(['x']);
		});

		it('two calls with equal arguments → not the same object', () => {
			const body: [LocatedDatum] = [
				{ datum: { k: 'symbol', l: 'x' }, path: '$.0' },
			];
			expect(makeClosure(0, null, [], body, 0, '$.0')).not.toBe(
				makeClosure(0, null, [], body, 0, '$.0'),
			);
		});
	});

	describe.skip('interfaces — frozen', () => {
		it('the closure is frozen', () => {
			expect(
				Object.isFrozen(
					makeClosure(
						0,
						null,
						[],
						[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
						0,
						'$.0',
					),
				),
			).toBe(true);
		});

		it('its parameters are frozen', () => {
			expect(
				Object.isFrozen(
					makeClosure(
						0,
						null,
						['x'],
						[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
						0,
						'$.0',
					).parameters,
				),
			).toBe(true);
		});

		it('its body is frozen', () => {
			expect(
				Object.isFrozen(
					makeClosure(
						0,
						null,
						[],
						[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
						0,
						'$.0',
					).body,
				),
			).toBe(true);
		});

		it('the arrays passed in are left unfrozen', () => {
			const parameters = ['x'];
			makeClosure(
				0,
				null,
				parameters,
				[{ datum: { k: 'symbol', l: 'x' }, path: '$.0' }],
				0,
				'$.0',
			);
			expect(Object.isFrozen(parameters)).toBe(false);
		});
	});
});
