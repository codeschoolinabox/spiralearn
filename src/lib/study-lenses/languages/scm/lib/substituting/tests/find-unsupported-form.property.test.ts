import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { DatumSequence, ReadSuccess } from '../../reading/types.js';
import findUnsupportedForm from '../find-unsupported-form.js';

// WHY read the source: every generated source here is balanced and reads.
const datumsOf = (source: string): DatumSequence =>
	(read(source) as ReadSuccess).datums;

const KEYWORDS = [
	'let*',
	'letrec',
	'letrec*',
	'case',
	'do',
	'when',
	'unless',
	'quasiquote',
	'unquote',
	'define-syntax',
	'let-syntax',
	'delay-force',
	'parameterize',
	'guard',
	'case-lambda',
	'define-record-type',
	'unquote-splicing',
	'letrec-syntax',
	'let-values',
	'let*-values',
	'define-values',
	'cond-expand',
] as const;

describe.skip('findUnsupportedForm — properties', () => {
	it('a keyword heading a list at any depth is found', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...KEYWORDS),
				fc.nat({ max: 30 }),
				(keyword, depth) => {
					expect(
						findUnsupportedForm(
							datumsOf(
								`${'(f '.repeat(depth)}(${keyword} 1)${')'.repeat(depth)}`,
							),
						),
					).toBe(keyword);
				},
			),
		);
	});

	it('a keyword under a quote at any depth is never found', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...KEYWORDS),
				fc.nat({ max: 30 }),
				(keyword, depth) => {
					expect(
						findUnsupportedForm(
							datumsOf(
								`'${'(f '.repeat(depth)}(${keyword} 1)${')'.repeat(depth)}`,
							),
						),
					).toBeNull();
				},
			),
		);
	});

	it('a program of arithmetic combinations has none', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(fc.constantFrom('+', '-', '*', 'f'), fc.nat(), fc.nat()),
					{ maxLength: 10 },
				),
				(forms) => {
					expect(
						findUnsupportedForm(
							datumsOf(
								forms.map(([op, a, b]) => `(${op} ${a} ${b})`).join(' '),
							),
						),
					).toBeNull();
				},
			),
		);
	});
});
