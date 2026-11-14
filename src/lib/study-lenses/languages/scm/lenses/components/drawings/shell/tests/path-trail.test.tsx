// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type {
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import PathTrail from '../path-trail.jsx';

afterEach(cleanup);

// (define (square x) (* x x)) c
const TREE: SexpSequence = [['define', ['square', 'x'], ['*', 'x', 'x']], 'c'];

function mount(
	path: SexpPath | null,
	onFocus: (path: SexpPath | null) => void = vi.fn(),
): HTMLElement | null {
	render(<PathTrail tree={TREE} path={path} onFocus={onFocus} />);
	return document.querySelector<HTMLElement>('nav.path-trail');
}

function crumbs(): string[] {
	return screen.getAllByRole('button').map((button) => button.textContent);
}

function current(): string[] {
	return screen
		.getAllByRole('button')
		.filter((button) => button.getAttribute('aria-current') === 'location')
		.map((button) => button.textContent);
}

describe.skip('PathTrail', () => {
	describe('zero — every kind of nothing gives the root crumb alone', () => {
		it.each<[string, SexpPath | null]>([
			['null', null],
			['the root path', '$'],
			['a path not of the minted form', '$.00'],
			['a trailing dot', '$.0.'],
			['a path naming no node', '$.5'],
		])('%s', (_name, path) => {
			mount(path);
			expect(crumbs()).toEqual(['whole source']);
			expect(current()).toEqual(['whole source']);
		});

		it('a click on the root crumb calls onFocus with null', () => {
			const onFocus = vi.fn();
			mount(null, onFocus);
			fireEvent.click(screen.getByRole('button', { name: 'whole source' }));
			expect(onFocus.mock.calls).toEqual([[null]]);
		});
	});

	describe('one', () => {
		it('renders a nav labelled trail holding one ordered list', () => {
			const nav = mount('$.0');
			expect(nav?.getAttribute('aria-label')).toBe('trail');
			expect(nav?.children).toHaveLength(1);
			expect(nav?.firstElementChild?.tagName).toBe('OL');
		});

		it('a top-level form is named form 1, after the root crumb', () => {
			mount('$.0');
			expect(crumbs()).toEqual(['whole source', 'form 1']);
		});

		it('a top-level leaf is named leaf 2', () => {
			mount('$.1');
			expect(crumbs()).toEqual(['whole source', 'leaf 2']);
		});

		it('every crumb is a button of type button', () => {
			mount('$.0');
			expect(
				screen
					.getAllByRole('button')
					.filter((button) => button.getAttribute('type') !== 'button'),
			).toEqual([]);
		});
	});

	describe('many', () => {
		it('names element 0 inside a form the head, never 0', () => {
			mount('$.0.0');
			expect(crumbs()).toEqual(['whole source', 'form 1', 'head']);
		});

		it('names each step outermost first, operands counted from 1', () => {
			mount('$.0.2.1');
			expect(crumbs()).toEqual([
				'whole source',
				'form 1',
				'element 2',
				'element 1',
			]);
		});

		it('only the deepest crumb is the current location', () => {
			mount('$.0.2.1');
			expect(current()).toEqual(['element 1']);
		});

		it('a click on a step calls onFocus with that step’s path', () => {
			const onFocus = vi.fn();
			mount('$.0.2.1', onFocus);
			fireEvent.click(screen.getByRole('button', { name: 'element 2' }));
			expect(onFocus.mock.calls).toEqual([['$.0.2']]);
		});

		it('a click on the root crumb under a focus calls onFocus with null', () => {
			const onFocus = vi.fn();
			mount('$.0.2', onFocus);
			fireEvent.click(screen.getByRole('button', { name: 'whole source' }));
			expect(onFocus.mock.calls).toEqual([[null]]);
		});

		it('a click on the current crumb still reports it', () => {
			const onFocus = vi.fn();
			mount('$.0.2', onFocus);
			fireEvent.click(screen.getByRole('button', { name: 'element 2' }));
			expect(onFocus.mock.calls).toEqual([['$.0.2']]);
		});
	});

	describe('boundary — the separators', () => {
		it('reads whole source › form 1 › head', () => {
			expect(mount('$.0.0')?.textContent).toBe('whole source›form 1›head');
		});

		it('each separator is hidden from a screen reader, first in its item', () => {
			const nav = mount('$.0.0');
			const items = Array.from(nav?.querySelectorAll('li') ?? []);
			expect(items).toHaveLength(3);
			expect(items[0]?.querySelector('span')).toBeNull();
			expect(
				items
					.slice(1)
					.map((item) => [
						item.firstElementChild?.tagName,
						item.firstElementChild?.getAttribute('aria-hidden'),
						item.firstElementChild?.textContent,
						item.lastElementChild?.tagName,
					]),
			).toEqual([
				['SPAN', 'true', '›', 'BUTTON'],
				['SPAN', 'true', '›', 'BUTTON'],
			]);
		});
	});

	describe('exception — the focus is the lens’s', () => {
		it('a click changes nothing on screen until the lens hands a new path', () => {
			mount('$.0.2.1', vi.fn());
			fireEvent.click(screen.getByRole('button', { name: 'whole source' }));
			expect(crumbs()).toHaveLength(4);
			expect(current()).toEqual(['element 1']);
		});
	});
});
