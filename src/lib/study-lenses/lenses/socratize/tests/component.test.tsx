// @vitest-environment jsdom

import { cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import embody from '../../../languages/js/embodiments/js/index.js';
import socratizeLens from '../index.jsx';

afterEach(cleanup);

const NESTED =
	"const d = getData();\nif (d.length > 0) {\n  console.log(d[0]);\n} else {\n  console.log('none');\n}\n";

function renderLens(source: string): HTMLElement {
	const { container } = render(
		<socratizeLens.main embodiment={embody(source)} config={{}} />,
	);
	return container;
}

function renderWith(source: string, disclosure: string): HTMLElement {
	const { container } = render(
		<socratizeLens.main embodiment={embody(source)} config={{ disclosure }} />,
	);
	return container;
}

function root(container: HTMLElement): HTMLElement {
	const element = container.querySelector<HTMLElement>(
		'[data-lens="socratize"]',
	);
	if (!element) throw new Error('missing the socratize root');
	return element;
}

function pieces(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-socratize-element]'),
	);
}

function picked(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-socratize-picked]'),
	);
}

function tabs(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-socratize-tab]'),
	);
}

function cards(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-socratize-card]'),
	);
}

function prompts(container: HTMLElement): ReadonlyArray<HTMLElement> {
	return Array.from(
		container.querySelectorAll<HTMLElement>('[data-socratize-question]'),
	);
}

function overview(container: HTMLElement): HTMLElement {
	const element = container.querySelector<HTMLElement>(
		'[data-socratize-overview]',
	);
	if (!element) throw new Error('missing the shelf');
	return element;
}

function panel(container: HTMLElement): HTMLElement {
	const element = container.querySelector<HTMLElement>(
		'[data-socratize-panel]',
	);
	if (!element) throw new Error('missing the panel');
	return element;
}

function pick(container: HTMLElement, index: number): void {
	const piece = pieces(container)[index];
	if (!piece) throw new Error('missing the piece to press');
	fireEvent.click(piece);
}

function reveal(container: HTMLElement, index: number): void {
	const control = container.querySelectorAll<HTMLElement>(
		'[data-socratize-reveal]',
	)[index];
	if (!control) throw new Error('missing the reveal control');
	fireEvent.click(control);
}

describe('socratize surface', () => {
	describe('the lens object', () => {
		it('is named for the module', () => {
			expect(socratizeLens.name).toBe('socratize');
		});

		it('declares the source phase', () => {
			expect(socratizeLens.phase).toBe('source');
		});

		it('is frozen at construction', () => {
			expect(Object.isFrozen(socratizeLens)).toBe(true);
		});

		it.skip('carries a label a learner reads', () => {
			expect(socratizeLens.label.length).toBeGreaterThan(0);
		});

		it.skip('does not draw its machine name as the label', () => {
			expect(socratizeLens.label).not.toBe(socratizeLens.name);
		});

		it.skip('declares a configuration factory', () => {
			expect(Object.hasOwn(socratizeLens, 'config')).toBe(true);
		});

		it.skip('proposes no next study step', () => {
			expect(Object.hasOwn(socratizeLens, 'recommend')).toBe(false);
		});

		it.skip('the factory resolves the staged ladder by default', () => {
			expect(socratizeLens.config?.({}).disclosure).toBe('ladder');
		});
	});

	describe('the drawn program', () => {
		it.skip('renders the lens root', () => {
			expect(root(renderLens('const x = 1;'))).toBeTruthy();
		});

		it.skip('renders the source region', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-source]'),
			).toBeTruthy();
		});

		it.skip('renders one piece per published element', () => {
			expect(pieces(renderLens('const x = 1;'))).toHaveLength(8);
		});

		it.skip('the pieces rejoin the program', () => {
			expect(
				pieces(renderLens('const x = 1;'))
					.map((piece) => piece.textContent)
					.join(''),
			).toBe('const x = 1;');
		});

		it.skip('every piece carries its own start offset', () => {
			expect(
				pieces(renderLens('const x = 1;')).map(
					(piece) => piece.dataset.socratizeElement,
				),
			).toEqual(['0', '5', '6', '7', '8', '9', '10', '11']);
		});

		it.skip('whitespace is drawn as a piece like any other', () => {
			expect(pieces(renderLens('const x = 1;'))[1]?.textContent).toBe(' ');
		});

		it.skip('picking does not change how many pieces there are', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(pieces(container)).toHaveLength(8);
		});

		it.skip('picking does not change any piece’s text', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(
				pieces(container)
					.map((piece) => piece.textContent)
					.join(''),
			).toBe('const x = 1;');
		});
	});

	// Un-colorized is asserted here as the STRUCTURAL property — the drawn
	// pieces are undifferentiated, and after a pick the only attribute that
	// differs across them is the picked mark. The visual property (black on
	// white, no highlight) is a 🔍 sandbox obligation: jsdom paints nothing, so
	// an absence-of-colour assertion here would pass on a colorized surface.
	// The drawn pieces carry the learner's own characters, so they are this
	// surface's only untrusted content. textContent alone cannot witness the
	// hazard — it reads identically whether the markup was escaped or parsed —
	// so the load-bearing row is the child-element count.
	describe('the learner’s own characters render as characters', () => {
		it.skip('a program carrying markup draws no elements of its own', () => {
			expect(
				pieces(renderLens('const m = "<img src=x onerror=alert(1)>";')).flatMap(
					(piece) => Array.from(piece.children),
				),
			).toHaveLength(0);
		});

		it.skip('a program carrying markup still rejoins its source', () => {
			expect(
				pieces(renderLens('const m = "<img src=x onerror=alert(1)>";'))
					.map((piece) => piece.textContent)
					.join(''),
			).toBe('const m = "<img src=x onerror=alert(1)>";');
		});

		it.skip('a closing tag in the source is not read as markup', () => {
			expect(
				pieces(renderLens('const m = "</span><b>x</b>";')).flatMap((piece) =>
					Array.from(piece.children),
				),
			).toHaveLength(0);
		});
	});

	describe('the program is drawn un-colorized', () => {
		it.skip('every piece carries the same class list before any pick', () => {
			expect(
				new Set(
					pieces(renderLens('const x = 1;')).map((piece) => piece.className),
				).size,
			).toBe(1);
		});

		it.skip('no piece carries a kind, a category or any other decoration hook', () => {
			expect(
				pieces(renderLens('const x = 1;')).flatMap((piece) =>
					Object.keys(piece.dataset),
				),
			).toEqual(Array.from({ length: 8 }, () => 'socratizeElement'));
		});

		it.skip('after a pick, the picked mark is the only attribute that differs', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(
				new Set(
					pieces(container).map((piece) =>
						Array.from(piece.attributes)
							.map((attribute) => attribute.name)
							.filter((name) => name !== 'data-socratize-picked')
							.join(' '),
					),
				).size,
			).toBe(1);
		});
	});

	describe('the picked span', () => {
		it.skip('nothing is marked before a pick', () => {
			expect(picked(renderLens('const x = 1;'))).toHaveLength(0);
		});

		it.skip('picking marks the active question’s anchor', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(picked(container)).toHaveLength(1);
		});

		it.skip('the marked run is the innermost anchor, not the enclosing one', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(picked(container)[0]?.textContent).toBe('1');
		});

		it.skip('a new pick resets the choice of tab', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			fireEvent.click(tabs(container)[3]);
			pick(container, 0);
			expect(tabs(container)[0]?.getAttribute('aria-selected')).toBe('true');
		});

		it.skip('a new pick resolving fewer questions draws the first of them', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			fireEvent.click(tabs(container)[3]);
			pick(container, 0);
			expect(cards(container)[0]?.dataset.socratizeCard).toBe('0');
		});

		it.skip('a new pick re-marks the program from the reset tab', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			fireEvent.click(tabs(container)[3]);
			pick(container, 0);
			expect(picked(container)).toHaveLength(8);
		});

		it.skip('switching tabs re-marks the program', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			fireEvent.click(tabs(container)[1]);
			expect(picked(container)).toHaveLength(8);
		});

		it.skip('the marked run covers whole pieces, so the pieces rejoin the anchor', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(
				picked(container)
					.map((piece) => piece.textContent)
					.join(''),
			).toBe('const x = 1;');
		});

		it.skip('a pick that resolves nothing marks nothing', () => {
			const container = renderLens('let a = 1;\nlet b = 2;');
			pick(container, 8);
			expect(picked(container)).toHaveLength(0);
		});

		it.skip('reading a shelf card marks nothing on the program', () => {
			const container = renderLens('let a = 1; let b = 2;');
			reveal(container, 0);
			expect(picked(container)).toHaveLength(0);
		});
	});

	describe('the neutral empty state', () => {
		it.skip('an empty program renders the root', () => {
			expect(root(renderLens(''))).toBeTruthy();
		});

		it.skip('an empty program renders the neutral notice', () => {
			expect(
				renderLens('').querySelector('[data-socratize-empty]'),
			).toBeTruthy();
		});

		it.skip('the notice is not an alert', () => {
			expect(
				renderLens('')
					.querySelector('[data-socratize-empty]')
					?.getAttribute('role'),
			).toBe(null);
		});

		it.skip('an empty program renders no shelf', () => {
			expect(
				renderLens('').querySelector('[data-socratize-overview]'),
			).toBeNull();
		});

		it.skip('an empty program renders no pieces to press', () => {
			expect(pieces(renderLens(''))).toHaveLength(0);
		});
	});

	describe('questions, but none about the whole program', () => {
		it.skip('the program is still drawn', () => {
			expect(pieces(renderLens('const x = 1;'))).toHaveLength(8);
		});

		it.skip('no shelf is drawn, because nothing is whole-program', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-overview]'),
			).toBeNull();
		});

		it.skip('no panel is drawn, because nothing has been picked', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-panel]'),
			).toBeNull();
		});

		it.skip('no neutral notice is drawn, because the model is not empty', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-empty]'),
			).toBeNull();
		});

		it.skip('the pieces are pressable even though nothing is visible', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-panel]')).toBeTruthy();
		});
	});

	// Human ruling 2026-09-16: the lens goes on ignoring language levels, and it
	// is fine that the catalog does not cover every construct — but the surface
	// must HANDLE a program it covers thinly. A `for` loop's header carries no
	// question, so half its pieces resolve nothing; these rows pin that the
	// surface is still correct there rather than merely not crashing.
	describe('a program the catalog covers thinly', () => {
		it.skip('every piece is still drawn', () => {
			expect(
				pieces(
					renderLens('for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n'),
				),
			).toHaveLength(36);
		});

		it.skip('the pieces still rejoin the program', () => {
			expect(
				pieces(
					renderLens('for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n'),
				)
					.map((piece) => piece.textContent)
					.join(''),
			).toBe('for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n');
		});

		it.skip('a piece the catalog covers opens its panel', () => {
			const container = renderLens(
				'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n',
			);
			pick(container, 4);
			expect(container.querySelector('[data-socratize-panel]')).toBeTruthy();
		});

		it.skip('a piece of the loop header opens nothing', () => {
			const container = renderLens(
				'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n',
			);
			pick(container, 0);
			expect(container.querySelector('[data-socratize-panel]')).toBeNull();
		});

		it.skip('a piece that opens nothing marks nothing', () => {
			const container = renderLens(
				'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n',
			);
			pick(container, 0);
			expect(picked(container)).toHaveLength(0);
		});

		it.skip('the shelf is untouched by a press that resolves nothing', () => {
			const container = renderLens(
				'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}\n',
			);
			pick(container, 0);
			expect(container.querySelector('[data-socratize-overview]')).toBeTruthy();
		});
	});

	// The human's 2026-09-16 ruling obliges the lens to HANDLE a program the
	// catalog covers thinly — and the floor of that range is zero. An ordinary
	// function declaration is outside the language level the engine serves, so
	// it yields an EMPTY model while still being 17 pressable pieces of real
	// source. That reaches the same neutral notice as an empty program by a
	// completely different route, and nothing else in this suite covers it.
	describe('an out-of-level program', () => {
		it.skip('is offered and renders its program', () => {
			expect(
				pieces(renderLens('function greet(name) {\n  return name;\n}\n')),
			).toHaveLength(17);
		});

		it.skip('draws the neutral notice, because its model is empty', () => {
			expect(
				renderLens('function greet(name) {\n  return name;\n}\n').querySelector(
					'[data-socratize-empty]',
				),
			).toBeTruthy();
		});

		it.skip('draws no shelf', () => {
			expect(
				renderLens('function greet(name) {\n  return name;\n}\n').querySelector(
					'[data-socratize-overview]',
				),
			).toBeNull();
		});

		it.skip('opens no panel, because no piece resolves anything', () => {
			const container = renderLens(
				'function greet(name) {\n  return name;\n}\n',
			);
			pick(container, 0);
			expect(container.querySelector('[data-socratize-panel]')).toBeNull();
		});
	});

	describe('the shelf', () => {
		it.skip('a program with whole-program questions renders the shelf', () => {
			expect(
				renderLens('let a = 1; let b = 2;').querySelector(
					'[data-socratize-overview]',
				),
			).toBeTruthy();
		});

		it.skip('the shelf holds one card per whole-program question', () => {
			expect(cards(renderLens('let a = 1; let b = 2;'))).toHaveLength(1);
		});

		it.skip('a shelf card is keyed by its model index', () => {
			expect(
				cards(renderLens('let a = 1; let b = 2;'))[0]?.dataset.socratizeCard,
			).toBe('4');
		});

		it.skip('a longer program shelves three questions', () => {
			expect(cards(renderLens(NESTED))).toHaveLength(3);
		});

		it.skip('the shelf is visible without any press', () => {
			expect(
				renderLens('let a = 1; let b = 2;').querySelector(
					'[data-socratize-panel]',
				),
			).toBeNull();
		});

		it.skip('a press in the source leaves the shelf standing', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-overview]')).toBeTruthy();
		});
	});

	describe('a pick opens the panel', () => {
		it.skip('picking a piece opens the panel', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(container.querySelector('[data-socratize-panel]')).toBeTruthy();
		});

		it.skip('the panel draws one card, for the active tab alone', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(cards(container)).toHaveLength(1);
		});

		it.skip('the card is the innermost question', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(cards(container)[0]?.dataset.socratizeCard).toBe('3');
		});

		it.skip('the card carries its question’s category', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(cards(container)[0]?.dataset.socratizeCategory).toBe('clarity');
		});

		it.skip('picking whitespace inside an anchor opens that anchor', () => {
			const container = renderLens('const x = 1;');
			pick(container, 5);
			expect(cards(container)[0]?.dataset.socratizeCard).toBe('0');
		});

		it.skip('a press that resolves nothing draws no panel', () => {
			const container = renderLens('let a = 1;\nlet b = 2;');
			pick(container, 8);
			expect(container.querySelector('[data-socratize-panel]')).toBeNull();
		});

		it.skip('a press that resolves nothing closes an open panel', () => {
			const container = renderLens('let a = 1;\nlet b = 2;');
			pick(container, 0);
			pick(container, 8);
			expect(container.querySelector('[data-socratize-panel]')).toBeNull();
		});

		it.skip('picking again elsewhere replaces the panel’s question', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			pick(container, 9);
			expect(cards(container)[0]?.dataset.socratizeCard).toBe('6');
		});

		it.skip('the panel is drawn above the shelf', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			expect(
				panel(container).compareDocumentPosition(overview(container)),
			).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		});
	});

	describe('the tab strip', () => {
		it.skip('a pick resolving one question draws no strip at all', () => {
			const container = renderLens('x;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-tablist]')).toBeNull();
		});

		it.skip('a pick resolving one question still draws its card', () => {
			const container = renderLens('x;');
			pick(container, 0);
			expect(cards(container)).toHaveLength(1);
		});

		it.skip('a pick resolving several draws the strip', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(container.querySelector('[data-socratize-tablist]')).toBeTruthy();
		});

		it.skip('a pick resolving several draws one tab each', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(tabs(container)).toHaveLength(4);
		});

		it.skip('the first tab is selected', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(tabs(container)[0]?.getAttribute('aria-selected')).toBe('true');
		});

		it.skip('exactly one tab is selected', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(container.querySelectorAll('[aria-selected="true"]')).toHaveLength(
				1,
			);
		});

		it.skip('a tab is labelled by its question’s category', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(tabs(container)[0]?.textContent).toContain('voice');
		});

		it.skip('eight co-anchored questions draw eight tabs, uncapped', () => {
			const container = renderLens(NESTED);
			pick(container, 20);
			expect(tabs(container)).toHaveLength(8);
		});

		it.skip('repeated labels are numbered within their run', () => {
			const container = renderLens(NESTED);
			pick(container, 20);
			expect(tabs(container).map((tab) => tab.textContent)).toEqual([
				'clarity 1',
				'clarity 2',
				'clarity 3',
				'clarity 4',
				'clarity 5',
				'clarity 6',
				'clarity 7',
				'clarity 8',
			]);
		});
	});

	describe('the card and the Feedback Ladder', () => {
		it.skip('the card shows its question’s framing', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(
				container.querySelector('[data-socratize-context]')?.textContent,
			).toContain('1-character name');
		});

		it.skip('the framing’s markdown renders as the characters it is', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			expect(
				container.querySelector('[data-socratize-context]')?.textContent,
			).toContain('**implementation**');
		});

		it.skip('the framing renders no markup of its own', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			expect(
				container.querySelector('[data-socratize-context]')?.children,
			).toHaveLength(0);
		});

		it.skip('a card opens on one rung', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(prompts(container)).toHaveLength(1);
		});

		it.skip('the rung it opens on is the lowest present one', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(prompts(container)[0]?.dataset.socratizeRegister).toBe('open');
		});

		it.skip('a question carrying no open rung opens on pointed', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(prompts(container)[0]?.dataset.socratizeRegister).toBe('pointed');
		});

		it.skip('each rung draws its own label', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(
				container.querySelector('[data-socratize-register-badge]')?.textContent,
			).toBe('open');
		});

		it.skip('a prompt carrying no hints renders no disclosure', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-hints]')).toBeNull();
		});
	});

	describe('reveal', () => {
		it.skip('a multi-rung card offers a reveal control', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-reveal]')).toBeTruthy();
		});

		it.skip('a single-rung card offers none', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(container.querySelector('[data-socratize-reveal]')).toBeNull();
		});

		it.skip('revealing adds the next rung', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			reveal(container, 0);
			expect(prompts(container)).toHaveLength(2);
		});

		it.skip('revealing leaves the rungs below it on screen', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			reveal(container, 0);
			expect(prompts(container)[0]?.dataset.socratizeRegister).toBe('open');
		});

		it.skip('a fully revealed card offers no control, rather than a disabled one', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			reveal(container, 0);
			reveal(container, 0);
			expect(container.querySelector('[data-socratize-reveal]')).toBeNull();
		});

		it.skip('a revealed prompt’s hints sit inside its own rung', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 0);
			expect(
				prompts(cards(container)[0])[1]?.querySelector(
					'[data-socratize-hints]',
				),
			).toBeTruthy();
		});

		it.skip('a card’s revealed depth survives a re-pick', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 0);
			pick(container, 9);
			pick(container, 0);
			expect(prompts(cards(container)[0])).toHaveLength(2);
		});

		it.skip('escalating a shelf card leaves the panel’s card alone', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 1);
			expect(prompts(cards(container)[0])).toHaveLength(1);
		});

		it.skip('escalating a shelf card does escalate the shelf card', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 1);
			expect(prompts(cards(container)[1])).toHaveLength(2);
		});

		it.skip('two questions from one analyzer escalate independently', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 0);
			pick(container, 9);
			expect(prompts(cards(container)[0])).toHaveLength(1);
		});

		it.skip('the card that escalated is the one keyed by its model index', () => {
			const container = renderLens('let a = 1; let b = 2;');
			pick(container, 0);
			reveal(container, 0);
			pick(container, 9);
			pick(container, 0);
			expect(cards(container)[0]?.dataset.socratizeCard).toBe('0');
		});
	});

	// The immediate mode is DEFINED and has no render path in v1, so a card under
	// it FALLS THROUGH to the staged ladder and keeps its reveal control. The
	// human ruled 2026-09-11 that the fall-through is v1's behaviour and is
	// pinned here rather than left unstated — the DOM contract's third
	// reveal-absence clause says what the value MEANS, not what v1 does. Building
	// the mode must therefore change these two rows, deliberately and visibly.
	describe('the disclosure knob', () => {
		it.skip('an absent knob behaves as the staged ladder', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(prompts(container)).toHaveLength(1);
		});

		it.skip('an unrecognized value falls back to the staged ladder', () => {
			const container = renderWith('const x = 1;', 'gradual');
			pick(container, 0);
			expect(prompts(container)).toHaveLength(1);
		});

		it.skip('the immediate mode still renders a card', () => {
			const container = renderWith('const x = 1;', 'all');
			pick(container, 0);
			expect(cards(container)).toHaveLength(1);
		});

		it.skip('the immediate mode falls through to the staged ladder in v1', () => {
			const container = renderWith('const x = 1;', 'all');
			pick(container, 0);
			expect(prompts(container)).toHaveLength(1);
		});

		it.skip('the immediate mode keeps the reveal control in v1', () => {
			const container = renderWith('const x = 1;', 'all');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-reveal]')).toBeTruthy();
		});
	});

	describe('what this lens never renders', () => {
		it.skip('no verdict region, because nothing is judged', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-verdict]'),
			).toBeNull();
		});

		it.skip('no submit control, because nothing is answered', () => {
			expect(
				renderLens('const x = 1;').querySelector('[type="submit"]'),
			).toBeNull();
		});

		it.skip('no score, because nothing accumulates', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-score]'),
			).toBeNull();
		});

		it.skip('no attempt count, because there are no attempts', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-attempts]'),
			).toBeNull();
		});

		it.skip('no fallback notice for an unserviceable program, because the gate declines it', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-fallback]'),
			).toBeNull();
		});

		it.skip('no analyzer-error region, because that is the engine’s own site', () => {
			expect(
				renderLens('const x = 1;').querySelector('[data-socratize-errors]'),
			).toBeNull();
		});
	});

	describe('keyboard and assistive technology', () => {
		it.skip('the tab strip carries the tablist role', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(
				container
					.querySelector('[data-socratize-tablist]')
					?.getAttribute('role'),
			).toBe('tablist');
		});

		it.skip('each tab carries the tab role', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(tabs(container)[0]?.getAttribute('role')).toBe('tab');
		});

		it.skip('a tab is a button', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(tabs(container)[0]?.tagName).toBe('BUTTON');
		});

		it.skip('the reveal control is a button', () => {
			const container = renderLens('const x = 1;');
			pick(container, 0);
			expect(container.querySelector('[data-socratize-reveal]')?.tagName).toBe(
				'BUTTON',
			);
		});

		it.skip('an unselected tab says so rather than saying nothing', () => {
			const container = renderLens('const x = 1;');
			pick(container, 6);
			expect(tabs(container)[1]?.getAttribute('aria-selected')).toBe('false');
		});
	});
});
