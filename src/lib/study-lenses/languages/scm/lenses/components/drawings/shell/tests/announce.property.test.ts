import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type Shape from '../../../../../lib/shapes/types/shape.js';
import announce from '../announce.js';
import type Announcement from '../types/announcement.js';

function announcements(): fc.Arbitrary<Announcement[]> {
	const reason = fc.constantFrom(
		'absent' as const,
		'unanchored' as const,
		'dot' as const,
		'unwritten' as const,
	);
	return fc.array(
		fc.oneof(
			fc.record({
				carries: fc.constant('annotation' as const),
				annotation: fc.record({
					as: fc.constantFrom(
						'target' as const,
						'right' as const,
						'wrong' as const,
						'dim' as const,
					),
					target: fc.record({
						kind: fc.constant('at' as const),
						path: fc.constant('$.0'),
					}),
				}),
				reason: fc.oneof(
					reason,
					fc.constantFrom(
						'ghost-under-cons' as const,
						'channel-not-drawn' as const,
					),
				),
			}),
			fc.record({
				carries: fc.constantFrom(
					'selection' as const,
					'focus' as const,
					'click' as const,
				),
				path: fc.constant('$.0'),
				reason,
			}),
		),
		{ minLength: 1, maxLength: 6 },
	);
}

function labels(): fc.Arbitrary<string> {
	return fc.string({ minLength: 1, maxLength: 12 });
}

function shapes(): fc.Arbitrary<Shape> {
	return fc.constantFrom('elements' as const, 'cons' as const);
}

describe.skip('announce', () => {
	it('any announcement gives a message', () => {
		fc.assert(
			fc.property(announcements(), labels(), shapes(), (all, label, shape) => {
				expect(announce(all, label, shape)).not.toBeNull();
			}),
		);
	});

	it('the message names the drawing and the shape', () => {
		fc.assert(
			fc.property(announcements(), labels(), shapes(), (all, label, shape) => {
				expect(announce(all, label, shape)?.message).toContain(
					`${label}, in the ${shape} shape`,
				);
			}),
		);
	});

	it('one announcement has no detail', () => {
		fc.assert(
			fc.property(
				announcements().map((all) => all.slice(0, 1)),
				labels(),
				shapes(),
				(one, label, shape) => {
					expect(announce(one, label, shape)?.detail).toBeNull();
				},
			),
		);
	});

	it('several announcements are counted in the message', () => {
		fc.assert(
			fc.property(announcements(), labels(), shapes(), (all, label, shape) => {
				fc.pre(all.length > 1);
				expect(announce(all, label, shape)?.message).toBe(
					`${all.length} things can't be shown in ${label}, in the ${shape} shape.`,
				);
			}),
		);
	});

	it('several announcements give one detail line each', () => {
		fc.assert(
			fc.property(announcements(), labels(), shapes(), (all, label, shape) => {
				fc.pre(all.length > 1);
				expect(announce(all, label, shape)?.detail?.split('\n')).toHaveLength(
					all.length,
				);
			}),
		);
	});

	it('the tone is always neutral', () => {
		fc.assert(
			fc.property(announcements(), labels(), shapes(), (all, label, shape) => {
				expect(announce(all, label, shape)?.tone).toBe('neutral');
			}),
		);
	});
});
