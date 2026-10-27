import { describe, expect, it } from 'vitest';

import type { Embodiment } from '../../../../../contracts/embodiments/types.js';
import skim from '../../../lib/skimming/skim.js';
import readSkim from '../read-skim.js';

const schemeEmbodiment = (source: string): Embodiment => ({
	barringEdge: null,
	facts: { module: 'scm', skim: skim(source) },
});

describe.skip('readSkim', () => {
	describe('One — a Scheme embodiment', () => {
		it('returns the facts’ skim itself, not a copy', () => {
			const embodiment = schemeEmbodiment('(define (square x) (* x x))');
			expect(readSkim(embodiment)).toBe(
				(embodiment.facts as { skim: unknown }).skim,
			);
		});

		it('returns the skim whatever the barring edge', () => {
			const embodiment = {
				...schemeEmbodiment('(a)'),
				barringEdge: {
					from: 'read',
					cause: {
						stage: 'read',
						framing: 'the reading stopped',
						message: 'x',
					},
				},
			};
			expect(readSkim(embodiment)).toBe(
				(embodiment.facts as { skim: unknown }).skim,
			);
		});

		it('returns the skim of a broken program too', () => {
			expect(readSkim(schemeEmbodiment('(a (b')).ok).toBe(false);
		});
	});

	describe('Exception — the gate did not hold', () => {
		it.each([['no embodiment', undefined]])(
			'throws a TypeError for %s',
			(_label, embodiment) => {
				expect(() => readSkim(embodiment)).toThrow(TypeError);
			},
		);

		it.each([['no embodiment', undefined]])(
			'names itself and the gate for %s',
			(_label, embodiment) => {
				expect(() => readSkim(embodiment)).toThrow(
					/^slot-fill readSkim:.*call behind applicability$/,
				);
			},
		);

		it.each([
			['another module’s facts', { module: 'js', skim: skim('(a)') }],
			['JavaScript-shaped facts', { source: { ok: true }, tokens: {} }],
			['the language as the mark', { language: 'scm', skim: skim('(a)') }],
			['no facts', undefined],
			[
				'an inherited mark',
				Object.create({ module: 'scm', skim: skim('(a)') }) as object,
			],
		])('throws a TypeError for %s', (_label, facts) => {
			expect(() => readSkim({ barringEdge: null, facts })).toThrow(TypeError);
		});

		it.each([
			['another module’s facts', { module: 'js', skim: skim('(a)') }],
			['JavaScript-shaped facts', { source: { ok: true }, tokens: {} }],
			['the language as the mark', { language: 'scm', skim: skim('(a)') }],
			['no facts', undefined],
			[
				'an inherited mark',
				Object.create({ module: 'scm', skim: skim('(a)') }) as object,
			],
		])('names itself and the gate for %s', (_label, facts) => {
			expect(() => readSkim({ barringEdge: null, facts })).toThrow(
				/^slot-fill readSkim:.*call behind applicability$/,
			);
		});
	});
});
