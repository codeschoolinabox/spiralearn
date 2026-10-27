// @vitest-environment jsdom

/**
 * Tests for the slot-fill lens object: its gate, its fields, and the board its
 * `main` draws over a Scheme embodiment.
 *
 * @remarks
 * No property tests for the board — its JSDoc says why; the gate's property
 * test is `index.property.test.ts`. These tests pin the wiring — the regions,
 * the markup, the two-pick move, the controls and the working state. Layout
 * and look are the human's observation on the demo page, not jsdom's.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { cleanup, fireEvent, render, within } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Embodiment } from '../../../../../contracts/embodiments/types.js';
import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import seededRandom from '../../../../../lib/utils/seeded-random.js';
import hasMachineVocabulary from '../../../../../orchestrate/has-machine-vocabulary.js';
import schemeModule from '../../../embodiments/scm/index.js';
import skim from '../../../lib/skimming/skim.js';
import BLANK from '../blank.js';
import buildPuzzle from '../build-puzzle.js';
import slotFillLens from '../index.jsx';
import readSettings from '../read-settings.js';

afterEach(cleanup);

const SQUARE = '(define (square x) (* x x))';
const SQUARE_LEAVES = ['define', 'square', 'x', '*', 'x', 'x'];

const resolved = (source: string) =>
	({ source, lang: 'scm', goal: undefined }) as const;

async function mount(
	source: string,
	overrides: Partial<LensConfig> = {},
): Promise<HTMLElement> {
	const snippet = resolved(source);
	const embodiment = await schemeModule.build(snippet);
	const { container } = render(
		<slotFillLens.main
			snippet={snippet}
			embodiment={embodiment}
			config={readSettings(overrides)}
		/>,
	);
	return container;
}

function region(container: HTMLElement, name: string): HTMLElement {
	const found = container.querySelector<HTMLElement>(`[data-region="${name}"]`);
	if (found === null) throw new Error(`no ${name} region`);
	return found;
}

const regionNames = (container: HTMLElement) =>
	Array.from(container.querySelectorAll<HTMLElement>('[data-region]')).map(
		(element) => element.dataset.region,
	);

const blanks = (container: HTMLElement) =>
	within(region(container, 'program')).queryAllByRole('button');

const chips = (container: HTMLElement) =>
	within(region(container, 'bank')).queryAllByRole('button');

const chipNamed = (container: HTMLElement, text: string) =>
	within(region(container, 'bank')).getAllByRole('button', { name: text })[0];

const textOf = (container: HTMLElement, name: string) =>
	region(container, name).textContent;

const pressed = (container: HTMLElement) =>
	Array.from(container.querySelectorAll('[aria-pressed="true"]')).length;

/** Moves the first chip in the bank to the first open blank, whatever they hold. */
function moveAny(container: HTMLElement): void {
	const [chip] = chips(container);
	const [blank] = blanks(container);
	if (chip === undefined || blank === undefined) throw new Error('no move');
	fireEvent.click(chip);
	fireEvent.click(blank);
}

/** Picks the first open blank, then the first chip reading `text`. */
function placeFirst(container: HTMLElement, text: string): void {
	const [first] = blanks(container);
	if (first === undefined) throw new Error('no open blank');
	fireEvent.click(first);
	fireEvent.click(chipNamed(container, text));
}

/** The value a call throws, or undefined when it returns. */
function thrownBy(call: () => unknown): unknown {
	try {
		call();
	} catch (error: unknown) {
		return error;
	}
	return undefined;
}

describe.skip('slotFillLens', () => {
	describe('the lens object', () => {
		it('is named slot-fill', () => {
			expect(slotFillLens.name).toBe('slot-fill');
		});

		it('is labelled for a learner', () => {
			expect(slotFillLens.label).toBe('put the pieces back');
		});

		it('its label needs no glossary', () => {
			expect(hasMachineVocabulary(slotFillLens.label)).toBe(false);
		});

		it("declares 'source' as its phase", () => {
			expect(slotFillLens.phase).toBe('source');
		});

		it('its configuration is readSettings', () => {
			expect(slotFillLens.config).toBe(readSettings);
		});

		it('is frozen', () => {
			expect(Object.isFrozen(slotFillLens)).toBe(true);
		});
	});

	describe('applicability', () => {
		it('holds for an embodiment the Scheme module built', async () => {
			const snippet = resolved(SQUARE);
			const embodiment = await schemeModule.build(snippet);
			expect(slotFillLens.applicability(snippet, embodiment)).toBe(true);
		});

		it('holds for a broken program’s embodiment', async () => {
			const snippet = resolved('(define (square x)');
			const embodiment = await schemeModule.build(snippet);
			expect(slotFillLens.applicability(snippet, embodiment)).toBe(true);
		});

		it('fails without an embodiment', () => {
			expect(slotFillLens.applicability(resolved(SQUARE))).toBe(false);
		});

		it('fails for another module’s facts', () => {
			const embodiment: Embodiment = {
				barringEdge: null,
				facts: { module: 'js', skim: {} },
			};
			expect(slotFillLens.applicability(resolved(SQUARE), embodiment)).toBe(
				false,
			);
		});

		it('fails for facts without a mark', () => {
			const embodiment: Embodiment = { barringEdge: null, facts: {} };
			expect(slotFillLens.applicability(resolved(SQUARE), embodiment)).toBe(
				false,
			);
		});

		it('reads the embodiment, not the snippet’s language', async () => {
			const embodiment = await schemeModule.build(resolved(SQUARE));
			expect(
				slotFillLens.applicability(
					{ source: SQUARE, lang: 'js', goal: undefined },
					embodiment,
				),
			).toBe(true);
		});

		it('fails for facts that only inherit the mark', () => {
			const embodiment: Embodiment = {
				barringEdge: null,
				facts: Object.create({ module: 'scm', skim: skim(SQUARE) }) as object,
			};
			expect(slotFillLens.applicability(resolved(SQUARE), embodiment)).toBe(
				false,
			);
		});

		it('fails for null facts', () => {
			const embodiment: Embodiment = { barringEdge: null, facts: null };
			expect(slotFillLens.applicability(resolved(SQUARE), embodiment)).toBe(
				false,
			);
		});
	});

	describe('the regions', () => {
		it('are task, status, notes, stage, feedback and controls, the stage holding program and bank', async () => {
			const container = await mount(SQUARE);
			expect(regionNames(container)).toEqual([
				'task',
				'status',
				'notes',
				'stage',
				'program',
				'bank',
				'feedback',
				'controls',
			]);
		});

		it('the stage holds the program and the bank', async () => {
			const container = await mount(SQUARE);
			expect(
				Array.from(region(container, 'stage').children).map(
					(child) => (child as HTMLElement).dataset.region,
				),
			).toEqual(['program', 'bank']);
		});

		it('show the source first in the stage while show source is on', async () => {
			const container = await mount(SQUARE, { showSource: true });
			expect(
				Array.from(region(container, 'stage').children).map(
					(child) => (child as HTMLElement).dataset.region,
				),
			).toEqual(['source', 'program', 'bank']);
		});

		it('the source region holds the source exactly', async () => {
			const source = '(define (f)\n  (g))  ; done';
			const container = await mount(source, { showSource: true });
			expect(textOf(container, 'source')).toBe(source);
		});

		it('sit inside one element marked as the lens', async () => {
			const container = await mount(SQUARE);
			const root = container.querySelector('[data-lens="slot-fill"]');
			expect(root?.querySelectorAll('[data-region]')).toHaveLength(8);
		});

		it('the task is the board’s one sentence', async () => {
			const container = await mount(SQUARE);
			expect(textOf(container, 'task')).toBe(
				'Put each piece back where it belongs.',
			);
		});

		it('the status counts what is placed and refused', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(textOf(container, 'status')).toBe('0 of 6 placed · 0 refused');
		});

		it('the notes region is there, empty, when there is nothing to say', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(region(container, 'notes').children).toHaveLength(0);
		});

		it('the notes say a broken program is not whole', async () => {
			const container = await mount('(define (square x) (* x x)', {
				fraction: 1,
			});
			expect(textOf(container, 'notes')).toBe(
				'Part of this program could not be read — the board shows what could.',
			);
		});

		it('the notes say when nothing is hidden', async () => {
			const container = await mount(SQUARE, { fraction: 0 });
			expect(textOf(container, 'notes')).toBe(
				'Nothing is hidden — move the slider to hide some pieces.',
			);
		});

		it('each note is its own item', async () => {
			const container = await mount('(a (b', { fraction: 0 });
			expect(
				Array.from(region(container, 'notes').children).map(
					(note) => note.textContent,
				),
			).toEqual([
				'Part of this program could not be read — the board shows what could.',
				'Nothing is hidden — move the slider to hide some pieces.',
			]);
		});

		it('the feedback is announced politely and empty before a move', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const feedback = region(container, 'feedback');
			expect([
				feedback.getAttribute('aria-live'),
				feedback.textContent,
			]).toEqual(['polite', '']);
		});

		it('the source region keeps the source’s edge whitespace', async () => {
			const source = '  (a)\n(b)  \n';
			const container = await mount(source, { showSource: true });
			expect(textOf(container, 'source')).toBe(source);
		});
	});

	describe('the drawn program', () => {
		it.each([
			[SQUARE],
			["(display '(1 2 (3 4)))"],
			['(quasi `(a ,b ,@c))'],
			['(f () (g))'],
			['(1 2 . 3)'],
		])('with nothing hidden, reads %j as written', async (source) => {
			const container = await mount(source, { fraction: 0 });
			expect(textOf(container, 'program')).toBe(source);
		});

		it('draws one break between top-level forms and none after the last', async () => {
			const container = await mount('(a)\n(b) c', { fraction: 0 });
			expect([
				textOf(container, 'program'),
				region(container, 'program').querySelectorAll('[data-item="break"]')
					.length,
			]).toEqual(['(a)(b)c', 2]);
		});

		it('hides every leaf behind the same blank', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(textOf(container, 'program')).toBe(
				`(${BLANK} (${BLANK} ${BLANK}) (${BLANK} ${BLANK} ${BLANK}))`,
			);
		});

		it('draws a hidden quote as a blank inside brackets', async () => {
			const container = await mount("'a", { fraction: 1 });
			expect(textOf(container, 'program')).toBe(`(${BLANK} ${BLANK})`);
		});

		it('offers each open blank as a button', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(blanks(container)).toHaveLength(6);
		});

		it('every open blank is the same markup, whatever it hides', async () => {
			const container = await mount('(define (a-very-long-name x) (* x x))', {
				fraction: 1,
			});
			const markup = new Set(blanks(container).map((blank) => blank.outerHTML));
			expect(markup.size).toBe(1);
		});

		it('an open blank’s accessible name is “blank”', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(
				within(region(container, 'program')).getAllByRole('button', {
					name: 'blank',
				}),
			).toHaveLength(6);
		});

		it('the hidden text never reaches the program', async () => {
			const container = await mount('(zebra (yak quokka) (wombat quokka))', {
				fraction: 1,
			});
			const drawn = region(container, 'program').innerHTML;
			expect(
				['zebra', 'yak', 'quokka', 'wombat'].filter((text) =>
					drawn.includes(text),
				),
			).toEqual([]);
		});

		it('draws a leaf as text, never as markup', async () => {
			const container = await mount('(display "<b>hi</b>")', {
				fraction: 0,
			});
			expect([
				region(container, 'program').querySelector('b'),
				textOf(container, 'program'),
			]).toEqual([null, '(display "<b>hi</b>")']);
		});

		it('draws a program ten thousand brackets deep', async () => {
			const depth = 5000;
			const container = await mount(
				`${'('.repeat(depth)}x${')'.repeat(depth)}`,
				{ fraction: 1 },
			);
			expect(blanks(container)).toHaveLength(1);
		});

		it('draws repeated texts at any depth without a warning', async () => {
			const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
			await mount('(a (a (a a)) a)\n(a (a (a a)) a)', { fraction: 0.5 });
			expect(errors).not.toHaveBeenCalled();
			errors.mockRestore();
		});

		it('marks each item with its kind', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			const program = region(container, 'program');
			expect(
				['open', 'close', 'leaf', 'filled', 'slot', 'break'].map(
					(kind) => program.querySelectorAll(`[data-item="${kind}"]`).length,
				),
			).toEqual([3, 3, 0, 1, 5, 0]);
		});

		it('marks a shown leaf as a leaf', async () => {
			const container = await mount(SQUARE, { fraction: 0 });
			expect(
				region(container, 'program').querySelectorAll('[data-item="leaf"]'),
			).toHaveLength(6);
		});

		it('a filled marker sits against its datum', async () => {
			const container = await mount("'a", { fraction: 1 });
			placeFirst(container, "'");
			expect(textOf(container, 'program')).toBe(`'${BLANK}`);
		});

		it('every blank and chip is a plain button', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(
				new Set(
					[...blanks(container), ...chips(container)].map((button) =>
						button.getAttribute('type'),
					),
				),
			).toEqual(new Set(['button']));
		});
	});

	describe('the bank', () => {
		it('offers one chip per hidden leaf', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(
				chips(container)
					.map((chip) => chip.textContent ?? '')
					.toSorted((a, b) => a.localeCompare(b)),
			).toEqual(SQUARE_LEAVES.toSorted((a, b) => a.localeCompare(b)));
		});

		it('draws a chip as text, never as markup', async () => {
			const container = await mount('(display "<b>hi</b>")', {
				fraction: 1,
			});
			expect([
				region(container, 'bank').querySelector('b'),
				chipNamed(container, '"<b>hi</b>"').textContent,
			]).toEqual([null, '"<b>hi</b>"']);
		});

		it('adds the wrong pieces asked for', async () => {
			const container = await mount('1 2 3', { fraction: 0.1, decoys: 2 });
			expect(chips(container)).toHaveLength(3);
		});

		it('draws the bank in the puzzle’s own order', async () => {
			const container = await mount(SQUARE, {
				fraction: 0.5,
				decoys: 2,
				seed: 5,
			});
			const puzzle = buildPuzzle(
				skim(SQUARE).tree,
				{ fraction: 0.5, decoys: 2 },
				(index) => seededRandom(5, index),
			);
			expect([
				chips(container).map((chip) => chip.textContent),
				blanks(container).length,
			]).toEqual([puzzle.bank.map((chip) => chip.text), puzzle.slots.length]);
		});
	});

	describe('the two-pick move', () => {
		it('a chip then the right blank places it', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'define'));
			fireEvent.click(blanks(container)[0]);
			expect([
				textOf(container, 'feedback'),
				textOf(container, 'status'),
			]).toEqual(['“define” goes there.', '1 of 6 placed · 0 refused']);
		});

		it('a blank then the right chip places it', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			expect(textOf(container, 'feedback')).toBe('“define” goes there.');
		});

		it('a placed chip leaves the bank and fills its blank as text', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			expect([
				chips(container)
					.map((chip) => chip.textContent)
					.includes('define'),
				blanks(container).length,
				textOf(container, 'program'),
			]).toEqual([
				false,
				5,
				`(define (${BLANK} ${BLANK}) (${BLANK} ${BLANK} ${BLANK}))`,
			]);
		});

		it('a filled blank is no longer a button', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			expect(
				within(region(container, 'program')).queryByRole('button', {
					name: 'define',
				}),
			).toBe(null);
		});

		it('a wrong chip is refused and stays in the bank', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'square');
			expect([
				textOf(container, 'feedback'),
				textOf(container, 'status'),
				chips(container).length,
			]).toEqual([
				'“square” does not go there — it is still in the bank.',
				'0 of 6 placed · 1 refused',
				6,
			]);
		});

		it('picking a chip holds it, pressed', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const chip = chipNamed(container, 'define');
			fireEvent.click(chip);
			expect(chipNamed(container, 'define').getAttribute('aria-pressed')).toBe(
				'true',
			);
		});

		it('every chip and blank starts unpressed', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			expect(
				[...chips(container), ...blanks(container)].map((button) =>
					button.getAttribute('aria-pressed'),
				),
			).toEqual(Array.from({ length: 12 }, () => 'false'));
		});

		it('picking the held chip again releases it', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'define'));
			fireEvent.click(chipNamed(container, 'define'));
			expect(pressed(container)).toBe(0);
		});

		it('picking another chip moves the hold', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'define'));
			fireEvent.click(chipNamed(container, 'square'));
			expect([
				pressed(container),
				chipNamed(container, 'square').getAttribute('aria-pressed'),
			]).toEqual([1, 'true']);
		});

		it('picking a blank with nothing held aims it, pressed', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(blanks(container)[2]);
			expect([
				pressed(container),
				blanks(container)[2]?.getAttribute('aria-pressed'),
			]).toEqual([1, 'true']);
		});

		it('picking the aimed blank again releases it', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(blanks(container)[2]);
			fireEvent.click(blanks(container)[2]);
			expect(pressed(container)).toBe(0);
		});

		it('picking another blank moves the aim', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(blanks(container)[2]);
			fireEvent.click(blanks(container)[4]);
			expect([
				pressed(container),
				blanks(container)[4]?.getAttribute('aria-pressed'),
			]).toEqual([1, 'true']);
		});

		it('nothing is held or aimed after a move', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'square');
			expect(pressed(container)).toBe(0);
		});

		it('either x fits either x blank', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(blanks(container)[5]);
			fireEvent.click(chipNamed(container, 'x'));
			expect(textOf(container, 'feedback')).toBe('“x” goes there.');
		});

		it('a refused chip-first move leaves nothing held', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'square'));
			fireEvent.click(blanks(container)[0]);
			expect([textOf(container, 'status'), pressed(container)]).toEqual([
				'0 of 6 placed · 1 refused',
				0,
			]);
		});

		it('holding one x holds only that chip', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'x'));
			expect(pressed(container)).toBe(1);
		});
	});

	describe('solving', () => {
		it('says solved, with the count and the refusals', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'square');
			for (const text of SQUARE_LEAVES) placeFirst(container, text);
			expect(textOf(container, 'feedback')).toBe(
				'Solved — 6 pieces back in place, 1 refused along the way.',
			);
		});

		it('shows the program whole and offers nothing more', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			for (const text of SQUARE_LEAVES) placeFirst(container, text);
			expect([
				textOf(container, 'program'),
				blanks(container).length,
				chips(container).length,
			]).toEqual([SQUARE, 0, 0]);
		});

		it('names the pieces that never had a place, in bank order, and only then', async () => {
			const container = await mount('1 2 3', { fraction: 0.1, decoys: 8 });
			const before = textOf(container, 'bank');
			const puzzle = buildPuzzle(
				skim('1 2 3').tree,
				{ fraction: 0.1, decoys: 8 },
				(index) => seededRandom(1, index),
			);
			const hidden = puzzle.slots[0]?.text ?? '';
			placeFirst(container, hidden);
			const leftover = puzzle.bank
				.map((chip) => chip.text)
				.filter((text) => text !== hidden);
			expect([
				before?.includes('never had a place'),
				textOf(container, 'bank'),
			]).toEqual([false, `These never had a place: ${leftover.join(', ')}.`]);
		});

		it('says how few wrong pieces the program could offer', async () => {
			const container = await mount('1 2 3', { fraction: 0.1, decoys: 8 });
			expect(textOf(container, 'notes')).toBe(
				'This program offers only 2 of the 8 wrong pieces asked for.',
			);
		});

		it('says nothing in the bank once solved with nothing left over', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			for (const text of SQUARE_LEAVES) placeFirst(container, text);
			expect(textOf(container, 'bank')).toBe('');
		});

		it('a program with nothing to put back offers nothing and is never solved', async () => {
			const container = await mount('(((', { fraction: 1 });
			expect([
				blanks(container).length,
				chips(container).length,
				Array.from(region(container, 'notes').children).map(
					(note) => note.textContent,
				),
				textOf(container, 'feedback'),
			]).toEqual([
				0,
				0,
				[
					'Part of this program could not be read — the board shows what could.',
					'This program has nothing to put back.',
				],
				'',
			]);
		});

		it('draws the feedback’s quoted piece as text, never markup', async () => {
			const container = await mount('("<b>a</b>" "<i>b</i>")', {
				fraction: 1,
			});
			placeFirst(container, '"<b>a</b>"');
			expect([
				region(container, 'feedback').querySelector('b'),
				textOf(container, 'feedback'),
			]).toEqual([null, '“"<b>a</b>"” goes there.']);
		});

		it('draws the source, the words and every piece as text, never markup', async () => {
			const container = await mount('"<b>a</b>" "<i>b</i>" "<u>c</u>"', {
				fraction: 0.1,
				decoys: 2,
				showSource: true,
			});
			const program = textOf(container, 'program') ?? '';
			const missing = ['"<b>a</b>"', '"<i>b</i>"', '"<u>c</u>"'].find(
				(text) => !program.includes(text),
			);
			placeFirst(container, missing ?? '');
			const root = container.querySelector('[data-lens="slot-fill"]');
			expect([
				root?.querySelectorAll('b, i, u').length,
				textOf(container, 'feedback'),
				textOf(container, 'bank')?.startsWith('These never had a place: "<'),
			]).toEqual([
				0,
				'Solved — 1 piece back in place, 0 refused along the way.',
				true,
			]);
		});
	});

	describe('the controls', () => {
		it('the slider shows how much is hidden', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const controls = within(region(container, 'controls'));
			expect([
				controls.getByRole<HTMLInputElement>('slider', {
					name: 'Pieces hidden',
				}).value,
				region(container, 'controls').textContent?.includes(
					'6 of 6 pieces hidden',
				),
			]).toEqual(['1', true]);
		});

		it('the slider runs from none to all', async () => {
			const container = await mount(SQUARE);
			const slider = within(region(container, 'controls')).getByRole('slider', {
				name: 'Pieces hidden',
			});
			expect([
				slider.getAttribute('min'),
				slider.getAttribute('max'),
				slider.getAttribute('step'),
			]).toEqual(['0', '1', 'any']);
		});

		it('the wrong-pieces choice offers none, two, four and eight', async () => {
			const container = await mount(SQUARE);
			const select = within(region(container, 'controls')).getByRole(
				'combobox',
				{ name: 'Wrong pieces' },
			);
			expect(
				Array.from(select.querySelectorAll('option')).map((option) => [
					option.value,
					option.textContent,
				]),
			).toEqual([
				['0', 'none'],
				['2', 'two'],
				['4', 'four'],
				['8', 'eight'],
			]);
		});

		it('offers the configured count too, in its place', async () => {
			const container = await mount(SQUARE, { decoys: 3 });
			const select = within(region(container, 'controls')).getByRole(
				'combobox',
				{ name: 'Wrong pieces' },
			);
			expect([
				Array.from(select.querySelectorAll('option')).map(
					(option) => option.value,
				),
				(select as HTMLSelectElement).value,
			]).toEqual([['0', '2', '3', '4', '8'], '3']);
		});

		it('orders the configured count by number, its text the numeral', async () => {
			const container = await mount(SQUARE, { decoys: 10 });
			const select = within(region(container, 'controls')).getByRole(
				'combobox',
				{ name: 'Wrong pieces' },
			);
			expect(
				Array.from(select.querySelectorAll('option')).map((option) => [
					option.value,
					option.textContent,
				]),
			).toEqual([
				['0', 'none'],
				['2', 'two'],
				['4', 'four'],
				['8', 'eight'],
				['10', '10'],
			]);
		});

		it('show source is a switch', async () => {
			const container = await mount(SQUARE);
			expect(
				within(region(container, 'controls'))
					.getByRole('switch', { name: 'Show the source' })
					.getAttribute('type'),
			).toBe('checkbox');
		});

		it('the switch is checked exactly while show source is on', async () => {
			const container = await mount(SQUARE, { showSource: true });
			const toggle = within(
				region(container, 'controls'),
			).getByRole<HTMLInputElement>('switch', { name: 'Show the source' });
			const before = toggle.checked;
			fireEvent.click(toggle);
			expect([before, toggle.checked]).toEqual([true, false]);
		});

		it('offers new puzzle and start over', async () => {
			const container = await mount(SQUARE);
			const controls = within(region(container, 'controls'));
			expect([
				controls.getByRole('button', { name: 'New puzzle' }).tagName,
				controls.getByRole('button', { name: 'Start over' }).tagName,
			]).toEqual(['BUTTON', 'BUTTON']);
		});

		it('no name the board draws needs a glossary', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const names = [
				...Array.from(container.querySelectorAll('label, button, option')).map(
					(element) => element.textContent ?? '',
				),
				...Array.from(container.querySelectorAll('[aria-label]')).map(
					(element) => element.getAttribute('aria-label') ?? '',
				),
			];
			expect([
				names.length > 0,
				names.filter((name) => hasMachineVocabulary(name)),
			]).toEqual([true, []]);
		});

		it('the slider reads its value back as a number', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const slider = within(
				region(container, 'controls'),
			).getByRole<HTMLInputElement>('slider', { name: 'Pieces hidden' });
			fireEvent.change(slider, { target: { value: '0.5' } });
			expect([slider.value, blanks(container).length]).toEqual(['0.5', 3]);
		});

		it('the choice shows the count chosen', async () => {
			const container = await mount(SQUARE);
			const select = within(
				region(container, 'controls'),
			).getByRole<HTMLSelectElement>('combobox', { name: 'Wrong pieces' });
			fireEvent.change(select, { target: { value: '4' } });
			expect(select.value).toBe('4');
		});

		it('keeps offering the configured count after another is chosen', async () => {
			const container = await mount(SQUARE, { decoys: 3 });
			const select = within(
				region(container, 'controls'),
			).getByRole<HTMLSelectElement>('combobox', { name: 'Wrong pieces' });
			fireEvent.change(select, { target: { value: '2' } });
			expect(
				Array.from(select.querySelectorAll('option')).map(
					(option) => option.value,
				),
			).toEqual(['0', '2', '3', '4', '8']);
		});
	});

	describe('the working state', () => {
		it('moving the slider builds the board a fresh mount would, empty', async () => {
			const container = await mount(SQUARE, { fraction: 0.5 });
			moveAny(container);
			fireEvent.change(
				within(region(container, 'controls')).getByRole('slider', {
					name: 'Pieces hidden',
				}),
				{ target: { value: '1' } },
			);
			const fresh = await mount(SQUARE, { fraction: 1 });
			expect([
				textOf(container, 'program'),
				textOf(container, 'status'),
				textOf(container, 'feedback'),
			]).toEqual([textOf(fresh, 'program'), '0 of 6 placed · 0 refused', '']);
		});

		it('changing the wrong pieces builds the board a fresh mount would, empty', async () => {
			const container = await mount(SQUARE, { fraction: 0.5 });
			moveAny(container);
			fireEvent.change(
				within(region(container, 'controls')).getByRole('combobox', {
					name: 'Wrong pieces',
				}),
				{ target: { value: '4' } },
			);
			const fresh = await mount(SQUARE, { fraction: 0.5, decoys: 4 });
			expect([
				textOf(container, 'program'),
				chips(container).map((chip) => chip.textContent),
				textOf(container, 'feedback'),
			]).toEqual([
				textOf(fresh, 'program'),
				chips(fresh).map((chip) => chip.textContent),
				'',
			]);
		});

		it('new puzzle draws the next seed’s board, empty', async () => {
			const container = await mount(SQUARE, { fraction: 0.5, seed: 7 });
			moveAny(container);
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'New puzzle',
				}),
			);
			const fresh = await mount(SQUARE, { fraction: 0.5, seed: 8 });
			expect([
				textOf(container, 'program'),
				chips(container).map((chip) => chip.textContent),
				textOf(container, 'status'),
				textOf(container, 'feedback'),
			]).toEqual([
				textOf(fresh, 'program'),
				chips(fresh).map((chip) => chip.textContent),
				textOf(fresh, 'status'),
				'',
			]);
		});

		it('start over keeps the puzzle and empties the progress', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			const freshBank = chips(container).map((chip) => chip.textContent);
			placeFirst(container, 'square');
			placeFirst(container, 'define');
			fireEvent.click(blanks(container)[0]);
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'Start over',
				}),
			);
			expect([
				blanks(container).length,
				chips(container).map((chip) => chip.textContent),
				textOf(container, 'status'),
				textOf(container, 'feedback'),
				pressed(container),
			]).toEqual([6, freshBank, '0 of 6 placed · 0 refused', '', 0]);
		});

		it('show source shows the source and clears nothing', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			fireEvent.click(
				within(region(container, 'controls')).getByRole('switch', {
					name: 'Show the source',
				}),
			);
			expect([
				textOf(container, 'source'),
				textOf(container, 'status'),
				textOf(container, 'feedback'),
			]).toEqual([SQUARE, '1 of 6 placed · 0 refused', '“define” goes there.']);
		});

		it('show source off again removes the source region', async () => {
			const container = await mount(SQUARE, { showSource: true });
			fireEvent.click(
				within(region(container, 'controls')).getByRole('switch', {
					name: 'Show the source',
				}),
			);
			expect(container.querySelector('[data-region="source"]')).toBe(null);
		});

		it('takes the settings once, at mount', async () => {
			const snippet = resolved(SQUARE);
			const embodiment = await schemeModule.build(snippet);
			const { container, rerender } = render(
				<slotFillLens.main
					snippet={snippet}
					embodiment={embodiment}
					config={readSettings({ fraction: 1 })}
				/>,
			);
			rerender(
				<slotFillLens.main
					snippet={snippet}
					embodiment={embodiment}
					config={readSettings({ fraction: 0 })}
				/>,
			);
			expect(blanks(container)).toHaveLength(6);
		});

		it('a control change leaves nothing held', async () => {
			const container = await mount(SQUARE, { fraction: 0.5 });
			fireEvent.click(chips(container)[0]);
			fireEvent.change(
				within(region(container, 'controls')).getByRole('slider', {
					name: 'Pieces hidden',
				}),
				{ target: { value: '1' } },
			);
			expect(pressed(container)).toBe(0);
		});

		it('after a placed chip-first move, a blank pick aims rather than moves', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'define'));
			fireEvent.click(blanks(container)[0]);
			fireEvent.click(blanks(container)[0]);
			expect([pressed(container), textOf(container, 'feedback')]).toEqual([
				1,
				'“define” goes there.',
			]);
		});

		it('after a placed slot-first move, a chip pick holds rather than moves', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			placeFirst(container, 'define');
			fireEvent.click(chipNamed(container, 'square'));
			expect([pressed(container), textOf(container, 'feedback')]).toEqual([
				1,
				'“define” goes there.',
			]);
		});

		it('the words count the wrong pieces now chosen, not those at mount', async () => {
			const container = await mount('1 2 3', { fraction: 0.1, decoys: 0 });
			fireEvent.change(
				within(region(container, 'controls')).getByRole('combobox', {
					name: 'Wrong pieces',
				}),
				{ target: { value: '8' } },
			);
			expect(textOf(container, 'notes')).toBe(
				'This program offers only 2 of the 8 wrong pieces asked for.',
			);
		});

		it('new puzzle keeps the wrong pieces chosen', async () => {
			const container = await mount(SQUARE, { fraction: 0.5 });
			const select = within(
				region(container, 'controls'),
			).getByRole<HTMLSelectElement>('combobox', { name: 'Wrong pieces' });
			fireEvent.change(select, { target: { value: '4' } });
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'New puzzle',
				}),
			);
			const fresh = await mount(SQUARE, { fraction: 0.5, decoys: 4, seed: 2 });
			expect([
				select.value,
				chips(container).map((chip) => chip.textContent),
			]).toEqual(['4', chips(fresh).map((chip) => chip.textContent)]);
		});

		it('start over leaves nothing held', async () => {
			const container = await mount(SQUARE, { fraction: 1 });
			fireEvent.click(chipNamed(container, 'define'));
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'Start over',
				}),
			);
			expect(pressed(container)).toBe(0);
		});

		it('start over keeps the source shown', async () => {
			const container = await mount(SQUARE, { showSource: true });
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'Start over',
				}),
			);
			expect(textOf(container, 'source')).toBe(SQUARE);
		});

		it('new puzzle keeps the fraction', async () => {
			const container = await mount(SQUARE, { fraction: 0.5 });
			const slider = within(
				region(container, 'controls'),
			).getByRole<HTMLInputElement>('slider', { name: 'Pieces hidden' });
			fireEvent.change(slider, { target: { value: '1' } });
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'New puzzle',
				}),
			);
			expect([slider.value, blanks(container).length]).toEqual(['1', 6]);
		});

		it('new puzzle twice draws the board two seeds on', async () => {
			const container = await mount(SQUARE, { fraction: 0.5, seed: 7 });
			const button = within(region(container, 'controls')).getByRole('button', {
				name: 'New puzzle',
			});
			fireEvent.click(button);
			fireEvent.click(button);
			const fresh = await mount(SQUARE, { fraction: 0.5, seed: 9 });
			expect(chips(container).map((chip) => chip.textContent)).toEqual(
				chips(fresh).map((chip) => chip.textContent),
			);
		});

		it('new puzzle after the largest seed starts again from the smallest', async () => {
			const container = await mount(SQUARE, {
				fraction: 0.5,
				decoys: 2,
				seed: Number.MAX_SAFE_INTEGER,
			});
			fireEvent.click(
				within(region(container, 'controls')).getByRole('button', {
					name: 'New puzzle',
				}),
			);
			const fresh = await mount(SQUARE, {
				fraction: 0.5,
				decoys: 2,
				seed: Number.MIN_SAFE_INTEGER,
			});
			expect([
				textOf(container, 'program'),
				chips(container).map((chip) => chip.textContent),
			]).toEqual([
				textOf(fresh, 'program'),
				chips(fresh).map((chip) => chip.textContent),
			]);
		});
	});

	describe('a host’s breach of the gate', () => {
		it('throws a TypeError without an embodiment', () => {
			const thrown = thrownBy(() =>
				render(
					<slotFillLens.main
						snippet={{ source: SQUARE, lang: 'scm' }}
						embodiment={undefined}
						config={readSettings()}
					/>,
				),
			);
			expect([
				thrown instanceof TypeError,
				thrown instanceof Error ? thrown.message : '',
			]).toEqual([
				true,
				expect.stringMatching(
					/^slot-fill readSkim:.*call behind applicability$/,
				),
			]);
		});

		it('throws a TypeError for another module’s facts', () => {
			const thrown = thrownBy(() =>
				render(
					<slotFillLens.main
						snippet={resolved(SQUARE)}
						embodiment={{ barringEdge: null, facts: { module: 'js' } }}
						config={readSettings()}
					/>,
				),
			);
			expect([
				thrown instanceof TypeError,
				thrown instanceof Error ? thrown.message : '',
			]).toEqual([
				true,
				expect.stringMatching(
					/^slot-fill readSkim:.*call behind applicability$/,
				),
			]);
		});
	});

	describe('the stylesheet', () => {
		it('styles only under the lens’s own data attribute', () => {
			const css = readFileSync(
				path.join(import.meta.dirname, '..', 'slot-fill.css'),
				'utf8',
			).replaceAll(/\/\*[\s\S]*?\*\//g, '');
			const selectors = css
				.split('}')
				.map((rule) => rule.split('{')[0]?.trim() ?? '')
				.filter((selector) => selector !== '')
				.flatMap((selector) => selector.split(','))
				.map((selector) => selector.trim());
			expect([
				selectors.length > 0,
				selectors.filter(
					(selector) => !selector.startsWith('[data-lens="slot-fill"]'),
				),
			]).toEqual([true, []]);
		});
	});
});
