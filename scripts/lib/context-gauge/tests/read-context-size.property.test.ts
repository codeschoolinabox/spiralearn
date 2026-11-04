import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import readContextSize from '../read-context-size.mjs';

const BOUNDARY = '{"type":"system","subtype":"compact_boundary"}';

type Counts = { input: number; read: number; creation: number; model: string };

function line(counts: Counts, extra: Record<string, unknown> = {}): string {
	return JSON.stringify({
		type: 'assistant',
		...extra,
		message: {
			model: counts.model,
			usage: {
				input_tokens: counts.input,
				cache_read_input_tokens: counts.read,
				cache_creation_input_tokens: counts.creation,
			},
		},
	});
}

function sum(counts: Counts): number {
	return counts.input + counts.read + counts.creation;
}

function tail(lines: string[], fromStart = true) {
	return { text: lines.map((text) => `${text}\n`).join(''), fromStart };
}

function countsArbitrary() {
	const count = fc.integer({ min: 0, max: 2 ** 50 });
	return fc.record({
		input: count,
		read: count,
		creation: count,
		model: fc.string().filter((model) => model !== '<synthetic>'),
	});
}

function nonQualifyingArbitrary() {
	return fc.oneof(
		countsArbitrary().map((counts) => line(counts, { isSidechain: true })),
		countsArbitrary().map((counts) =>
			line(counts, { isApiErrorMessage: true }),
		),
		countsArbitrary().map((counts) =>
			line({ ...counts, model: '<synthetic>' }),
		),
		countsArbitrary().map((counts) =>
			line(counts).replace('"assistant"', '"user"'),
		),
		fc.constantFrom(
			'',
			'not json',
			'{"type":"user","message":{"content":"x"}}',
			'{"type":"system","subtype":"api_error"}',
			'{"type":"attachment","attachment":{"type":"hook_success"}}',
		),
	);
}

describe.skip('readContextSize', () => {
	it('the last of a run of qualifying lines decides, larger earlier ones included', () => {
		fc.assert(
			fc.property(
				fc.array(countsArbitrary(), { minLength: 1, maxLength: 8 }),
				(run) => {
					expect(readContextSize(tail(run.map((counts) => line(counts))))).toBe(
						sum(run[run.length - 1]),
					);
				},
			),
		);
	});

	it('lines that do not qualify, appended after a qualifying line, change nothing', () => {
		fc.assert(
			fc.property(
				countsArbitrary(),
				fc.array(nonQualifyingArbitrary(), { maxLength: 6 }),
				(counts, after) => {
					expect(readContextSize(tail([line(counts), ...after]))).toBe(
						sum(counts),
					);
				},
			),
		);
	});

	it('a compact boundary after the last qualifying line gives null', () => {
		fc.assert(
			fc.property(
				fc.array(countsArbitrary(), { maxLength: 6 }),
				fc.array(nonQualifyingArbitrary(), { maxLength: 6 }),
				(run, after) => {
					expect(
						readContextSize(
							tail([...run.map((counts) => line(counts)), BOUNDARY, ...after]),
						),
					).toBeNull();
				},
			),
		);
	});

	it('a reply after a compact boundary gives the reply’s sum', () => {
		fc.assert(
			fc.property(
				fc.array(countsArbitrary(), { maxLength: 6 }),
				countsArbitrary(),
				(before, reply) => {
					expect(
						readContextSize(
							tail([
								...before.map((counts) => line(counts)),
								BOUNDARY,
								line(reply),
							]),
						),
					).toBe(sum(reply));
				},
			),
		);
	});

	it('a tail that does not start the file never reads its first line, even one that qualifies', () => {
		fc.assert(
			fc.property(
				countsArbitrary(),
				fc.array(nonQualifyingArbitrary(), { maxLength: 6 }),
				(counts, after) => {
					expect(
						readContextSize(tail([line(counts), ...after], false)),
					).toBeNull();
				},
			),
		);
	});

	it('a tail that does not start the file still reads a qualifying line after its first', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					countsArbitrary().map((counts) => line(counts)),
					fc.constant(BOUNDARY),
					nonQualifyingArbitrary(),
				),
				countsArbitrary(),
				fc.array(nonQualifyingArbitrary(), { maxLength: 6 }),
				(first, counts, after) => {
					expect(
						readContextSize(tail([first, line(counts), ...after], false)),
					).toBe(sum(counts));
				},
			),
		);
	});
});
