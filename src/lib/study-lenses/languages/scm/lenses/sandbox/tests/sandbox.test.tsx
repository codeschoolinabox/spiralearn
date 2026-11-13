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
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import INITIAL_HARNESS from '../initial-harness.js';
import Sandbox from '../sandbox.jsx';
import type CorpusProgram from '../types/corpus-program.js';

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
	host = document.createElement('div');
	document.body.append(host);
	root = createRoot(host);
});

afterEach(async () => {
	root.unmount();
	host.remove();
	await settle();
});

function headings(): string[] {
	return Array.from(host.querySelectorAll('h2')).map(
		(h2) => h2.textContent ?? '',
	);
}

describe.skip('Sandbox', () => {
	it('shows every panel, in order, each with content or a message', async () => {
		root.render(<Sandbox corpus={CORPUS} />);
		await settle();
		expect(headings()).toEqual(PANELS);
		for (const section of Array.from(host.querySelectorAll('section'))) {
			expect((section.textContent ?? '').length).toBeGreaterThan(
				(section.querySelector('h2')?.textContent ?? '').length,
			);
		}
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
});
