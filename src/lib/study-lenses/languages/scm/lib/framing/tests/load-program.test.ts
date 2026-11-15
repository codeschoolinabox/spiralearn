import { describe, expect, it } from 'vitest';

import type { DatumSequence } from '../../reading/types.js';
import loadProgram from '../load-program.js';

describe('loadProgram', () => {
	describe.skip('zero — the empty program', () => {
		it('[] → the state before any form', () => {
			expect(loadProgram([])).toStrictEqual({
				program: [],
				formIndex: -1,
				control: null,
				stack: null,
				frames: [{ id: 0, parent: null, bindings: Object.create(null) }],
				promises: [],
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

		it('control is null', () => {
			expect(loadProgram([{ k: 'integer', l: '1' }]).control).toBeNull();
		});
	});

	describe.skip('many — every program starts alike', () => {
		it.each([
			[[]],
			[[{ k: 'symbol', l: 'x' }]],
			[[{ k: 'integer', l: '1' }, null, [{ k: 'symbol', l: 'f' }, null]]],
		] as [DatumSequence][])('%j → the global frame alone', (program) => {
			expect(loadProgram(program).frames).toStrictEqual([
				{ id: 0, parent: null, bindings: Object.create(null) },
			]);
		});

		it.each([
			[[]],
			[[{ k: 'symbol', l: 'x' }]],
			[[{ k: 'integer', l: '1' }, null, [{ k: 'symbol', l: 'f' }, null]]],
		] as [DatumSequence][])('%j → nothing waiting', (program) => {
			expect(loadProgram(program).stack).toBeNull();
		});

		it('two loads share no frame store', () => {
			expect(loadProgram([]).frames).not.toBe(loadProgram([]).frames);
		});

		it('two loads share no global frame', () => {
			expect(loadProgram([]).frames[0]).not.toBe(loadProgram([]).frames[0]);
		});

		it('two loads share no promise store', () => {
			expect(loadProgram([]).promises).not.toBe(loadProgram([]).promises);
		});

		it('two loads share no heap', () => {
			expect(loadProgram([]).heap).not.toBe(loadProgram([]).heap);
		});
	});

	describe.skip('boundaries — the counters', () => {
		it('nextProcedureId is 0', () => {
			expect(loadProgram([]).nextProcedureId).toBe(0);
		});

		it('the promise store is empty', () => {
			expect(loadProgram([{ k: 'symbol', l: 'x' }]).promises).toHaveLength(0);
		});

		it('the heap is empty', () => {
			expect(loadProgram([{ k: 'symbol', l: 'x' }]).heap).toHaveLength(0);
		});
	});

	describe.skip('interfaces — the global frame and the freezing', () => {
		it("the global frame's bindings have a null prototype", () => {
			expect(
				Object.getPrototypeOf(loadProgram([]).frames[0]?.bindings),
			).toBeNull();
		});

		it('toString does not read as a bound name', () => {
			expect(
				(loadProgram([]).frames[0]?.bindings as Record<string, unknown>)[
					'toString'
				],
			).toBeUndefined();
		});

		it('the state is frozen', () => {
			expect(Object.isFrozen(loadProgram([]))).toBe(true);
		});

		it('the global frame is frozen', () => {
			expect(Object.isFrozen(loadProgram([]).frames[0])).toBe(true);
		});

		it("the global frame's bindings are frozen", () => {
			expect(Object.isFrozen(loadProgram([]).frames[0]?.bindings)).toBe(true);
		});

		it('the frame store is not frozen', () => {
			expect(Object.isFrozen(loadProgram([]).frames)).toBe(false);
		});

		it('the promise store is not frozen', () => {
			expect(Object.isFrozen(loadProgram([]).promises)).toBe(false);
		});

		it('the heap is not frozen', () => {
			expect(Object.isFrozen(loadProgram([]).heap)).toBe(false);
		});
	});
});
