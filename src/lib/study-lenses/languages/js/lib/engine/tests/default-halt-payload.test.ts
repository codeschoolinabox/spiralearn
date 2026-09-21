/**
 * Direct pins on the engine's own stop-payload author — node project.
 * The three callers' suites (bootstrap.browser, fake-transport,
 * evaluate) exercise it end-to-end; these rows make the one
 * implementation self-verifying, so an edit to the file gets direct
 * feedback (human ruling 2026-09-16, taking an ar-4 suggestion from
 * the extraction increment 283812ce).
 */

import { describe, expect, it } from 'vitest';

import defaultHaltPayload from '../worker/default-halt-payload.js';

describe('defaultHaltPayload', () => {
	it('authors the natural-end payload with no phase key', () => {
		// eslint-disable-next-line unicorn/no-useless-undefined -- rawError is a required positional parameter, and undefined is exactly what the natural-end call sites pass
		const payload = defaultHaltPayload('natural-end', undefined);

		expect([payload, Object.keys(payload)]).toEqual([
			{ name: 'natural-end', message: '' },
			['name', 'message'],
		]);
	});

	it('coerces a non-Error throw through String', () => {
		const payload = defaultHaltPayload('throw', 'oops', 'evaluation');

		expect(payload).toEqual({
			name: 'Error',
			message: 'oops',
			phase: 'evaluation',
		});
	});

	it('draws name and message from a thrown Error and keeps the phase', () => {
		const payload = defaultHaltPayload(
			'throw',
			new TypeError('boom'),
			'creation',
		);

		expect(payload).toEqual({
			name: 'TypeError',
			message: 'boom',
			phase: 'creation',
		});
	});

	it('omits the phase key when no phase is given', () => {
		const payload = defaultHaltPayload('throw', new TypeError('boom'));

		expect([payload, Object.keys(payload)]).toEqual([
			{ name: 'TypeError', message: 'boom' },
			['name', 'message'],
		]);
	});
});
