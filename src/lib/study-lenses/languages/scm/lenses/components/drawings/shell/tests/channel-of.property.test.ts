import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type Annotation from '../../types/annotation.js';
import channelOf from '../channel-of.js';

function marks(): fc.Arbitrary<'target' | 'right' | 'wrong' | 'dim'> {
	return fc.constantFrom('target', 'right', 'wrong', 'dim');
}

function paths(): fc.Arbitrary<string> {
	return fc.string({ unit: 'binary' });
}

describe('channelOf', () => {
	it('a blank is always on the blank channel, whatever its path', () => {
		fc.assert(
			fc.property(paths(), (path) => {
				expect(channelOf({ as: 'blank', target: { kind: 'at', path } })).toBe(
					'blank',
				);
			}),
		);
	});

	it('a mark at any path is on the mark channel', () => {
		fc.assert(
			fc.property(marks(), paths(), (as, path) => {
				expect(channelOf({ as, target: { kind: 'at', path } })).toBe('mark');
			}),
		);
	});

	it('a mark before any position is on the ghost channel', () => {
		fc.assert(
			fc.property(marks(), paths(), fc.integer(), (as, parent, index) => {
				const annotation: Annotation = {
					as,
					target: { kind: 'before', parent, index },
				};
				expect(channelOf(annotation)).toBe('ghost');
			}),
		);
	});
});
