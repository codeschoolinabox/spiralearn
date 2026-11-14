import { describe, expect, it } from 'vitest';

import type Annotation from '../../types/annotation.js';
import announce from '../announce.js';
import type Announcement from '../types/announcement.js';

const TARGET: Annotation = {
	as: 'target',
	target: { kind: 'at', path: '$.0.2' },
};
const GHOST: Annotation = {
	as: 'target',
	target: { kind: 'before', parent: '$.0', index: 1 },
};

function about(
	annotation: Annotation,
	reason: Extract<Announcement, { carries: 'annotation' }>['reason'],
): Announcement {
	return { carries: 'annotation', annotation, reason };
}

describe.skip('announce', () => {
	describe('zero', () => {
		it('no announcements, no message', () => {
			expect(announce([], 'tree', 'cons')).toBeNull();
		});
	});

	describe('one', () => {
		it("journey 4's sentence: a target that was a dot", () => {
			expect(announce([about(TARGET, 'dot')], 'boxes', 'cons')).toEqual({
				tone: 'neutral',
				message:
					'The target was a dot, which boxes, in the cons shape, has no cell for.',
				detail: null,
			});
		});
	});

	describe('many', () => {
		it('several announcements are counted in the message and listed in the detail, in order', () => {
			const blank: Annotation = {
				as: 'blank',
				target: { kind: 'at', path: '$.1' },
			};
			expect(
				announce(
					[about(TARGET, 'dot'), about(blank, 'channel-not-drawn')],
					'arcs',
					'elements',
				),
			).toEqual({
				tone: 'neutral',
				message: "2 things can't be shown in arcs, in the elements shape.",
				detail:
					"The target was a dot, which arcs, in the elements shape, has no cell for.\nThe blank can't be drawn: arcs, in the elements shape, draws no blanks.",
			});
		});

		it('two identical announcements are both listed', () => {
			const feedback = announce(
				[about(TARGET, 'dot'), about(TARGET, 'dot')],
				'tree',
				'cons',
			);
			expect(feedback?.detail?.split('\n')).toHaveLength(2);
		});
	});

	describe('boundary — every subject', () => {
		it.each([
			['blank', 'The blank'],
			['target', 'The target'],
			['right', 'The right answer'],
			['wrong', 'The wrong answer'],
			['dim', 'The dimmed part'],
		] as const)('an annotation as %s is "%s"', (as, subject) => {
			const annotation: Annotation = {
				as,
				target: { kind: 'at', path: '$.0' },
			};
			expect(
				announce([about(annotation, 'absent')], 'tree', 'elements')?.message,
			).toBe(
				`${subject} points at nothing in this program, so tree, in the elements shape, cannot show it.`,
			);
		});

		it('a selection', () => {
			expect(
				announce(
					[{ carries: 'selection', path: '$.0.2', reason: 'dot' }],
					'tree',
					'cons',
				)?.message,
			).toBe(
				'The selection was a dot, which tree, in the cons shape, has no cell for.',
			);
		});

		it('a focus', () => {
			expect(
				announce(
					[{ carries: 'focus', path: '$.9', reason: 'absent' }],
					'tree',
					'cons',
				)?.message,
			).toBe(
				'The focus points at nothing in this program, so tree, in the cons shape, cannot show it.',
			);
		});
	});

	describe('boundary — every reason', () => {
		it('unanchored', () => {
			expect(
				announce([about(TARGET, 'unanchored')], 'tree', 'elements')?.message,
			).toBe(
				'The target is in a tree nobody typed, so tree, in the elements shape, cannot place it.',
			);
		});

		it('unwritten, carried by an annotation', () => {
			expect(
				announce([about(TARGET, 'unwritten')], 'tree', 'cons')?.message,
			).toBe(
				'The target was a part nobody wrote, which tree, in the cons shape, has no cell for.',
			);
		});

		it('unwritten, carried by a click', () => {
			expect(
				announce(
					[{ carries: 'click', path: '$.0.1', reason: 'unwritten' }],
					'tree',
					'cons',
				)?.message,
			).toBe(
				'That click, in tree, in the cons shape, could not become a selection: it was on a part nobody wrote, which stands for the rest of a list.',
			);
		});

		it('unwritten, carried by a selection, takes the shared sentence', () => {
			expect(
				announce(
					[{ carries: 'selection', path: '$.0.1', reason: 'unwritten' }],
					'tree',
					'cons',
				)?.message,
			).toBe(
				'The selection was a part nobody wrote, which tree, in the cons shape, has no cell for.',
			);
		});

		it('a click with another reason takes the shared sentence', () => {
			expect(
				announce(
					[{ carries: 'click', path: '$.0.1', reason: 'absent' }],
					'tree',
					'cons',
				)?.message,
			).toBe(
				'That click points at nothing in this program, so tree, in the cons shape, cannot show it.',
			);
		});

		it('ghost-under-cons', () => {
			expect(
				announce([about(GHOST, 'ghost-under-cons')], 'tree', 'cons')?.message,
			).toBe(
				'The target marks a place between two parts, which tree, in the cons shape, has no place for.',
			);
		});

		it('channel-not-drawn names a ghost as a ghost', () => {
			expect(
				announce([about(GHOST, 'channel-not-drawn')], 'arcs', 'elements')
					?.message,
			).toBe(
				"The target can't be drawn: arcs, in the elements shape, draws no ghosts.",
			);
		});

		it('channel-not-drawn names a mark on a node as a mark', () => {
			expect(
				announce([about(TARGET, 'channel-not-drawn')], 'arcs', 'elements')
					?.message,
			).toBe(
				"The target can't be drawn: arcs, in the elements shape, draws no marks.",
			);
		});
	});

	describe('exception', () => {
		it('a label that looks like markup reaches the message as text', () => {
			expect(
				announce([about(TARGET, 'dot')], '<b>tree</b>', 'cons')?.message,
			).toBe(
				'The target was a dot, which <b>tree</b>, in the cons shape, has no cell for.',
			);
		});

		it('the result is frozen', () => {
			expect(
				Object.isFrozen(announce([about(TARGET, 'dot')], 'tree', 'cons')),
			).toBe(true);
		});
	});
});
