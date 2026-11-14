// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import Disclosure from '../disclosure.jsx';

afterEach(cleanup);

function mount(): HTMLDetailsElement | null {
	render(
		<Disclosure id="help" summary="how to read this">
			<p>inside</p>
		</Disclosure>,
	);
	return document.querySelector<HTMLDetailsElement>('#help');
}

describe.skip('Disclosure', () => {
	describe('one', () => {
		it('renders a details element with the given id', () => {
			expect(mount()?.tagName).toBe('DETAILS');
		});

		it('starts shut', () => {
			expect(mount()?.open).toBe(false);
		});

		it('its summary says the summary text', () => {
			mount();
			expect(screen.getByText('how to read this').tagName).toBe('SUMMARY');
		});

		it('holds its children after the summary', () => {
			expect(mount()?.lastElementChild?.textContent).toBe('inside');
		});
	});

	describe('many — opening and shutting is the element’s own', () => {
		it('a click on the summary opens it', () => {
			const details = mount();
			fireEvent.click(screen.getByText('how to read this'));
			expect(details?.open).toBe(true);
		});

		it('a second click shuts it again', () => {
			const details = mount();
			fireEvent.click(screen.getByText('how to read this'));
			fireEvent.click(screen.getByText('how to read this'));
			expect(details?.open).toBe(false);
		});

		it('a remount starts shut again: nothing is remembered', () => {
			mount();
			fireEvent.click(screen.getByText('how to read this'));
			cleanup();
			expect(mount()?.open).toBe(false);
		});
	});

	describe('exception', () => {
		it('a summary that looks like markup reaches the page as text', () => {
			render(
				<Disclosure id="x" summary="<b>controls</b>">
					<p>inside</p>
				</Disclosure>,
			);
			expect(screen.getByText('<b>controls</b>').tagName).toBe('SUMMARY');
		});
	});
});
