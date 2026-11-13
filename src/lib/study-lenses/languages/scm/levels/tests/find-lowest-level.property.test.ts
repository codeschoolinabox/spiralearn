import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import findLowestLevel from '../find-lowest-level.js';
import LADDER from '../ladder.js';
import LEVEL_KEYS from '../level-keys.js';

type LevelKey = (typeof LEVEL_KEYS)[number];

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

// The expected answer for two programs read together, stated apart from the
// code under test: `null` absorbs, otherwise the higher rank wins.
function higher(
	left: LevelKey | null,
	right: LevelKey | null,
): LevelKey | null {
	if (left === null || right === null) {
		return null;
	}
	return LEVEL_KEYS.indexOf(left) >= LEVEL_KEYS.indexOf(right) ? left : right;
}

// Binders are left out: a program that defines or binds a name could change
// what the other program's use of that name demands.
const BINDERS = new Set(['define', 'lambda', 'let']);

function binderFreePrograms(): fc.Arbitrary<string> {
	const { program } = fc.letrec((tie) => ({
		program: fc
			.array(tie('datum'), { minLength: 1, maxLength: 3 })
			.map((datums) => datums.join(' ')),
		datum: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			tie('atom'),
			tie('list'),
		),
		atom: fc.constantFrom(
			...Object.keys(LADDER).filter(
				(name) => !name.includes(' ') && !BINDERS.has(name),
			),
			'x',
			'display',
			'42',
		),
		list: fc
			.array(tie('datum'), { minLength: 1, maxLength: 4 })
			.map((datums) => `(${datums.join(' ')})`),
	}));
	return program.map(String);
}

describe.skip('findLowestLevel — properties', () => {
	it('two binder-free programs read together → the higher of their lowest levels', () => {
		fc.assert(
			fc.property(binderFreePrograms(), binderFreePrograms(), (left, right) => {
				expect(findLowestLevel(facts(`${left} ${right}`))).toBe(
					higher(findLowestLevel(facts(left)), findLowestLevel(facts(right))),
				);
			}),
		);
	});
});
