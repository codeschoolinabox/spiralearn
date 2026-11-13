/**
 * Examples for the fixture knobs: their order and kinds, their descriptions,
 * and the fallback to the initial value.
 */

import { describe, expect, it } from 'vitest';

import type Knob from '../../components/drawings/shell/types/knob.js';
import INITIAL_HARNESS from '../initial-harness.js';
import makeFixtureKnobs from '../make-fixture-knobs.js';

function byName(knobs: ReadonlyArray<Knob>, name: string): Knob {
	const knob = knobs.find((each) => each.name === name);
	if (knob === undefined) throw new Error(`no knob ${name}`);
	return knob;
}

describe.skip('makeFixtureKnobs', () => {
	it('gives a range, a toggle and a choice, in that order, at the held values', () => {
		const knobs = makeFixtureKnobs(INITIAL_HARNESS.knobs);
		expect(knobs.map((knob) => [knob.kind, knob.name, knob.value])).toEqual([
			['range', 'depth', 2],
			['toggle', 'hints', true],
			['choice', 'order', 'as written'],
		]);
		const depth = byName(knobs, 'depth');
		expect(
			depth.kind === 'range' && [depth.min, depth.max, depth.step],
		).toEqual([0, 5, 1]);
		const order = byName(knobs, 'order');
		expect(order.kind === 'choice' && order.options).toEqual([
			{ value: 'as written', label: 'as written' },
			{ value: 'by size', label: 'by size' },
		]);
	});

	it('describes each value', () => {
		const knobs = makeFixtureKnobs({
			depth: 1,
			hints: false,
			order: 'by size',
		});
		const depth = byName(knobs, 'depth');
		expect(
			depth.kind === 'range' && [depth.describe(1), depth.describe(4)],
		).toEqual(['1 level', '4 levels']);
		const hints = byName(knobs, 'hints');
		expect(
			hints.kind === 'toggle' && [
				hints.describe?.(true),
				hints.describe?.(false),
			],
		).toEqual(['hints shown', 'hints hidden']);
		const order = byName(knobs, 'order');
		expect(order.kind === 'choice' && order.describe?.('by size')).toBe(
			'ordered by size',
		);
	});

	it('takes the initial value where a held value is missing or does not fit', () => {
		const knobs = makeFixtureKnobs({ depth: 9, hints: 'yes', order: 'random' });
		expect(knobs.map((knob) => knob.value)).toEqual([2, true, 'as written']);
		expect(makeFixtureKnobs({}).map((knob) => knob.value)).toEqual([
			2,
			true,
			'as written',
		]);
		expect(makeFixtureKnobs({ depth: 2.5 })[0]?.value).toBe(2);
	});
});
