import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import pickRule from '../pick-rule.js';

describe('pickRule', () => {
	describe('no head → null', () => {
		it.each([['x'], ['()'], ['((f) a)'], ['("let" x)']])(
			'%s → null',
			(source) => {
				expect(
					pickRule({
						kind: 'copied',
						sexp: skim(source).tree[0] ?? [],
						from: '$.0',
						flag: null,
					}),
				).toBeNull();
			},
		);
	});

	describe('each rule keyword', () => {
		it.each([
			['(let ((x 1)) x)', 'let'],
			['(let () x)', 'let'],
			['(let)', 'let'],
			['(let ())', 'let'],
			['(let loop ((i 0)) i)', 'named-let'],
			['(let x)', 'named-let'],
			['(let* () x)', 'let*'],
			['(letrec () x)', 'letrec'],
			['(letrec* () x)', 'letrec*'],
			['(define (f) 1)', 'define-procedure'],
			['(define ())', 'define-procedure'],
			['(cond (else 1))', 'cond'],
			['(case k (else 1))', 'case'],
			['(and)', 'and'],
			['(or)', 'or'],
			['(when t a)', 'when'],
			['(unless t a)', 'unless'],
			['(do () (t))', 'do'],
		])('%s → %s', (source, rule) => {
			expect(
				pickRule({
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBe(rule);
		});
	});

	describe('heads no rule selects → null', () => {
		it.each([
			['(define x 1)'],
			['(define)'],
			['(quote x)'],
			["'x"],
			['(lambda () 1)'],
			['(if a b)'],
			['(set! x 1)'],
			['(begin 1)'],
			['`(a ,b)'],
			['(quasiquote a)'],
			['(unquote a)'],
			['(define-syntax s 1)'],
			['(delay x)'],
			['(f a)'],
			['(Let () x)'],
			['(toString a)'],
			['(__proto__ a)'],
			['(constructor a)'],
			['(scan-out a)'],
			['(named-let a)'],
			['(define-procedure a)'],
		])('%s → null', (source) => {
			expect(
				pickRule({
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBeNull();
		});
	});

	describe('built and minted pieces', () => {
		it('a built branch headed by a minted let → let', () => {
			expect(
				pickRule({
					kind: 'built',
					items: [
						{
							kind: 'minted',
							text: 'let',
							origin: { from: '$.0', rule: 'let*' },
						},
						{ kind: 'built', items: [], origin: { from: '$.0', rule: 'let*' } },
						{ kind: 'copied', sexp: 'x', from: '$.0.2', flag: null },
					],
					origin: { from: '$.0', rule: 'let*' },
				}),
			).toBe('let');
		});

		it('a built let whose second item is a minted leaf → named-let', () => {
			expect(
				pickRule({
					kind: 'built',
					items: [
						{
							kind: 'minted',
							text: 'let',
							origin: { from: '$.0', rule: 'do' },
						},
						{
							kind: 'minted',
							text: 'loop',
							origin: { from: '$.0', rule: 'do' },
						},
					],
					origin: { from: '$.0', rule: 'do' },
				}),
			).toBe('named-let');
		});

		it('a built define whose second item is a built branch → define-procedure', () => {
			expect(
				pickRule({
					kind: 'built',
					items: [
						{ kind: 'copied', sexp: 'define', from: '$.0.0', flag: null },
						{ kind: 'built', items: [], origin: { from: '$.0', rule: null } },
					],
					origin: { from: '$.0', rule: null },
				}),
			).toBe('define-procedure');
		});

		it('a minted leaf → null', () => {
			expect(
				pickRule({
					kind: 'minted',
					text: 'cond',
					origin: { from: '$.0', rule: 'cond' },
				}),
			).toBeNull();
		});
	});
});

describe('pickRule — the match is case-sensitive', () => {
	it.each([['(COND (else 1))'], ['(And)'], ['(LET () x)'], ['(Do () (t))']])(
		'%s → null',
		(source) => {
			expect(
				pickRule({
					kind: 'copied',
					sexp: skim(source).tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toBeNull();
		},
	);
});

describe('pickRule — every unknown keyword and quasiquote head is no rule', () => {
	it.each([
		['define-syntax'],
		['let-syntax'],
		['letrec-syntax'],
		['syntax-rules'],
		['syntax-error'],
		['define-record-type'],
		['define-values'],
		['let-values'],
		['let*-values'],
		['case-lambda'],
		['parameterize'],
		['guard'],
		['delay'],
		['delay-force'],
		['cons-stream'],
		['named-lambda'],
		['fluid-let'],
		['cond-expand'],
		['include'],
		['include-ci'],
		['import'],
		['define-library'],
		['`'],
		['quasiquote'],
		[','],
		['unquote'],
		[',@'],
		['unquote-splicing'],
	])('(%s x) → null', (head) => {
		expect(
			pickRule({ kind: 'copied', sexp: [head, 'x'], from: '$.0', flag: null }),
		).toBeNull();
	});
});

describe('pickRule — nothing handed in is frozen or mutated', () => {
	it('the form handed in is not frozen', () => {
		const form = {
			kind: 'copied' as const,
			sexp: ['let', [], 'x'],
			from: '$.0',
			flag: null,
		};

		pickRule(form);

		expect(Object.isFrozen(form)).toBe(false);
	});

	it("the form's sexp array and its nested branch are not frozen", () => {
		const bindings: string[] = [];
		const sexp = ['let', bindings, 'x'];

		pickRule({ kind: 'copied', sexp, from: '$.0', flag: null });

		expect([Object.isFrozen(sexp), Object.isFrozen(bindings)]).toStrictEqual([
			false,
			false,
		]);
	});

	it("the form's sexp is not mutated", () => {
		const sexp = ['define', ['f'], '1'];

		pickRule({ kind: 'copied', sexp, from: '$.0', flag: null });

		expect(sexp).toStrictEqual(['define', ['f'], '1']);
	});
});
