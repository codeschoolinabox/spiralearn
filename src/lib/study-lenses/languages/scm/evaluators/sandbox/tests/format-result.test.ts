/**
 * Examples for a result as its lines: each way a run ends, the lines that
 * appear only with an error or a model break, and the array frozen.
 */

import { describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import substitution from '../../substitution/index.js';
import formatResult from '../format-result.js';

type BenchResult = Parameters<typeof formatResult>[0];

async function resultOf(source: string): Promise<BenchResult> {
	const reading = read(source);
	if (!reading.ok) throw new Error(`does not read: ${source}`);
	const handle = substitution.main({ source, read: reading });
	if ('refused' in handle) throw new Error(handle.reason);
	return handle.result;
}

describe.skip('formatResult', () => {
	describe('each way a run ends', () => {
		it('complete → its value', async () => {
			expect(formatResult(await resultOf('(+ 1 2)'))).toEqual([
				'outcome: complete',
				'ok: true',
				'steps taken: 4',
				'events: 3',
				'value: 3',
			]);
		});

		it('a learner error → the error line', async () => {
			expect(formatResult(await resultOf('(car 5)'))).toEqual([
				'outcome: error',
				'ok: false',
				'steps taken: 2',
				'events: 2',
				'value: —',
				'error: wrong-type: car: argument 1 is not a pair',
			]);
		});

		it('a model break → the model-break line', async () => {
			expect(formatResult(await resultOf('(define x 1) (set! x 2)'))).toEqual([
				'outcome: model-break',
				'ok: false',
				'steps taken: 4',
				'events: 4',
				'value: —',
				'model break: set! at $.1',
			]);
		});
	});

	describe('edge cases', () => {
		it('a program of definitions only → value —', async () => {
			expect(formatResult(await resultOf('(define x 5)'))[4]).toBe('value: —');
		});

		it('a defect → its kind, defect', async () => {
			const result = await resultOf('(car 5)');
			expect(
				formatResult({
					...result,
					error: { kind: 'defect', message: 'the machine lost a pair' },
				})[5],
			).toBe('error: defect: the machine lost a pair');
		});

		it('a model break with no datum path → at —', async () => {
			const result = await resultOf('(define x 1) (set! x 2)');
			expect(
				formatResult({
					...result,
					modelBreak: { cause: 'set!', datumPath: null },
				})[5],
			).toBe('model break: set! at —');
		});

		it('markup in the value → copied as it is', async () => {
			expect(formatResult(await resultOf("'<b>"))[4]).toBe('value: <b>');
		});
	});

	describe('the array', () => {
		it('is frozen', async () => {
			expect(Object.isFrozen(formatResult(await resultOf('(+ 1 2)')))).toBe(
				true,
			);
		});
	});
});
