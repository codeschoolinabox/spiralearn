// @vitest-environment jsdom

/**
 * Examples for the bench: its panels, the program panel's two ways in, and
 * the state kept across a reload.
 *
 * @remarks
 * Rendered outside `act`, as every test that renders a probe (spike S3), so
 * no Testing Library `render`; events are dispatched by hand. The assertions
 * read the page's structure, never what a drawings panel says, so they hold
 * while the drawings are built.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import INITIAL_HARNESS from '../initial-harness.js';
import Sandbox from '../sandbox.jsx';
import type CorpusProgram from '../types/corpus-program.js';

const opening = vi.hoisted(() => ({
	override: null as null | (() => unknown),
}));

vi.mock('../open-lens.js', async (importActual) => {
	const actual = await importActual<typeof import('../open-lens.js')>();
	return {
		default: (...parameters: Parameters<typeof actual.default>) =>
			opening.override === null
				? actual.default(...parameters)
				: opening.override(),
	};
});

const readKeptOverride = vi.hoisted(() => ({
	override: null as null | ((text: string | null) => unknown),
}));

vi.mock('../read-kept.js', async (importActual) => {
	const actual = await importActual<typeof import('../read-kept.js')>();
	return {
		default: (text: string | null) =>
			readKeptOverride.override === null
				? actual.default(text)
				: readKeptOverride.override(text),
	};
});

const globals = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };

const KEY = 'scm-lenses-sandbox';

const CORPUS: ReadonlyArray<CorpusProgram> = [
	{ level: 'l0-arithmetic', file: 'sum.scm', source: '(+ 1 2)' },
	{
		level: 'l1-procedures',
		file: 'square.scm',
		source: '(define (square x) (* x x))',
	},
];

const PANELS = [
	'program',
	'harness',
	'disclosure',
	'knobs',
	'legend',
	'path trail',
	'drawing picker',
	'direct drawing',
	'exercise',
	'slot-fill',
	'see-the-tree',
];

async function settle(): Promise<void> {
	for (let turn = 0; turn < 5; turn += 1) {
		await new Promise((resolve) => setTimeout(resolve, 0));
	}
}

function pickProgram(select: HTMLSelectElement, value: string): void {
	select.value = value;
	select.dispatchEvent(new Event('change', { bubbles: true }));
}

function type(box: HTMLTextAreaElement, text: string): void {
	Object.getOwnPropertyDescriptor(
		HTMLTextAreaElement.prototype,
		'value',
	)?.set?.call(box, text);
	box.dispatchEvent(new Event('input', { bubbles: true }));
}

function kept(): { source: string; pick: string | null } {
	return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
}

let host: HTMLElement;
let root: Root;

beforeEach(() => {
	globals.IS_REACT_ACT_ENVIRONMENT = false;
	sessionStorage.clear();
	opening.override = null;
	readKeptOverride.override = null;
	host = document.createElement('div');
	document.body.append(host);
	root = createRoot(host);
});

afterEach(async () => {
	vi.restoreAllMocks();
	root.unmount();
	host.remove();
	await settle();
});

function headings(): string[] {
	return Array.from(host.querySelectorAll('h2')).map(
		(h2) => h2.textContent ?? '',
	);
}

// The bench's own panel titled `title` — the `<section>` its `<h2>` labels.
function panel(title: string): HTMLElement | undefined {
	return Array.from(host.querySelectorAll('section')).find(
		(each) => each.querySelector('h2')?.textContent === title,
	);
}

// The bench's own panels — each `<section>` an `<h2>` labels; a mounted
// lens's or drawing's sections inside a panel are not panels (an exercise's
// empty feedback region keeps its place with no content).
function emptyPanels(): string[] {
	return Array.from(host.querySelectorAll('h2'))
		.filter(
			(h2) =>
				(h2.parentElement?.textContent ?? '').length <=
				(h2.textContent ?? '').length,
		)
		.map((h2) => h2.textContent ?? '');
}

describe('Sandbox', () => {
	it('shows every panel, in order, each with content or a message', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(headings()).toEqual(PANELS);
		expect(emptyPanels()).toEqual([]);
	});

	it('lists every corpus program as level/file and fills the text from a pick', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		const select = host.querySelector('select') as HTMLSelectElement;
		const labels = Array.from(select.options).map(
			(option) => option.textContent,
		);
		expect(labels).toEqual(
			expect.arrayContaining([
				'l0-arithmetic/sum.scm',
				'l1-procedures/square.scm',
			]),
		);
		pickProgram(
			select,
			Array.from(select.options).find(
				(option) => option.textContent === 'l0-arithmetic/sum.scm',
			)?.value ?? '',
		);
		await settle();
		expect((host.querySelector('textarea') as HTMLTextAreaElement).value).toBe(
			'(+ 1 2)',
		);
		expect(kept()).toMatchObject({
			source: '(+ 1 2)',
			pick: 'l0-arithmetic/sum.scm',
		});
	});

	it('drops the pick when the program is typed', async () => {
		sessionStorage.setItem(
			KEY,
			JSON.stringify({
				...INITIAL_HARNESS,
				source: '(+ 1 2)',
				pick: 'l0-arithmetic/sum.scm',
			}),
		);
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(kept()).toMatchObject({ pick: 'l0-arithmetic/sum.scm' });
		type(host.querySelector('textarea') as HTMLTextAreaElement, '(f)');
		await settle();
		expect(kept()).toMatchObject({ source: '(f)', pick: null });
	});

	it('restores the kept state, dropping a pick no corpus program has', async () => {
		sessionStorage.setItem(
			KEY,
			JSON.stringify({
				...INITIAL_HARNESS,
				source: '(gone)',
				pick: 'l9-gone/x.scm',
			}),
		);
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect((host.querySelector('textarea') as HTMLTextAreaElement).value).toBe(
			'(gone)',
		);
		expect(kept()).toMatchObject({ source: '(gone)', pick: null });
	});

	it('gives the initial state where the kept text does not read', async () => {
		sessionStorage.setItem(KEY, '{broken');
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect((host.querySelector('textarea') as HTMLTextAreaElement).value).toBe(
			INITIAL_HARNESS.source,
		);
	});

	it.each([
		[
			{ kind: 'refused', reason: 'module' },
			'The Scheme module does not serve this program.',
		],
		[
			{ kind: 'refused', reason: 'lens' },
			'slot-fill does not open this program.',
		],
		[
			{ kind: 'async' },
			'The Scheme module answered with a promise; the bench does not wait for one.',
		],
	])('shows the slot-fill message for %j', async (answer, message) => {
		opening.override = () => answer;
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(panel('slot-fill')?.textContent).toContain(message);
	});

	it.each([
		[
			{ kind: 'refused', reason: 'module' },
			'The Scheme module does not serve this program.',
		],
		[
			{ kind: 'refused', reason: 'lens' },
			'see-the-tree does not open this program.',
		],
		[
			{ kind: 'async' },
			'The Scheme module answered with a promise; the bench does not wait for one.',
		],
	])('shows the see-the-tree message for %j', async (answer, message) => {
		opening.override = () => answer;
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(panel('see-the-tree')?.textContent).toContain(message);
	});

	it('mounts the see-the-tree lens over the program', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(
			panel('see-the-tree')?.querySelector('#see-the-tree'),
		).toBeInstanceOf(HTMLElement);
	});

	it('shows no error in the see-the-tree panel over the program', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(panel('see-the-tree')?.querySelector('[role="alert"]')).toBeNull();
	});

	it('remounts the see-the-tree lens when the program changes', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		const toggle = (): HTMLInputElement =>
			panel('see-the-tree')?.querySelector(
				'input[type="checkbox"]',
			) as HTMLInputElement;
		toggle().click();
		await settle();
		expect(toggle().checked).toBe(true);
		type(host.querySelector('textarea') as HTMLTextAreaElement, '(f)');
		await settle();
		expect(toggle().checked).toBe(false);
	});

	it('still renders and ignores the write where the storage throws', async () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('no storage');
		});
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('no storage');
		});
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect((host.querySelector('textarea') as HTMLTextAreaElement).value).toBe(
			INITIAL_HARNESS.source,
		);
		expect(headings()).toEqual(PANELS);
	});

	it('draws the tree where the harness state names no bench drawing', async () => {
		readKeptOverride.override = () => ({
			...INITIAL_HARNESS,
			drawingId: 'no-such-drawing',
		});
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(
			panel('legend')?.querySelector('ul[aria-label="how to read the tree"]'),
		).toBeInstanceOf(HTMLUListElement);
	});

	it('keeps the text and drops the pick when (typed) is chosen', async () => {
		sessionStorage.setItem(
			KEY,
			JSON.stringify({
				...INITIAL_HARNESS,
				source: '(+ 1 2)',
				pick: 'l0-arithmetic/sum.scm',
			}),
		);
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		pickProgram(host.querySelector('select') as HTMLSelectElement, '');
		await settle();
		expect(kept()).toMatchObject({ source: '(+ 1 2)', pick: null });
	});
});
