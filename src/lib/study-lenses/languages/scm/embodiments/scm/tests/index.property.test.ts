import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import scan from '../../../lib/lib/lexing/scan.js';
import read from '../../../lib/reading/read.js';
import skim from '../../../lib/skimming/skim.js';
import schemeModule from '../index.js';

const sources = () =>
	fc.oneof(
		fc.constantFrom(
			'(define (square x) (* x x))',
			"'(1 2 . 3)",
			'(((',
			')))',
			'"foo (bar',
			'#;(a) b',
			'λ',
		),
		fc.string({ unit: 'binary', maxLength: 40 }),
		fc
			.array(
				fc.constantFrom('(', ')', '[', ']', "'", '`', ',@', '.', ' ', 'x'),
				{
					maxLength: 30,
				},
			)
			.map((parts) => parts.join('')),
	);

// The phase a source's failures bar from: the scan's first, then the read's.
const expectedEdge = (source: string) => {
	if (scan(source).failures.length > 0) return 'read';
	if (!read(source).ok) return 'expansion';
	return null;
};

describe('schemeModule — properties', () => {
	it('refuses every listed language but scm', () => {
		fc.assert(
			fc.property(
				fc.string().filter((lang) => lang !== 'scm'),
				(lang) => {
					expect(schemeModule.applicability({ source: '(a)', lang })).toBe(
						false,
					);
				},
			),
		);
	});

	it('claims scm whatever the source', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				expect(schemeModule.applicability({ source, lang: 'scm' })).toBe(true);
			}),
		);
	});

	it('the build never throws on a string source', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				await expect(
					Promise.resolve(
						schemeModule.build({ source, lang: 'scm', goal: undefined }),
					),
				).resolves.toBeDefined();
			}),
		);
	});

	it('the guard accepts its own build’s facts', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const { facts } = await schemeModule.build({
					source,
					lang: 'scm',
					goal: undefined,
				});
				expect(schemeModule.guard(facts)).toBe(true);
			}),
		);
	});

	it('the facts hold the skim of the source as written', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const { facts } = await schemeModule.build({
					source,
					lang: 'scm',
					goal: undefined,
				});
				expect(facts.skim).toEqual(skim(source));
			}),
		);
	});

	it('the same source builds an equal embodiment', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const snippet = { source, lang: 'scm', goal: undefined };
				expect(await schemeModule.build(snippet)).toEqual(
					await schemeModule.build(snippet),
				);
			}),
		);
	});

	// Skipped: the build slice's rules; the worker brings them live.
	it.skip('the tokens are the scan of the source as written', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const { facts } = await schemeModule.build({
					source,
					lang: 'scm',
					goal: undefined,
				});
				expect(facts.tokens).toEqual(scan(source));
			}),
		);
	});

	// Skipped: the build slice's rules; the worker brings them live.
	it.skip('the edge falls exactly where the scan and the read say', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const { barringEdge } = await schemeModule.build({
					source,
					lang: 'scm',
					goal: undefined,
				});
				expect(barringEdge?.from ?? null).toBe(expectedEdge(source));
			}),
		);
	});

	// Skipped: the build slice's rules; the worker brings them live.
	it.skip('expands exactly the programs the read accepts', async () => {
		await fc.assert(
			fc.asyncProperty(sources(), async (source) => {
				const { facts } = await schemeModule.build({
					source,
					lang: 'scm',
					goal: undefined,
				});
				expect(facts.expansion === null).toBe(!read(source).ok);
			}),
		);
	});

	it('accepts a value with an own module key exactly when it is strictly scm', () => {
		fc.assert(
			fc.property(
				fc.record({ module: fc.oneof(fc.constant('scm'), fc.anything()) }),
				(value) => {
					expect(schemeModule.guard(value)).toBe(value.module === 'scm');
				},
			),
		);
	});

	it('refuses every value without its own scm mark', () => {
		fc.assert(
			fc.property(
				fc
					.anything()
					.filter(
						(value) =>
							typeof value !== 'object' ||
							value === null ||
							!Object.hasOwn(value, 'module') ||
							(value as { module?: unknown }).module !== 'scm',
					),
				(value) => {
					expect(schemeModule.guard(value)).toBe(false);
				},
			),
		);
	});
});
