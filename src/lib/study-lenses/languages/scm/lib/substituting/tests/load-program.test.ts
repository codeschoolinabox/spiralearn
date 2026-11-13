import { describe, expect, it } from 'vitest';

import type { DatumSequence } from '../../reading/types.js';
import loadProgram from '../load-program.js';

describe('loadProgram', () => {
	describe.skip('zero — the empty program', () => {
		it('[] → the state before any form', () => {
			expect(loadProgram([])).toStrictEqual({
				program: [],
				formIndex: -1,
				expression: null,
				defining: null,
				globals: Object.create(null),
				heap: [],
				nextProcedureId: 0,
			});
		});
	});

	describe.skip('one — a program of one form', () => {
		it('the program is the sequence passed in', () => {
			const program: DatumSequence = [{ k: 'integer', l: '1' }];
			expect(loadProgram(program).program).toBe(program);
		});

		it('formIndex is -1', () => {
			expect(loadProgram([{ k: 'integer', l: '1' }]).formIndex).toBe(-1);
		});
	});

	describe.skip('many — every program starts alike', () => {
		it.each([
			[[]],
			[[{ k: 'symbol', l: 'x' }]],
			[[{ k: 'integer', l: '1' }, null, [{ k: 'symbol', l: 'f' }, null]]],
		] as [DatumSequence][])('%j → no expression yet', (program) => {
			expect(loadProgram(program).expression).toBeNull();
		});

		it('two loads share no heap', () => {
			expect(loadProgram([]).heap).not.toBe(loadProgram([]).heap);
		});

		it('two loads share no globals', () => {
			expect(loadProgram([]).globals).not.toBe(loadProgram([]).globals);
		});
	});

	describe.skip('interfaces — the globals and the freezing', () => {
		it('the globals have a null prototype', () => {
			expect(Object.getPrototypeOf(loadProgram([]).globals)).toBeNull();
		});

		it('toString does not read as a bound global', () => {
			expect(
				(loadProgram([]).globals as Record<string, unknown>)['toString'],
			).toBeUndefined();
		});

		it('the state is frozen', () => {
			expect(Object.isFrozen(loadProgram([]))).toBe(true);
		});

		it('the globals are frozen', () => {
			expect(Object.isFrozen(loadProgram([]).globals)).toBe(true);
		});

		it('the heap is not frozen', () => {
			expect(Object.isFrozen(loadProgram([]).heap)).toBe(false);
		});
	});
});
