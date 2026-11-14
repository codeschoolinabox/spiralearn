// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { cleanup, render, screen, within } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import Legend from '../legend.jsx';

afterEach(cleanup);

const LINES = [
	"a box is a form; the word on it is the form's head",
	'an edge means "element of"; the thick one goes to the head',
	"the pill counts the form's elements",
	"colour is the atom's kind",
	'an underline is a special form',
	'a deeper box sits on a greyer wash',
	'a dashed box is a blank to fill',
	'a dotted box on a dashed edge stands where something is missing',
	'a filled box is marked: the target, right or wrong; a faded one is dimmed',
];

const SAMPLES = [
	'g.node.role-headed > rect.box',
	'path.edge.head',
	'rect.arity',
	'g.node.role-leaf.k-string > text.label',
	'g.node.role-leaf.k-symbol.special > text.label',
	'g.node.role-headed > rect.box',
	'g.node.role-blank > rect.box',
	'g.node.role-ghost > rect.box',
	'g.node.mark-target > rect.box',
];

function items(): HTMLElement[] {
	render(<Legend />);
	return within(
		screen.getByRole('list', { name: 'how to read the tree' }),
	).getAllByRole('listitem');
}

function lineText(item: HTMLElement): string {
	return Array.from(item.childNodes)
		.filter((node) => node.nodeName.toLowerCase() !== 'svg')
		.map((node) => node.textContent)
		.join('');
}

function drawn(item: HTMLElement | undefined, selector: string): boolean {
	return item?.querySelector(`svg.scm-tree ${selector}`) !== null;
}

function readSheet(): string {
	return readFileSync(path.join(import.meta.dirname, '..', 'tree.css'), 'utf8');
}

function selectorsOf(sheet: string): string[] {
	return sheet
		.replaceAll(/\/\*[\s\S]*?\*\//gu, '')
		.split('}')
		.map((rule) => rule.split('{')[0]?.trim() ?? '')
		.filter((selector) => selector !== '');
}

describe.skip('Legend', () => {
	describe('one', () => {
		it('is a list labelled how to read the tree, of the legend’s class', () => {
			render(<Legend />);
			expect(
				screen.getByRole('list', { name: 'how to read the tree' }).className,
			).toBe('scm-tree-legend');
		});
	});

	describe('many', () => {
		it('says its nine lines, in order', () => {
			expect(items().map((item) => lineText(item))).toEqual(LINES);
		});

		it('gives every line a sample of the picture, hidden from assistive tech', () => {
			expect(
				items().map((item) =>
					item.querySelector('svg.scm-tree')?.getAttribute('aria-hidden'),
				),
			).toEqual(LINES.map(() => 'true'));
		});

		it('draws each line’s sample with the classes a face derives', () => {
			expect(
				items().map((item, index) => drawn(item, SAMPLES[index] ?? '')),
			).toEqual(LINES.map(() => true));
		});

		it('the edge sample draws the pip', () => {
			expect(drawn(items()[1], 'circle.pip')).toBe(true);
		});

		it('the edge sample draws a thin edge beside the thick one', () => {
			expect(drawn(items()[1], 'path.edge:not(.head)')).toBe(true);
		});

		it('the hue sample draws a second kind', () => {
			expect(drawn(items()[3], 'g.node.role-leaf.k-integer > text.label')).toBe(
				true,
			);
		});

		it('the wash sample draws its second box deeper', () => {
			const boxes =
				items()[5]?.querySelectorAll<SVGGElement>('g.node.role-headed');
			expect(boxes?.[1]?.style.getPropertyValue('--d')).toBe('3');
		});

		it('the ghost sample hangs on a dashed ghost edge', () => {
			expect(drawn(items()[7], 'path.edge.ghost')).toBe(true);
		});

		it('the marks sample draws a right box', () => {
			expect(drawn(items()[8], 'g.node.mark-right > rect.box')).toBe(true);
		});

		it('the marks sample draws a wrong box', () => {
			expect(drawn(items()[8], 'g.node.mark-wrong > rect.box')).toBe(true);
		});

		it('the marks sample draws a dimmed box', () => {
			expect(drawn(items()[8], 'g.node.mark-dim > rect.box')).toBe(true);
		});
	});

	describe('boundary — the faces', () => {
		it('underlines the word underline', () => {
			expect(items()[4]?.querySelector('u')?.textContent).toBe('underline');
		});

		it('takes no weight or slant in its markup', () => {
			render(<Legend />);
			expect(document.querySelectorAll('b, strong, i, em')).toHaveLength(0);
		});

		it('its sheet gives nothing a font-weight or a font-style', () => {
			expect(/font-(?:weight|style)/u.test(readSheet())).toBe(false);
		});

		it('its sheet puts no weight or slant in a font shorthand', () => {
			expect(
				/font:[^;]*\b(?:bold|bolder|italic|oblique|[1-9]00)\b/u.test(
					readSheet(),
				),
			).toBe(false);
		});
	});

	describe('exception — the sheet stays the tree’s', () => {
		it('its sheet has no at-rules', () => {
			expect(
				/@[a-z-]+/u.test(readSheet().replaceAll(/\/\*[\s\S]*?\*\//gu, '')),
			).toBe(false);
		});

		it('its sheet scopes every rule under the tree or the legend', () => {
			expect(
				selectorsOf(readSheet()).filter(
					(selector) =>
						!selector
							.split(',')
							.every((part) => /^\s*\.scm-tree(?:-legend)?\b/u.test(part)),
				),
			).toEqual([]);
		});

		it('every page variable it reads carries a fallback', () => {
			expect(
				readSheet().match(/var\(--(?:line|lit-line|lit-bg)\s*\)/gu),
			).toBeNull();
		});
	});
});
