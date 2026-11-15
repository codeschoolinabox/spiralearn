import { describe, expect, it } from 'vitest';

import type Annotation from '../../types/annotation.js';
import channelOf from '../channel-of.js';

describe('channelOf', () => {
	describe('a blank', () => {
		it('a blank at a path → blank', () => {
			expect(
				channelOf({ as: 'blank', target: { kind: 'at', path: '$.0' } }),
			).toBe('blank');
		});
	});

	describe('a mark at a path', () => {
		it.each(['target', 'right', 'wrong', 'dim'] as const)(
			'%p at a path → mark',
			(mark) => {
				expect(
					channelOf({ as: mark, target: { kind: 'at', path: '$.0' } }),
				).toBe('mark');
			},
		);
	});

	describe('a mark before a position', () => {
		it.each(['target', 'right', 'wrong', 'dim'] as const)(
			'%p before a position → ghost',
			(mark) => {
				const annotation: Annotation = {
					as: mark,
					target: { kind: 'before', parent: '$.0', index: 1 },
				};
				expect(channelOf(annotation)).toBe('ghost');
			},
		);

		it('a ghost among the roots, before the first form → ghost', () => {
			expect(
				channelOf({
					as: 'wrong',
					target: { kind: 'before', parent: '$', index: 0 },
				}),
			).toBe('ghost');
		});
	});
});
