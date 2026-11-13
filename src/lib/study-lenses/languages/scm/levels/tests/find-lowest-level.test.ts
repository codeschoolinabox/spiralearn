import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import findLowestLevel from '../find-lowest-level.js';
import LADDER from '../ladder.js';
import LEVEL_KEYS from '../level-keys.js';

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

// The corpus is read when the file loads and never named program by program,
// so a program added to or moved between its directories is checked with no
// edit here.
const CORPUS = new URL(
	'../../../../../../../spiralearn/scheming/',
	import.meta.url,
);
const DIRECTORIES = readdirSync(CORPUS, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name)
	.toSorted((left, right) => left.localeCompare(right));
const PROGRAMS = DIRECTORIES.flatMap((directory) =>
	readdirSync(new URL(`${directory}/`, CORPUS))
		.filter((file) => file.endsWith('.scm'))
		.toSorted((left, right) => left.localeCompare(right))
		.map((file) => [directory, file] as const),
);

// Every named row of the ladder, as a one-demand program: a primitive read
// bare, a keyword heading an empty form. Read from the ladder, so a row added
// there is checked here with no edit.
const NAMED_ROWS = Object.entries(LADDER).flatMap(([name, rung]) =>
	rung === undefined || name.includes(' ')
		? []
		: [[rung.kind === 'keyword' ? `(${name})` : name, rung.level] as const],
);

describe('findLowestLevel', () => {
	describe.skip('zero — no demands', () => {
		it.each([[''], ['42 "s" #t']])('%j → the lowest level of all', (source) => {
			expect(findLowestLevel(facts(source))).toBe('l0-arithmetic');
		});
	});

	describe.skip('one — a single demand', () => {
		it("'(set! x) → l2-data: quote alone, its datum unwalked", () => {
			expect(findLowestLevel(facts("'(set! x)"))).toBe('l2-data');
		});

		it('(+ 1 2) → l0-arithmetic', () => {
			expect(findLowestLevel(facts('(+ 1 2)'))).toBe('l0-arithmetic');
		});

		it('(define x 1) → l1-procedures', () => {
			expect(findLowestLevel(facts('(define x 1)'))).toBe('l1-procedures');
		});

		it('display → null', () => {
			expect(findLowestLevel(facts('display'))).toBeNull();
		});

		it('a symbol spelling an Object.prototype member → null', () => {
			expect(findLowestLevel(facts('(constructor 1)'))).toBeNull();
		});

		it.each(NAMED_ROWS)('%s → its ladder row’s level, %s', (source, level) => {
			expect(findLowestLevel(facts(source))).toBe(level);
		});
	});

	describe.skip('many — the highest-ranked admitting level wins', () => {
		it('(define x (car 1)) (set! x 2) → l3-state', () => {
			expect(findLowestLevel(facts('(define x (car 1)) (set! x 2)'))).toBe(
				'l3-state',
			);
		});

		it('a demand no level admits outranks every level → null', () => {
			expect(findLowestLevel(facts('(apply car 1) (display 1)'))).toBeNull();
		});

		it('(apply + 1) → l5-metacircular', () => {
			expect(findLowestLevel(facts('(apply + 1)'))).toBe('l5-metacircular');
		});
	});

	describe.skip('boundaries — structures count like names', () => {
		it('(delay 1) → l4-streams', () => {
			expect(findLowestLevel(facts('(delay 1)'))).toBe('l4-streams');
		});

		it('dotted-tail parameters → l2-data', () => {
			expect(findLowestLevel(facts('(define (f . xs) 1)'))).toBe('l2-data');
		});

		it('a body of several expressions → l3-state', () => {
			expect(findLowestLevel(facts('(lambda () 1 2)'))).toBe('l3-state');
		});
	});

	describe.skip('interfaces — the spans are not consulted', () => {
		it('the same answer with no spans', () => {
			expect(
				findLowestLevel({ datums: facts('(set! x 1)').datums, byPath: {} }),
			).toBe('l3-state');
		});
	});

	describe.skip('the corpus — each program is lowest at its own directory', () => {
		it('lists at least one program', () => {
			expect(PROGRAMS.length).toBeGreaterThan(0);
		});

		it('its directories are the level keys', () => {
			expect(DIRECTORIES).toStrictEqual([...LEVEL_KEYS]);
		});

		it.each(PROGRAMS)('%s/%s → its directory', (directory, file) => {
			expect(
				findLowestLevel(
					facts(readFileSync(new URL(`${directory}/${file}`, CORPUS), 'utf8')),
				),
			).toBe(directory);
		});
	});
});
