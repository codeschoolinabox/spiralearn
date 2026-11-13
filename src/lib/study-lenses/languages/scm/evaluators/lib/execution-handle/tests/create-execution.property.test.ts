import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import createExecution from '../create-execution.js';
import type ExecutionMode from '../types/execution-mode.js';
import type ResultOnlySource from '../types/result-only-source.js';

// WHY a counting source: each property states how often the factory calls
// the source's controls, so the source records its calls; it holds no logic
// beyond counting.
function countingSource(): ResultOnlySource<string> & {
	readonly starts: ExecutionMode[];
	readonly stops: () => number;
} {
	const starts: ExecutionMode[] = [];
	let stopped = 0;
	return {
		start(mode) {
			starts.push(mode);
		},
		stop() {
			stopped += 1;
		},
		result: Promise.resolve('done'),
		inertCancelResult: () => 'inert',
		sourceDefectResult: () => 'defect',
		starts,
		stops: () => stopped,
	};
}

describe.skip('createExecution — properties', () => {
	it('any number of cancels before a touch never starts the source', () => {
		fc.assert(
			fc.property(fc.integer({ min: 1, max: 10 }), (cancels) => {
				const source = countingSource();
				const handle = createExecution(source);
				// eslint-disable-next-line sonarjs/array-callback-without-return -- cancel returns nothing by contract; the array only repeats the call
				Array.from({ length: cancels }, handle.cancel);
				expect(source.starts).toHaveLength(0);
			}),
		);
	});

	it('any number of cancels before a touch never stops the source', () => {
		fc.assert(
			fc.property(fc.integer({ min: 1, max: 10 }), (cancels) => {
				const source = countingSource();
				const handle = createExecution(source);
				// eslint-disable-next-line sonarjs/array-callback-without-return -- cancel returns nothing by contract; the array only repeats the call
				Array.from({ length: cancels }, handle.cancel);
				expect(source.stops()).toBe(0);
			}),
		);
	});

	it('any number of awaits starts the source exactly once, in batch mode', async () => {
		await fc.assert(
			fc.asyncProperty(fc.integer({ min: 1, max: 10 }), async (awaits) => {
				const source = countingSource();
				const handle = createExecution(source);
				await Promise.all(Array.from({ length: awaits }, async () => handle));
				expect(source.starts).toStrictEqual(['batch']);
			}),
		);
	});

	it('any number of cancels after ignition stops the source exactly once', async () => {
		await fc.assert(
			fc.asyncProperty(fc.integer({ min: 1, max: 10 }), async (cancels) => {
				const source = countingSource();
				const handle = createExecution(source);
				const settled = handle.then(String);
				// eslint-disable-next-line sonarjs/array-callback-without-return -- cancel returns nothing by contract; the array only repeats the call
				Array.from({ length: cancels }, handle.cancel);
				await settled;
				expect(source.stops()).toBe(1);
			}),
		);
	});
});
