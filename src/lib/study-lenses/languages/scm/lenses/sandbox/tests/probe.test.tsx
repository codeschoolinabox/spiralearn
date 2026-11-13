// @vitest-environment jsdom

/**
 * Examples for a probe: what it shows, a throw kept to its own panel, the
 * recovery, and a clean unmount.
 *
 * @remarks
 * Rendered outside `act` (spike S3): inside it React rethrows a child root's
 * error instead of reporting it to `onUncaughtError`. So these tests use
 * `createRoot` directly and wait for React to settle.
 */

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Probe from '../probe.jsx';

const globals = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };

async function settle(): Promise<void> {
	for (let turn = 0; turn < 5; turn += 1) {
		await new Promise((resolve) => setTimeout(resolve, 0));
	}
}

function thrower(message: string): () => React.ReactNode {
	return () => {
		throw new Error(message);
	};
}

let host: HTMLElement;
let root: Root;

beforeEach(() => {
	globals.IS_REACT_ACT_ENVIRONMENT = false;
	host = document.createElement('div');
	document.body.append(host);
	root = createRoot(host);
});

afterEach(async () => {
	root.unmount();
	host.remove();
	await settle();
});

function alertIn(title: string): string | null {
	const section = Array.from(host.querySelectorAll('section')).find(
		(each) => each.querySelector('h2')?.textContent === title,
	);
	return section?.querySelector('[role="alert"]')?.textContent ?? null;
}

describe('Probe', () => {
	it('shows its title and what render gives', async () => {
		root.render(<Probe title="one" render={() => <b>hello</b>} />);
		await settle();
		expect(host.querySelector('h2')?.textContent).toBe('one');
		expect(host.querySelector('b')?.textContent).toBe('hello');
		expect(alertIn('one')).toBe(null);
	});

	it('shows a throw in its own panel and leaves a sibling standing', async () => {
		const consoleError = vi
			.spyOn(console, 'error')
			.mockImplementation(() => {});
		root.render(
			<>
				<Probe title="broken" render={thrower('not implemented — here')} />
				<Probe title="fine" render={() => 'fine 1'} />
			</>,
		);
		await settle();
		expect(alertIn('broken')).toBe('not implemented — here');
		expect(alertIn('fine')).toBe(null);
		expect(host.textContent).toContain('fine 1');
		expect(consoleError).not.toHaveBeenCalled();
		consoleError.mockRestore();
	});

	it('shows a throw from the tree render gives, not only from render itself', async () => {
		function Throws(): React.ReactElement {
			throw new Error('in the tree');
		}
		root.render(<Probe title="deep" render={() => <Throws />} />);
		await settle();
		expect(alertIn('deep')).toBe('in the tree');
	});

	it('recovers on a later render that succeeds', async () => {
		root.render(<Probe title="p" render={thrower('boom')} />);
		await settle();
		expect(alertIn('p')).toBe('boom');
		root.render(<Probe title="p" render={() => 'better'} />);
		await settle();
		expect(alertIn('p')).toBe(null);
		expect(host.textContent).toContain('better');
	});

	it('calls render a bounded number of times when it always throws', async () => {
		const render = vi.fn(thrower('again'));
		root.render(<Probe title="p" render={render} />);
		await settle();
		await settle();
		expect(alertIn('p')).toBe('again');
		expect(render.mock.calls.length).toBeLessThan(10);
	});

	it('removes its inner root on unmount, under StrictMode too', async () => {
		root.render(
			<React.StrictMode>
				<Probe title="p" render={() => <i>inside</i>} />
			</React.StrictMode>,
		);
		await settle();
		expect(host.querySelectorAll('i')).toHaveLength(1);
		root.render(<></>);
		await settle();
		expect(host.innerHTML).toBe('');
	});

	it('shows String(error) for a thrown non-error', async () => {
		function throwsText(): React.ReactNode {
			// eslint-disable-next-line @typescript-eslint/only-throw-error -- the case under test is a thrown non-error
			throw 'plain text';
		}
		root.render(<Probe title="text" render={throwsText} />);
		await settle();
		expect(alertIn('text')).toBe('plain text');
	});
});
