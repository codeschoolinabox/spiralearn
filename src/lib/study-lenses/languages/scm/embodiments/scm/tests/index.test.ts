import { describe, expect, it } from 'vitest';

import hasMachineVocabulary from '../../../../../orchestrate/has-machine-vocabulary.js';
import expand from '../../../lib/expanding/expand.js';
import scan from '../../../lib/lib/lexing/scan.js';
import read from '../../../lib/reading/read.js';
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

		it('publishes three phases, in dependency order', () => {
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
			'%s: the facts hold each stage of the source',
			async (_label, source) => {
				const { facts } = await schemeModule.build(resolved(source));
				const reading = read(source);
				expect(facts).toEqual({
					module: 'scm',
					tokens: scan(source),
					read: reading,
					skim: skim(source),
					expansion: reading.ok ? expand(skim(source)) : null,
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

		it('bars from expansion for a source the read refuses', async () => {
			const { barringEdge } = await schemeModule.build(resolved(')))'));
			expect(barringEdge).toEqual({
				from: 'expansion',
				cause: {
					stage: 'read',
					framing: 'the pieces do not fit together here',
					message: 'unexpected-close',
					offset: 0,
					position: { line: 1, column: 0 },
				},
			});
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

		it('does not catch the scanner’s throw for a source that is not a string', () => {
			const build = () =>
				schemeModule.build({
					source: 42 as unknown as string,
					lang: 'scm',
					goal: undefined,
				});
			expect(build).toThrow(TypeError);
			expect(build).toThrow(/^scan: /);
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

	describe('build — the stages and the barring edge', () => {
		const SCAN_FRAMING = 'something here is not a word Scheme knows';
		const READ_FRAMING = 'the pieces do not fit together here';

		it.each([['(a)'], [''], ['(let)'], ['(define (square x) (* x x))']])(
			'%j: no barring edge',
			async (source) => {
				const { barringEdge } = await schemeModule.build(resolved(source));
				expect(barringEdge).toBe(null);
			},
		);

		it.each([
			['"a', 'unterminated-string', 0],
			[String.raw`"a\q"`, 'invalid-escape', 2],
			['#| x', 'unterminated-block-comment', 0],
			['1/3', 'unreadable-token', 0],
			[String.raw`#\a`, 'unreadable-token', 0],
		])(
			'%j: a scan failure bars from read, cause %s at %d',
			async (source, message, offset) => {
				const { barringEdge } = await schemeModule.build(resolved(source));
				expect(barringEdge).toEqual({
					from: 'read',
					cause: {
						stage: 'scan',
						framing: SCAN_FRAMING,
						message,
						offset,
						position: { line: 1, column: offset },
					},
				});
			},
		);

		it.each([
			['(', 'unclosed-list', 0],
			[')', 'unexpected-close', 0],
			['(]', 'delimiter-mismatch', 1],
			["'", 'dangling-prefix', 0],
			['#;', 'dangling-prefix', 0],
			['(a . b c)', 'misplaced-dot', 3],
		])(
			'%j: a read refusal bars from expansion, cause %s at %d',
			async (source, message, offset) => {
				const { barringEdge } = await schemeModule.build(resolved(source));
				expect(barringEdge).toEqual({
					from: 'expansion',
					cause: {
						stage: 'read',
						framing: READ_FRAMING,
						message,
						offset,
						position: { line: 1, column: offset },
					},
				});
			},
		);

		it('takes the scan failure over the read refusal it also causes', async () => {
			const { barringEdge, facts } = await schemeModule.build(
				resolved('(a "x'),
			);
			expect(barringEdge?.from).toBe('read');
			expect(barringEdge?.cause.message).toBe('unterminated-string');
			expect(barringEdge?.cause.offset).toBe(3);
			expect(facts.read.ok).toBe(false);
		});

		it('places the cause on the failure’s own line', async () => {
			const { barringEdge } = await schemeModule.build(resolved('a\n)'));
			expect(barringEdge?.cause.position).toEqual({ line: 2, column: 0 });
		});

		it('places a scan failure on its own line', async () => {
			const { barringEdge } = await schemeModule.build(resolved('a\n"b'));
			expect(barringEdge).toEqual({
				from: 'read',
				cause: {
					stage: 'scan',
					framing: SCAN_FRAMING,
					message: 'unterminated-string',
					offset: 2,
					position: { line: 2, column: 0 },
				},
			});
		});

		it('counts the offset in UTF-16 code units', async () => {
			const { barringEdge } = await schemeModule.build(resolved('😀 )'));
			expect(barringEdge?.cause.offset).toBe(3);
			expect(barringEdge?.cause.position).toEqual({ line: 1, column: 3 });
		});

		it('copies a scan failure’s position rather than handing on the span’s own', async () => {
			const { barringEdge, facts } = await schemeModule.build(resolved('"a'));
			expect(barringEdge?.cause.position).toEqual({ line: 1, column: 0 });
			expect(barringEdge?.cause.position).not.toBe(
				facts.tokens.failures[0]?.span.startPosition,
			);
		});

		it('copies the position rather than handing on the span’s own', async () => {
			const { barringEdge, facts } = await schemeModule.build(resolved(')'));
			expect(barringEdge?.cause.position).not.toBe(
				facts.read.ok === false
					? facts.read.failures[0].span.startPosition
					: undefined,
			);
		});

		it('names only a published phase as the edge', async () => {
			const names = schemeModule.phases.map((phase) => phase.name);
			for (const source of ['(', '"a', ')', '1/3']) {
				const { barringEdge } = await schemeModule.build(resolved(source));
				expect(names).toContain(barringEdge?.from);
			}
		});

		it('expands only a program the read accepts', async () => {
			const refused = await schemeModule.build(resolved('(a . b c)'));
			const accepted = await schemeModule.build(resolved('(let ((x 1)) x)'));
			expect(refused.facts.expansion).toBe(null);
			expect(accepted.facts.expansion).toEqual(expand(skim('(let ((x 1)) x)')));
		});

		it('sets no edge for an expansion that flags a form', async () => {
			const { barringEdge, facts } = await schemeModule.build(
				resolved('(let)'),
			);
			const flags = facts.expansion?.ok === true ? facts.expansion.flags : [];
			expect(flags).toHaveLength(1);
			expect(barringEdge).toBe(null);
		});

		// Depth 10,000 overflows the expander and not the reader or the skimmer on
		// vitest 2.1.9's default `forks` pool (the unit project sets none): a
		// child process on node's main-thread stack. Another pool's stack differs.
		it('publishes no expansion and no edge for a program too deep for the expander', async () => {
			const source = '('.repeat(10_000) + ')'.repeat(10_000);
			const { barringEdge, facts } = await schemeModule.build(resolved(source));
			expect(facts.read.ok).toBe(true);
			expect(facts.skim.ok).toBe(true);
			expect(facts.expansion).toBe(null);
			expect(barringEdge).toBe(null);
		});

		it('builds a balanced nest a thousand deep with its expansion', async () => {
			const source = '('.repeat(1000) + ')'.repeat(1000);
			const { facts } = await schemeModule.build(resolved(source));
			expect(facts.expansion?.ok).toBe(true);
		});

		it('freezes the tokens to the depth their type fixes', async () => {
			const { facts } = await schemeModule.build(resolved('(a "x'));
			const { tokens } = facts;
			const [token] = tokens.tokens;
			const [failure] = tokens.failures;
			expect(
				[
					tokens,
					tokens.tokens,
					tokens.failures,
					token,
					token?.span,
					token?.span.startPosition,
					token?.span.endPosition,
					failure,
					failure?.span,
					failure?.span.startPosition,
					failure?.span.endPosition,
				].every((value) => Object.isFrozen(value)),
			).toBe(true);
		});

		it('freezes the edge, its cause and its position', async () => {
			const { barringEdge } = await schemeModule.build(resolved(')'));
			expect(barringEdge).not.toBe(null);
			expect(
				[barringEdge, barringEdge?.cause, barringEdge?.cause.position].every(
					(value) => Object.isFrozen(value),
				),
			).toBe(true);
		});

		it('hands on the read, the skim and the expansion frozen', async () => {
			const { facts } = await schemeModule.build(resolved('(a (b))'));
			expect(facts.read).toBeDefined();
			expect(facts.expansion).toBeDefined();
			expect(
				[facts.read, facts.skim, facts.expansion].every((value) =>
					Object.isFrozen(value),
				),
			).toBe(true);
		});

		it('keeps the read’s spans without a prototype', async () => {
			const { facts } = await schemeModule.build(resolved('(a b)'));
			expect(facts.read.ok).toBe(true);
			expect(
				facts.read.ok === true && Object.getPrototypeOf(facts.read.byPath),
			).toBe(null);
		});

		it('reaches no Map or Set', async () => {
			const refused = await schemeModule.build(resolved('(a "x'));
			const accepted = await schemeModule.build(resolved('(let ((x 1)) x)'));
			const seen: unknown[] = [];
			const walk = (value: unknown, depth: number): void => {
				if (depth > 12 || typeof value !== 'object' || value === null) return;
				seen.push(value);
				for (const child of Object.values(value)) walk(child, depth + 1);
			};
			walk({ refused, accepted }, 0);
			expect(
				seen.some((value) => value instanceof Map || value instanceof Set),
			).toBe(false);
		});

		it('frames each stage in learner copy', async () => {
			const framings = await Promise.all(
				['"a', ')'].map(async (source) => {
					const { barringEdge } = await schemeModule.build(resolved(source));
					return barringEdge?.cause.framing ?? '';
				}),
			);
			expect(framings).toEqual([SCAN_FRAMING, READ_FRAMING]);
			const copy = [
				...framings,
				...schemeModule.phases.flatMap((phase) => [
					phase.label,
					phase.shortLabel,
				]),
			];
			expect(copy.some((text) => hasMachineVocabulary(text))).toBe(false);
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
