import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type PointingMove from '../types/pointing-move.js';
import type Pointing from '../types/pointing.js';
import updatePointing from '../update-pointing.js';

const paths = () =>
	fc.option(fc.constantFrom('$.0', '$.1', '$.0.0', '$.0.2', '$.0.2.1'), {
		nil: null,
	});

const moves = () =>
	fc.record({
		kind: fc.constantFrom('hover', 'select', 'focus'),
		path: paths(),
	}) as fc.Arbitrary<PointingMove>;

const pointings = () =>
	fc.record({ hovered: paths(), selected: paths(), focus: paths() });

const NOTHING: Pointing = { hovered: null, selected: null, focus: null };

describe.skip('updatePointing — properties', () => {
	it('after any moves from nothing, the selection equals the focus', () => {
		fc.assert(
			fc.property(fc.array(moves(), { maxLength: 12 }), (sequence) => {
				const end = sequence.reduce(updatePointing, NOTHING);
				expect(end.selected).toBe(end.focus);
			}),
		);
	});

	it('a select or a focus move always leaves the selection equal to the focus', () => {
		fc.assert(
			fc.property(
				pointings(),
				moves().filter((m) => m.kind !== 'hover'),
				(before, m) => {
					const after = updatePointing(before, m);
					expect(after.selected).toBe(after.focus);
				},
			),
		);
	});

	it('a hover changes the hover alone', () => {
		fc.assert(
			fc.property(pointings(), paths(), (before, path) => {
				expect(updatePointing(before, { kind: 'hover', path })).toEqual({
					...before,
					hovered: path,
				});
			}),
		);
	});

	it('a select or a focus move keeps the hover', () => {
		fc.assert(
			fc.property(
				pointings(),
				moves().filter((m) => m.kind !== 'hover'),
				(before, m) => {
					expect(updatePointing(before, m).hovered).toBe(before.hovered);
				},
			),
		);
	});

	it('the same click twice from a settled pointing comes back out', () => {
		fc.assert(
			fc.property(
				paths(),
				fc.constantFrom('$.0', '$.0.2', '$.1'),
				(hovered, path) => {
					const once = updatePointing(
						{ hovered, selected: null, focus: null },
						{ kind: 'select', path },
					);
					const twice = updatePointing(once, { kind: 'select', path });
					expect(twice).toEqual({ hovered, selected: null, focus: null });
				},
			),
		);
	});
});
