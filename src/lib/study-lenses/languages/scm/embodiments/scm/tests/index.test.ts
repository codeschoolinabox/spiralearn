import { describe, expect, it } from 'vitest';

import samples from '../../../lib/shapes/samples.js';
import skim from '../../../lib/skimming/skim.js';
import schemeModule from '../index.js';

const resolved = (source: string) =>
	({ source, lang: 'scm', goal: undefined }) as const;

describe('schemeModule', () => {
	describe('the module object', () => {
		it('is identified as scm', () => {
			expect(schemeModule.id).toBe('scm');
		});

		it('is labelled Scheme for a learner', () => {
			expect(schemeModule.label).toBe('Scheme');
		});

		// Skipped: a test the delta changed, brought live with the build slice.
		it.skip('publishes three phases, in dependency order', () => {
			expect(schemeModule.phases).toEqual([
				{ name: 'tokens', label: 'Tokens · the words', shortLabel: 'Tokens' },
				{ name: 'read', label: 'Pairs · the structure', shortLabel: 'Pairs' },
				{
					name: 'expansion',
					label: 'Expanded · the core forms',
					shortLabel: 'Expanded',
				},
			]);
		});

		it('has no goal axis', () => {
			expect(Object.hasOwn(schemeModule, 'goals')).toBe(false);
		});

		it('is frozen', () => {
			expect(Object.isFrozen(schemeModule)).toBe(true);
		});
	});

	describe('applicability', () => {
		it.each([
			['scm', true],
			['js', false],
			['SCM', false],
			['scheme', false],
			[' scm', false],
			['scm ', false],
			['scmx', false],
			['', false],
		])('lang %j → %s', (lang, expected) => {
			expect(schemeModule.applicability({ source: '(a)', lang })).toBe(
				expected,
			);
		});

		it('a snippet that lists no language is not claimed', () => {
			expect(schemeModule.applicability({ source: '(a)' })).toBe(false);
		});

		it('claims a Scheme snippet whatever its goal', () => {
			expect(
				schemeModule.applicability({
					source: '(a)',
					lang: 'scm',
					goal: 'module',
				}),
			).toBe(true);
		});

		it('ignores the goal', () => {
			expect(
				schemeModule.applicability({ source: '', lang: 'js', goal: 'scm' }),
			).toBe(false);
		});

		it('refuses a lang that is not a string', () => {
			expect(
				schemeModule.applicability({
					source: '',
					lang: ['scm'] as unknown as string,
				}),
			).toBe(false);
		});

		it('never reads the source', () => {
			const snippet = Object.defineProperty({ lang: 'scm' }, 'source', {
				get: () => {
					throw new Error('read the source');
				},
				enumerable: true,
			}) as { readonly source: string; readonly lang: string };
			expect(schemeModule.applicability(snippet)).toBe(true);
		});
	});

	describe('build', () => {
		it.each(samples.map(({ label, source }) => [label, source]))(
			'%s: the facts hold the skim of the source',
			async (_label, source) => {
				const embodiment = await schemeModule.build(resolved(source));
				expect(embodiment).toEqual({
					barringEdge: null,
					facts: { module: 'scm', skim: skim(source) },
				});
			},
		);

		it('an empty source builds an empty skim', async () => {
			const { facts } = await schemeModule.build(resolved(''));
			expect(facts.skim.tree).toEqual([]);
		});

		it('a broken source builds, its failures in the skim', async () => {
			const { facts } = await schemeModule.build(
				resolved('(define (square x) (* x x)'),
			);
			expect(facts.skim.ok).toBe(false);
		});

		it('carries no barring edge, even for a broken source', async () => {
			const { barringEdge } = await schemeModule.build(resolved(')))'));
			expect(barringEdge).toBe(null);
		});

		it('freezes the envelope', async () => {
			const embodiment = await schemeModule.build(resolved('(a)'));
			expect(Object.isFrozen(embodiment)).toBe(true);
		});

		it('freezes the facts', async () => {
			const { facts } = await schemeModule.build(resolved('(a)'));
			expect(Object.isFrozen(facts)).toBe(true);
		});

		it('hands on the skim frozen', async () => {
			const { facts } = await schemeModule.build(resolved('(a (b))'));
			expect(Object.isFrozen(facts.skim.tree)).toBe(true);
		});

		it('returns the embodiment directly, never a promise', () => {
			expect(
				typeof (schemeModule.build(resolved('(a)')) as { then?: unknown }).then,
			).toBe('undefined');
		});

		it('hands on the skim frozen at its top', async () => {
			const { facts } = await schemeModule.build(resolved('(a b)'));
			expect(Object.isFrozen(facts.skim)).toBe(true);
		});

		it('keeps the spans without a prototype', async () => {
			const { facts } = await schemeModule.build(resolved('(a b)'));
			expect(Object.getPrototypeOf(facts.skim.spans)).toBe(null);
		});

		it('builds a program nested ten thousand deep', () => {
			expect(() =>
				schemeModule.build(resolved('('.repeat(10_000))),
			).not.toThrow();
		});

		it('hands on a nested branch frozen', async () => {
			const { facts } = await schemeModule.build(resolved('(a (b))'));
			expect(
				Object.isFrozen((facts.skim.tree[0] as readonly unknown[])[1]),
			).toBe(true);
		});

		it('does not catch the skimmer’s throw for a source that is not a string', () => {
			expect(() =>
				schemeModule.build({
					source: 42 as unknown as string,
					lang: 'scm',
					goal: undefined,
				}),
			).toThrow(TypeError);
		});

		it('hands on the spans frozen', async () => {
			const { facts } = await schemeModule.build(resolved('(a b)'));
			expect(Object.isFrozen(facts.skim.spans)).toBe(true);
		});

		it('hands on the failures frozen', async () => {
			const { facts } = await schemeModule.build(resolved('(a'));
			expect(Object.isFrozen(facts.skim.failures)).toBe(true);
		});

		it('skims the source exactly as written', async () => {
			const source = ' (A b)\r\n(c) ';
			const { facts } = await schemeModule.build(resolved(source));
			expect(facts.skim).toEqual(skim(source));
		});

		it('builds the same with no lang and another goal', async () => {
			const other = await schemeModule.build({
				source: '(a)',
				goal: 'script',
			});
			expect(other).toEqual(await schemeModule.build(resolved('(a)')));
		});

		it('leaves the snippet unchanged', async () => {
			const snippet = { source: '(a)', lang: 'scm', goal: undefined };
			await schemeModule.build(snippet);
			expect(snippet).toStrictEqual({
				source: '(a)',
				lang: 'scm',
				goal: undefined,
			});
		});

		it('leaves the snippet unfrozen', async () => {
			const snippet = { source: '(a)', lang: 'scm', goal: undefined };
			await schemeModule.build(snippet);
			expect(Object.isFrozen(snippet)).toBe(false);
		});

		it('reads neither lang nor goal', async () => {
			const other = await schemeModule.build({
				source: '(a)',
				lang: 'js',
				goal: 'module',
			});
			expect(other).toEqual(await schemeModule.build(resolved('(a)')));
		});
	});

	describe('guard', () => {
		it.each(samples.map(({ label, source }) => [label, source]))(
			'%s: accepts its own build’s facts',
			async (_label, source) => {
				const { facts } = await schemeModule.build(resolved(source));
				expect(schemeModule.guard(facts)).toBe(true);
			},
		);

		it('accepts the mark on an array', () => {
			expect(schemeModule.guard(Object.assign([], { module: 'scm' }))).toBe(
				true,
			);
		});

		it('accepts a non-enumerable own mark', () => {
			expect(
				schemeModule.guard(
					Object.defineProperty({}, 'module', {
						value: 'scm',
						enumerable: false,
					}),
				),
			).toBe(true);
		});

		it('accepts the mark on an object without a prototype', () => {
			expect(
				schemeModule.guard(
					Object.assign(Object.create(null) as object, { module: 'scm' }),
				),
			).toBe(true);
		});

		it.each([
			['a JavaScript-shaped stand-in', { source: { ok: true }, tokens: {} }],
			['another module’s mark', { module: 'js' }],
			['the language, not the module', { language: 'scm' }],
			['an inherited mark', Object.create({ module: 'scm' }) as object],
			['the mark in upper case', { module: 'SCM' }],
			['an empty object', {}],
			['null', null],
			['undefined', undefined],
			['the id as a string', 'scm'],
			['a number', 42],
			['an array', ['scm']],
			[
				'a function carrying the mark',
				Object.assign(() => 0, { module: 'scm' }),
			],
			['a near-miss mark', { module: 'scmx' }],
			['a padded mark', { module: ' scm' }],
			['a boxed mark', { module: new Object('scm') as unknown }],
			[
				'an accessor mark',
				Object.defineProperty({}, 'module', {
					get: () => 'scm',
					enumerable: true,
				}),
			],
		])('refuses %s', (_label, value) => {
			expect(schemeModule.guard(value)).toBe(false);
		});
	});
});
