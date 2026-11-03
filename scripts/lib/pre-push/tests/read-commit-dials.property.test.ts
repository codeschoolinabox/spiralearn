import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import readCommitDials from '../read-commit-dials.mjs';

// Body lines a commit body holds, settings-line pieces among them.
const LINES = [
	'',
	'what changed and why.',
	'work: software · twin-doc: none · ddd: on · tests: full · review: opus · security: off · prospective',
	'work: software · twin-doc: none · security: diff · prospective',
	'work: software · twin-doc: none · security: trace · prospective',
	'work: software · twin-doc: none · security: high · prospective',
	'work: software · twin-doc: none · security: · prospective',
	'work: software · twin-doc: none · security: off · security: trace · prospective',
	'work: software · twin-doc: none · ceremony: full · prospective',
	'work: software · twin-doc: none · nosecurity: trace · prospective',
	'work: draft · twin-doc: none',
	'work: software · twin-doc: none ·',
	'security: trace · prospective',
	'review: opus · retrospective',
	'  work: software, twin-doc: none, security: diff, prospective',
	'> work: software · twin-doc: none · security: trace · prospective',
];

const PROSE = [
	'',
	'what changed and why.',
	'security: trace · prospective',
	'> work: software · twin-doc: none · security: trace · prospective',
];

describe('readCommitDials', () => {
	it('reads the level of a body holding one settings line amid prose, whatever the prose', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...PROSE), { maxLength: 4 }),
				fc.array(fc.constantFrom(...PROSE), { maxLength: 4 }),
				fc.constantFrom('off', 'diff', 'trace'),
				(before, after, level) => {
					const body = [
						...before,
						'',
						`work: software · twin-doc: none · security: ${level} · prospective`,
						'',
						...after,
					];
					expect(readCommitDials(body)).toEqual({ kind: 'level', level });
				},
			),
		);
	});

	it('reads a body the same with a prose paragraph before or after it', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...LINES), { maxLength: 8 }),
				(body) => {
					const reading = readCommitDials(body);
					expect(
						readCommitDials(['what changed and why.', '', ...body]),
					).toEqual(reading);
					expect(
						readCommitDials([...body, '', 'what changed and why.']),
					).toEqual(reading);
				},
			),
		);
	});

	it('reads two complete settings lines in separate paragraphs as several, whatever their levels', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('off', 'diff', 'trace'),
				fc.constantFrom('off', 'diff', 'trace'),
				(first, second) => {
					expect(
						readCommitDials([
							`work: software · twin-doc: none · security: ${first} · prospective`,
							'',
							`work: software · twin-doc: none · security: ${second} · prospective`,
						]),
					).toEqual({ kind: 'several' });
				},
			),
		);
	});

	it.each([
		[[], { kind: 'no-settings-line' }],
		[
			[
				'work: software · twin-doc: none · security: diff · prospective',
				'',
				'work: software · twin-doc: none · security: trace · prospective',
			],
			{ kind: 'several' },
		],
		[
			[
				'work: draft · twin-doc: none',
				'work: software · twin-doc: none · security: trace · prospective',
			],
			{ kind: 'level', level: 'trace' },
		],
		[
			[
				'work: software · twin-doc: none ·',
				'security: diff · prospective',
				'',
				'what changed and why.',
			],
			{ kind: 'level', level: 'diff' },
		],
		[
			['work: software · twin-doc: none · ceremony: full · prospective'],
			{ kind: 'retired' },
		],
		[
			[
				'work: software · twin-doc: none · security: off · security: trace · prospective',
			],
			{ kind: 'no-level' },
		],
	])('%j → %j', (body, expected) => {
		expect(readCommitDials(body)).toEqual(expected);
	});

	it('never mutates the body', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...LINES), { maxLength: 8 }),
				(body) => {
					const before = [...body];
					readCommitDials(body);
					expect(body).toEqual(before);
				},
			),
		);
	});
});
