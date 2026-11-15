// @vitest-environment jsdom

/**
 * Examples for the bench: its controls at mount, the program's two ways in,
 * a run from its reading to its result, Stop, the printing cap, and the state
 * kept across a reload.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import mountSandbox from '../mount-sandbox.js';

const CORPUS = [
	{ level: 'l0-a', file: 'one.scm', source: '(+ 1 2)' },
	{ level: 'l1-b', file: 'two.scm', source: '(* 2 3)' },
];

const STORE_KEY = 'scm-evaluators-sandbox';

function mount(): HTMLElement {
	const host = document.createElement('div');
	document.body.append(host);
	mountSandbox(host, CORPUS);
	return host;
}

function control<T extends Element>(host: HTMLElement, label: string): T {
	const found = host.querySelector<T>(`[aria-label="${label}"]`);
	if (found === null) throw new Error(`no control labelled ${label}`);
	return found;
}

function texts(list: Element): readonly string[] {
	return Array.from(list.children, (item) => item.textContent ?? '');
}

function type(host: HTMLElement, label: string, text: string): void {
	const field = control<HTMLInputElement | HTMLTextAreaElement>(host, label);
	field.value = text;
	field.dispatchEvent(new Event('input', { bubbles: true }));
}

function pick(host: HTMLElement, value: string): void {
	const select = control<HTMLSelectElement>(host, 'corpus program');
	select.value = value;
	select.dispatchEvent(new Event('change', { bubbles: true }));
}

async function run(host: HTMLElement, source: string): Promise<void> {
	type(host, 'source', source);
	control<HTMLButtonElement>(host, 'Run').click();
	await settled(host);
}

// WHY a long wait: a run settles when its status says so, however long the
// machine is loaded; waitFor's default second failed a 10,005-step run under
// a parallel unit run. The two 10,005-step rows also raise `seconds` to
// SETTLE_MS: the 5-second default is wall-clock, and under load it ended
// their run as timeout before its steps. A run that never settles fails at
// the default 5 s test timeout, or at SETTLE_MS on those two rows.
const SETTLE_MS = 60_000;

async function settled(host: HTMLElement): Promise<void> {
	await vi.waitFor(
		() => {
			expect(control(host, 'status').textContent).toMatch(
				/^(done|refused|not read)/,
			);
		},
		{ timeout: SETTLE_MS },
	);
}

afterEach(() => {
	vi.restoreAllMocks();
	sessionStorage.clear();
	document.body.replaceChildren();
});

describe('mountSandbox', () => {
	describe('at mount', () => {
		it('lists every corpus program as level/file after the typing option', () => {
			expect(
				Array.from(
					control<HTMLSelectElement>(mount(), 'corpus program').options,
					(option) => option.text,
				),
			).toEqual(['— type a program —', 'l0-a/one.scm', 'l1-b/two.scm']);
		});

		it('names the one evaluator', () => {
			expect(control(mount(), 'evaluator').textContent).toBe(
				'evaluator: substitution',
			);
		});

		it('has a checkbox for each gate and each rewrite rule, all checked', () => {
			const boxes = mount().querySelectorAll<HTMLInputElement>(
				'input[type="checkbox"]',
			);
			// A Map compares by its entries, not their order: the rules' order is unruled.
			expect(
				new Map(
					Array.from(boxes, (box) => [
						box.getAttribute('aria-label'),
						box.checked,
					]),
				),
			).toEqual(
				new Map(
					[
						'form',
						'define',
						'value',
						'modelBreak',
						'error',
						'rewrite.primitive',
						'rewrite.compound',
						'rewrite.apply',
						'rewrite.name',
						'rewrite.lambda',
						'rewrite.quote',
						'rewrite.if',
						'rewrite.cond',
						'rewrite.and',
						'rewrite.or',
						'rewrite.let',
						'rewrite.begin',
					].map((label) => [label, true]),
				),
			);
		});

		it('seconds starts empty', () => {
			expect(control<HTMLInputElement>(mount(), 'seconds').value).toBe('');
		});

		it('steps starts at 100000', () => {
			expect(control<HTMLInputElement>(mount(), 'steps').value).toBe('100000');
		});

		it('Stop starts disabled', () => {
			expect(control(mount(), 'Stop').hasAttribute('disabled')).toBe(true);
		});
	});

	describe('the program', () => {
		it('a pick → its source in the text box', () => {
			const host = mount();
			pick(host, 'l1-b/two.scm');
			expect(control<HTMLTextAreaElement>(host, 'source').value).toBe(
				'(* 2 3)',
			);
		});

		it('the typing option picked → the source left as it is', () => {
			const host = mount();
			pick(host, 'l1-b/two.scm');
			pick(host, '');
			expect(control<HTMLTextAreaElement>(host, 'source').value).toBe(
				'(* 2 3)',
			);
		});

		it('the typing option picked → kept with no pick', () => {
			pick(mount(), '');
			expect(JSON.parse(sessionStorage.getItem(STORE_KEY) ?? 'null')).toEqual({
				source: '',
				pick: null,
			});
		});

		it('typing → the pick dropped', () => {
			const host = mount();
			pick(host, 'l1-b/two.scm');
			type(host, 'source', '(* 2 4)');
			expect(control<HTMLSelectElement>(host, 'corpus program').value).toBe('');
		});
	});

	describe('a run', () => {
		describe('happy path', () => {
			it('a program → its value in the result', async () => {
				const host = mount();
				await run(host, '(define (sq x) (* x x)) (sq 3)');
				expect(texts(control(host, 'result'))).toContain('value: 9');
			});

			it('a program → one line per event, in order', async () => {
				const host = mount();
				await run(host, '(+ 1 2)');
				expect(texts(control(host, 'events'))).toEqual([
					'#1 form $.0 (+ 1 2)',
					'#2 rewrite primitive depth 0 $.0 (+ 1 2) → 3',
					'#3 value $.0 3',
				]);
			});

			it('the status reads done', async () => {
				const host = mount();
				await run(host, '(+ 1 2)');
				expect(control(host, 'status').textContent).toBe('done');
			});

			it('applicability is shown', async () => {
				const host = mount();
				await run(host, '(+ 1 2)');
				expect(control(host, 'applicability').textContent).toBe(
					'applicability: true',
				);
			});
		});

		describe('the gates', () => {
			it('rewrite.primitive off → no primitive line, steps contiguous', async () => {
				const host = mount();
				control<HTMLInputElement>(host, 'rewrite.primitive').click();
				await run(host, '(+ 1 2)');
				expect(texts(control(host, 'events'))).toEqual([
					'#1 form $.0 (+ 1 2)',
					'#2 value $.0 3',
				]);
			});

			it('form off → no form line', async () => {
				const host = mount();
				control<HTMLInputElement>(host, 'form').click();
				await run(host, '(+ 1 2)');
				expect(texts(control(host, 'events'))).toEqual([
					'#1 rewrite primitive depth 0 $.0 (+ 1 2) → 3',
					'#2 value $.0 3',
				]);
			});
		});

		describe('edge cases', () => {
			it('applicability false → shown, and the run still goes on', async () => {
				const host = mount();
				await run(host, '(let* ((x 1)) x)');
				expect([
					control(host, 'applicability').textContent,
					texts(control(host, 'result'))[0],
				]).toEqual(['applicability: false', 'outcome: error']);
			});

			it('a second run → only its own lines', async () => {
				const host = mount();
				await run(host, '(+ 1 2)');
				await run(host, '(');
				expect([
					texts(control(host, 'events')),
					control(host, 'applicability').textContent,
				]).toEqual([[], '']);
			});

			it('markup in the source → shown as text, no element made', async () => {
				const host = mount();
				await run(host, "'<b>");
				expect(host.querySelector('b')).toBeNull();
			});

			it(
				'a run past the cap → 10,000 lines, then the count of the rest',
				async () => {
					const host = mount();
					type(host, 'steps', '10005');
					type(host, 'seconds', String(SETTLE_MS / 1000));
					await run(host, '(define (f) (f)) (f)');
					const events = control(host, 'events');
					expect([
						events.lastElementChild?.previousElementSibling?.textContent,
						events.lastElementChild?.textContent,
					]).toEqual([
						'#10000 rewrite compound depth 0 $.0.1.1.0 (f) → (f)',
						'… 5 more events not printed',
					]);
				},
				SETTLE_MS + 5000,
			);

			it(
				'the printing cap → the run itself not cancelled',
				async () => {
					const host = mount();
					type(host, 'steps', '10005');
					type(host, 'seconds', String(SETTLE_MS / 1000));
					await run(host, '(define (f) (f)) (f)');
					expect(texts(control(host, 'result'))[0]).toBe(
						'outcome: iteration-limit',
					);
				},
				SETTLE_MS + 5000,
			);
		});

		describe('while a run is live', () => {
			it('Run is disabled', () => {
				const host = mount();
				type(host, 'steps', '10');
				type(host, 'source', '(define (f) (f)) (f)');
				control<HTMLButtonElement>(host, 'Run').click();
				expect(control(host, 'Run').hasAttribute('disabled')).toBe(true);
			});

			it('Stop → the run cancelled', async () => {
				const host = mount();
				type(host, 'source', '(define (f) (f)) (f)');
				control<HTMLButtonElement>(host, 'Run').click();
				await vi.waitFor(
					() => {
						expect(control(host, 'events').children.length).toBeGreaterThan(0);
					},
					{ timeout: SETTLE_MS },
				);
				control<HTMLButtonElement>(host, 'Stop').click();
				await settled(host);
				expect(texts(control(host, 'result'))[0]).toBe('outcome: cancel');
			});

			it('after the run → Run enabled, Stop disabled', async () => {
				const host = mount();
				await run(host, '(+ 1 2)');
				expect([
					control(host, 'Run').hasAttribute('disabled'),
					control(host, 'Stop').hasAttribute('disabled'),
				]).toEqual([false, true]);
			});
		});

		describe('errors', () => {
			it('a source that does not read → not read, its failures, no events', async () => {
				const host = mount();
				await run(host, '(');
				expect([
					control(host, 'status').textContent,
					texts(control(host, 'result')),
					texts(control(host, 'events')),
				]).toEqual(['not read', ['unclosed-list at 1:0'], []]);
			});

			it('steps out of range → the evaluator’s refusal, word for word', async () => {
				const host = mount();
				type(host, 'steps', '0');
				await run(host, '(+ 1 2)');
				expect(control(host, 'status').textContent).toBe(
					'refused: steps must be a positive whole number',
				);
			});

			it('steps emptied → absent, the run uses the default', async () => {
				const host = mount();
				type(host, 'steps', '');
				await run(host, '(+ 1 2)');
				expect(control(host, 'status').textContent).toBe('done');
			});

			it('seconds not a number → the evaluator’s refusal, word for word', async () => {
				const host = mount();
				type(host, 'seconds', 'soon');
				await run(host, '(+ 1 2)');
				expect(control(host, 'status').textContent).toBe(
					'refused: seconds must be a positive finite number',
				);
			});
		});
	});

	describe('kept state', () => {
		it('a pick → kept, and a new mount shows it again', () => {
			pick(mount(), 'l1-b/two.scm');
			document.body.replaceChildren();
			expect(control<HTMLSelectElement>(mount(), 'corpus program').value).toBe(
				'l1-b/two.scm',
			);
		});

		it('an edit → kept, and a new mount shows it again', () => {
			type(mount(), 'source', '(* 7 6)');
			document.body.replaceChildren();
			expect(control<HTMLTextAreaElement>(mount(), 'source').value).toBe(
				'(* 7 6)',
			);
		});

		it('a kept pick no corpus program has → dropped, its source kept', () => {
			sessionStorage.setItem(
				STORE_KEY,
				JSON.stringify({ source: '(gone)', pick: 'l9-x/gone.scm' }),
			);
			const host = mount();
			expect([
				control<HTMLSelectElement>(host, 'corpus program').value,
				control<HTMLTextAreaElement>(host, 'source').value,
			]).toEqual(['', '(gone)']);
		});

		it('kept text that is not a kept state → the initial state', () => {
			sessionStorage.setItem(STORE_KEY, '{not json');
			expect(control<HTMLTextAreaElement>(mount(), 'source').value).toBe('');
		});

		it('kept JSON with a source that is not a string → the initial state', () => {
			sessionStorage.setItem(
				STORE_KEY,
				JSON.stringify({ source: 5, pick: null }),
			);
			expect(control<HTMLTextAreaElement>(mount(), 'source').value).toBe('');
		});

		it('kept JSON with a pick that is neither a string nor null → the initial state', () => {
			sessionStorage.setItem(
				STORE_KEY,
				JSON.stringify({ source: '(x)', pick: 5 }),
			);
			expect(control<HTMLTextAreaElement>(mount(), 'source').value).toBe('');
		});

		it('storage that throws → the bench still runs', async () => {
			vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
				throw new Error('storage blocked');
			});
			vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
				throw new Error('storage blocked');
			});
			const host = mount();
			await run(host, '(+ 1 2)');
			expect(texts(control(host, 'result'))).toContain('value: 3');
		});
	});
});
