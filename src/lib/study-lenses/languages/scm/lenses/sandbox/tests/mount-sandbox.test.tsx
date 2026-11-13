// @vitest-environment jsdom

/**
 * An example for mounting the bench: it renders into the host it is given.
 *
 * @remarks
 * Outside `act`, as every test that renders a probe (spike S3).
 */

import { afterEach, describe, expect, it } from 'vitest';

import mountSandbox from '../mount-sandbox.jsx';

const globals = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };

async function settle(): Promise<void> {
	for (let turn = 0; turn < 5; turn += 1) {
		await new Promise((resolve) => setTimeout(resolve, 0));
	}
}

afterEach(async () => {
	document.body.innerHTML = '';
	sessionStorage.clear();
	await settle();
});

describe.skip('mountSandbox', () => {
	it('renders the bench into its host', async () => {
		globals.IS_REACT_ACT_ENVIRONMENT = false;
		const host = document.createElement('div');
		document.body.append(host);
		mountSandbox(host, [
			{ level: 'l0-arithmetic', file: 'sum.scm', source: '(+ 1 2)' },
		]);
		await settle();
		const titles = Array.from(host.querySelectorAll('h2')).map(
			(h2) => h2.textContent,
		);
		expect(titles).toContain('program');
		expect(titles).toContain('slot-fill');
	});
});
