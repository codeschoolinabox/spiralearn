// @vitest-environment jsdom
// cspell:ignore scanme spellme

import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import embody from '../../../embody/index.js';
import scanmeLens from '../index.jsx';

afterEach(cleanup);

function renderLens(source: string): HTMLElement {
	const { container } = render(
		<scanmeLens.main embodiment={embody(source)} config={{}} />,
	);
	return container;
}

function root(container: HTMLElement): HTMLElement {
	const element = container.querySelector<HTMLElement>('[data-lens="scanme"]');
	if (!element) throw new Error('missing the scanme root');
	return element;
}

function elements(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-scanme-element]'),
	);
}

function forward(container: HTMLElement): void {
	const control = container.querySelector<HTMLElement>('[data-scanme-forward]');
	if (!control) throw new Error('missing the forward control');
	fireEvent.click(control);
}

function walkToEnd(container: HTMLElement): void {
	let control = container.querySelector<HTMLElement>('[data-scanme-forward]');
	while (control) {
		fireEvent.click(control);
		control = container.querySelector<HTMLElement>('[data-scanme-forward]');
	}
}

function back(container: HTMLElement): void {
	const control = container.querySelector<HTMLElement>('[data-scanme-back]');
	if (!control) throw new Error('missing the back control');
	fireEvent.click(control);
}

describe('scanme surface', () => {
	describe('the lens object', () => {
		it('is named for the module', () => {
			expect(scanmeLens.name).toBe('scanme');
		});

		it('declares the tokens phase', () => {
			expect(scanmeLens.phase).toBe('tokens');
		});

		it('is frozen at construction', () => {
			expect(Object.isFrozen(scanmeLens)).toBe(true);
		});

		it.skip('carries a label a learner reads', () => {
			expect(scanmeLens.label.length).toBeGreaterThan(0);
		});

		it.skip('does not draw its machine name as the label', () => {
			expect(scanmeLens.label).not.toBe(scanmeLens.name);
		});

		it.skip('declares no configuration factory', () => {
			expect(Object.hasOwn(scanmeLens, 'config')).toBe(false);
		});

		it.skip('proposes no next study step', () => {
			expect(Object.hasOwn(scanmeLens, 'recommend')).toBe(false);
		});
	});

	describe('the DOM contract', () => {
		it.skip('renders the lens root', () => {
			expect(root(renderLens('const x = 1'))).toBeTruthy();
		});

		it.skip('carries the position on the root', () => {
			expect(root(renderLens('const x = 1')).dataset.position).toBe('0');
		});

		it.skip('names a whole reading on the root', () => {
			expect(root(renderLens('const x = 1')).dataset.reading).toBe('whole');
		});

		it.skip('renders one span per element', () => {
			expect(elements(renderLens('const x = 1'))).toHaveLength(7);
		});

		it.skip('gives every span its element kind', () => {
			expect(
				elements(renderLens('const x = 1')).every(
					(span) => span.dataset.elementKind !== undefined,
				),
			).toBe(true);
		});

		it.skip('gives every span its fate', () => {
			expect(
				elements(renderLens('const x = 1')).every(
					(span) => span.dataset.fate !== undefined,
				),
			).toBe(true);
		});

		it.skip('gives every span its standing', () => {
			expect(
				elements(renderLens('const x = 1')).every(
					(span) => span.dataset.standing !== undefined,
				),
			).toBe(true);
		});

		it.skip('the spans rejoin the program', () => {
			expect(
				elements(renderLens('const x = 1'))
					.map((span) => span.textContent)
					.join(''),
			).toBe('const x = 1');
		});

		it.skip('renders the legend', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-legend]'),
			).toBeTruthy();
		});

		it.skip('renders no verdict region, because nothing is judged', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-verdicts]'),
			).toBeNull();
		});
	});

	describe('Zero', () => {
		it.skip('an empty program renders the root', () => {
			expect(root(renderLens(''))).toBeTruthy();
		});

		it.skip('an empty program renders no element spans', () => {
			expect(elements(renderLens(''))).toHaveLength(0);
		});

		it.skip('an empty program offers no forward control', () => {
			expect(renderLens('').querySelector('[data-scanme-forward]')).toBeNull();
		});

		it.skip('an empty program offers no back control', () => {
			expect(renderLens('').querySelector('[data-scanme-back]')).toBeNull();
		});
	});

	describe('the ends of the walk', () => {
		it.skip('the back control is absent before anything is read', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-back]'),
			).toBeNull();
		});

		it.skip('the forward control is present before anything is read', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-forward]'),
			).toBeTruthy();
		});

		it.skip('every span is unscanned before anything is read', () => {
			expect(
				elements(renderLens('const x = 1')).every(
					(span) => span.dataset.standing === 'unscanned',
				),
			).toBe(true);
		});

		it.skip('the back control appears once something is read', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(container.querySelector('[data-scanme-back]')).toBeTruthy();
		});

		it.skip('no element is current before anything is read', () => {
			expect(
				renderLens('const x = 1').querySelector('[aria-current="true"]'),
			).toBeNull();
		});
	});

	describe('re-colouring in place', () => {
		it.skip('the first span is scanned after one step', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(elements(container)[0]?.dataset.standing).toBe('scanned');
		});

		it.skip('the first span is current after one step', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(elements(container)[0]?.getAttribute('aria-current')).toBe('true');
		});

		it.skip('exactly one element is current after one step', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(
				1,
			);
		});

		it.skip('the span count does not change when stepping', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(elements(container)).toHaveLength(7);
		});

		it.skip('no span’s text changes when stepping', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(
				elements(container)
					.map((span) => span.textContent)
					.join(''),
			).toBe('const x = 1');
		});

		it.skip('a backward step restores the position', () => {
			const container = renderLens('const x = 1');
			forward(container);
			back(container);
			expect(root(container).dataset.position).toBe('0');
		});

		it.skip('a backward step returns the first span to unscanned', () => {
			const container = renderLens('const x = 1');
			forward(container);
			back(container);
			expect(elements(container)[0]?.dataset.standing).toBe('unscanned');
		});
	});

	describe('the fates on the surface', () => {
		it.skip('an identifier draws as becoming a token', () => {
			const container = renderLens('const x = 1; // hi');
			expect(elements(container)[0]?.dataset.fate).toBe('token-tape');
		});

		it.skip('whitespace draws as evaporated', () => {
			const container = renderLens('const x = 1; // hi');
			expect(elements(container)[1]?.dataset.fate).toBe('consumed');
		});

		it.skip('a comment draws as set aside, in place', () => {
			const container = renderLens('const x = 1; // hi');
			expect(elements(container).at(-1)?.dataset.fate).toBe('set-aside');
		});

		it.skip('a marked element carries the mark', () => {
			const container = renderLens('a\nb');
			expect(elements(container)[1]?.hasAttribute('data-marked')).toBe(true);
		});

		it.skip('an unmarked element carries no mark attribute at all', () => {
			const container = renderLens('a b');
			expect(elements(container)[1]?.hasAttribute('data-marked')).toBe(false);
		});
	});

	describe('a partial reading', () => {
		it.skip('names a partial reading on the root', () => {
			expect(root(renderLens('const x = 1; "')).dataset.reading).toBe(
				'partial',
			);
		});

		it.skip('renders the unaccounted read', () => {
			expect(
				renderLens('const x = 1; "').querySelector('[data-scanme-unaccounted]'),
			).toBeTruthy();
		});

		it.skip('the unaccounted read carries no fate', () => {
			expect(
				renderLens('const x = 1; "')
					.querySelector<HTMLElement>('[data-scanme-unaccounted]')
					?.hasAttribute('data-fate'),
			).toBe(false);
		});

		it.skip('the unaccounted read carries no standing', () => {
			expect(
				renderLens('const x = 1; "')
					.querySelector<HTMLElement>('[data-scanme-unaccounted]')
					?.hasAttribute('data-standing'),
			).toBe(false);
		});

		it.skip('the unaccounted read carries no mark', () => {
			expect(
				renderLens('const x = 1; "')
					.querySelector<HTMLElement>('[data-scanme-unaccounted]')
					?.hasAttribute('data-marked'),
			).toBe(false);
		});

		it.skip('renders the remainder', () => {
			expect(
				renderLens('const x = 1; "').querySelector('[data-scanme-remainder]'),
			).toBeTruthy();
		});

		it.skip('the three regions rejoin the program', () => {
			const container = renderLens('const x = 1; "');
			expect(
				container.querySelector<HTMLElement>('[data-scanme-source]')
					?.textContent,
			).toBe('const x = 1; "');
		});

		it.skip('the stop is absent until the learner walks into it', () => {
			expect(
				renderLens('const x = 1; "').querySelector('[data-scanme-stop]'),
			).toBeNull();
		});

		it.skip('a coinciding boundary renders no unaccounted region', () => {
			expect(
				renderLens('const x = 1; `abc').querySelector(
					'[data-scanme-unaccounted]',
				),
			).toBeNull();
		});

		it.skip('a coinciding boundary still renders the remainder', () => {
			expect(
				renderLens('const x = 1; `abc').querySelector(
					'[data-scanme-remainder]',
				),
			).toBeTruthy();
		});

		it.skip('a whole reading never renders an unaccounted region', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-unaccounted]'),
			).toBeNull();
		});

		it.skip('an empty walk renders no element spans', () => {
			expect(elements(renderLens('\n\n\n"'))).toHaveLength(0);
		});
	});

	describe('the end of the walk', () => {
		it.skip('the forward control is absent at the last position', () => {
			const container = renderLens('const x = 1');
			walkToEnd(container);
			expect(container.querySelector('[data-scanme-forward]')).toBeNull();
		});

		it.skip('every span is scanned at the last position', () => {
			const container = renderLens('const x = 1');
			walkToEnd(container);
			expect(
				elements(container).every(
					(span) => span.dataset.standing === 'scanned',
				),
			).toBe(true);
		});

		it.skip('the position counts every element at the end', () => {
			const container = renderLens('const x = 1');
			walkToEnd(container);
			expect(root(container).dataset.position).toBe('7');
		});

		it.skip('a whole reading draws no stop at the last position', () => {
			const container = renderLens('const x = 1');
			walkToEnd(container);
			expect(container.querySelector('[data-scanme-stop]')).toBeNull();
		});

		it.skip('a partial reading draws the stop at the last position', () => {
			const container = renderLens('const x = 1; "');
			walkToEnd(container);
			expect(container.querySelector('[data-scanme-stop]')).toBeTruthy();
		});

		it.skip('an empty walk draws the stop at its only position', () => {
			expect(
				renderLens('\n\n\n"').querySelector('[data-scanme-stop]'),
			).toBeTruthy();
		});
	});

	describe('keyboard and assistive technology', () => {
		it.skip('the forward control is a button', () => {
			expect(
				renderLens('const x = 1').querySelector('[data-scanme-forward]')
					?.tagName,
			).toBe('BUTTON');
		});

		it.skip('the back control is a button', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(container.querySelector('[data-scanme-back]')?.tagName).toBe(
				'BUTTON',
			);
		});

		it.skip('no data hook duplicates the current element', () => {
			const container = renderLens('const x = 1');
			forward(container);
			expect(
				elements(container).some((span) =>
					Object.keys(span.dataset).some((key) =>
						key.toLowerCase().includes('current'),
					),
				),
			).toBe(false);
		});
	});
});
