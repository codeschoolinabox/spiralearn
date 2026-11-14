import { describe, expect, it } from 'vitest';

import type { LensConfig } from '../../../../../contracts/lenses/types.js';
import readSettings from '../read-settings.js';

const DEFAULTS = { skeleton: false, shape: 'elements' };

const read = (overrides: Record<string, unknown>) =>
	readSettings(overrides as Partial<LensConfig>);

describe.skip('readSettings', () => {
	describe('Zero — nothing given', () => {
		it('gives every default with no overrides', () => {
			expect(readSettings()).toEqual(DEFAULTS);
		});

		it('gives every default for an empty record', () => {
			expect(readSettings({})).toEqual(DEFAULTS);
		});
	});

	describe('One — each usable value is kept', () => {
		it('keeps shape only on', () => {
			expect(readSettings({ skeleton: true }).skeleton).toBe(true);
		});

		it('keeps shape only off', () => {
			expect(readSettings({ skeleton: false }).skeleton).toBe(false);
		});

		it.each(['cons', 'elements'])('keeps the shape %s', (shape) => {
			expect(readSettings({ shape }).shape).toBe(shape);
		});
	});

	describe('Many — both fields at once', () => {
		it('keeps both usable values together', () => {
			expect(readSettings({ skeleton: true, shape: 'cons' })).toEqual({
				skeleton: true,
				shape: 'cons',
			});
		});

		it('keeps one and defaults the other', () => {
			expect(read({ skeleton: 'yes', shape: 'cons' })).toEqual({
				skeleton: false,
				shape: 'cons',
			});
		});
	});

	describe('Boundary — an unusable value takes its default', () => {
		it.each(['true', 1, 0, null, [true], ['true']])(
			'%# skeleton %j → false',
			(skeleton) => {
				expect(read({ skeleton }).skeleton).toBe(false);
			},
		);

		it.each([
			'Cons',
			'cons ',
			' elements',
			'pairs',
			'',
			1,
			true,
			null,
			['cons'],
		])('%# shape %j → elements', (shape) => {
			expect(read({ shape }).shape).toBe('elements');
		});

		it('takes the default for a key present with undefined', () => {
			expect(read({ skeleton: undefined, shape: undefined })).toEqual(DEFAULTS);
		});

		it('takes the default for an inherited key', () => {
			const inherited = Object.create({
				skeleton: true,
				shape: 'cons',
			}) as Partial<LensConfig>;
			expect(readSettings(inherited)).toEqual(DEFAULTS);
		});
	});

	describe('Interface — the shape returned', () => {
		it('has exactly the two keys, other keys ignored', () => {
			expect(
				Object.keys(read({ shape: 'cons', fraction: 0.5 })).toSorted((a, b) =>
					a.localeCompare(b),
				),
			).toEqual(['shape', 'skeleton']);
		});

		it('is frozen', () => {
			expect(Object.isFrozen(readSettings({ skeleton: true }))).toBe(true);
		});

		it('is a new object each time', () => {
			const overrides = { skeleton: true, shape: 'cons' };
			expect(readSettings(overrides)).not.toBe(overrides);
			expect(readSettings()).not.toBe(readSettings());
		});

		it('leaves the overrides as they were, unfrozen', () => {
			const overrides = { skeleton: 'on', shape: 'cons' };
			readSettings(overrides);
			expect(overrides).toStrictEqual({ skeleton: 'on', shape: 'cons' });
			expect(Object.isFrozen(overrides)).toBe(false);
		});

		it('reading a result again gives an equal result', () => {
			const once = read({ skeleton: 3, shape: 'cons' });
			expect(readSettings(once)).toEqual(once);
		});
	});
});
