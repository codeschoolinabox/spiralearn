import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import renderNotice from '../render-notice.mjs';

const NOTICE =
	/^context gauge: this session's context size is (\S+) tokens, at or past the (\S+) bound — hand off at the next clean boundary \(\.claude\/skills\/handoff\/SKILL\.md § Handoff agency\)\.$/u;

const GROUPED = /^\d{1,3}(,\d{3})*$/u;

function atOrPast() {
	return fc
		.tuple(fc.maxSafeNat(), fc.maxSafeNat())
		.map(([a, b]) => (a >= b ? { size: a, bound: b } : { size: b, bound: a }));
}

describe.skip('renderNotice', () => {
	it('gives null exactly when the size is below the bound', () => {
		fc.assert(
			fc.property(fc.maxSafeNat(), fc.maxSafeNat(), (size, bound) => {
				expect(renderNotice(size, bound) === null).toBe(size < bound);
			}),
		);
	});

	it('at or past the bound, the line is the notice’s template', () => {
		fc.assert(
			fc.property(atOrPast(), ({ size, bound }) => {
				expect(renderNotice(size, bound)).toMatch(NOTICE);
			}),
		);
	});

	it('the size is written in groups of three digits', () => {
		fc.assert(
			fc.property(atOrPast(), ({ size, bound }) => {
				expect(NOTICE.exec(renderNotice(size, bound) ?? '')?.[1]).toMatch(
					GROUPED,
				);
			}),
		);
	});

	it('the size, its commas removed, gives back the size', () => {
		fc.assert(
			fc.property(atOrPast(), ({ size, bound }) => {
				expect(
					NOTICE.exec(renderNotice(size, bound) ?? '')?.[1]?.replaceAll(
						',',
						'',
					),
				).toBe(String(size));
			}),
		);
	});

	it('the bound is written in groups of three digits', () => {
		fc.assert(
			fc.property(atOrPast(), ({ size, bound }) => {
				expect(NOTICE.exec(renderNotice(size, bound) ?? '')?.[2]).toMatch(
					GROUPED,
				);
			}),
		);
	});

	it('the bound, its commas removed, gives back the bound', () => {
		fc.assert(
			fc.property(atOrPast(), ({ size, bound }) => {
				expect(
					NOTICE.exec(renderNotice(size, bound) ?? '')?.[2]?.replaceAll(
						',',
						'',
					),
				).toBe(String(bound));
			}),
		);
	});

	it('gives null when either argument is not a non-negative safe integer', () => {
		const notSafe = fc.oneof(
			fc.double().filter((value) => !Number.isSafeInteger(value) || value < 0),
			fc.integer({ max: -1 }),
			fc.constantFrom(2 ** 53, 2 ** 60, Number.MAX_VALUE),
		);
		fc.assert(
			fc.property(
				fc.oneof(
					fc.tuple(notSafe, fc.maxSafeNat()),
					fc.tuple(fc.maxSafeNat(), notSafe),
				),
				([size, bound]) => {
					expect(renderNotice(size, bound)).toBeNull();
				},
			),
		);
	});
});
