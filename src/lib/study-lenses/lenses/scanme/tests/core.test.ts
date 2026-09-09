// cspell:ignore scanme spellme IdentifierName Punctuator NumericLiteral
// cspell:ignore PrivateIdentifier DivPunctuator RightBracePunctuator
// cspell:ignore StringLiteral TemplateSubstitutionTail RegularExpressionLiteral
// cspell:ignore HashbangComment LineTerminator

import { describe, expect, it } from 'vitest';

import embody from '../../../embody/index.js';
import type { InputElementKind } from '../../../lib/scanning/types.js';
import scanmeCore from '../core.js';

function scanOf(source: string) {
	return scanmeCore.readScan(embody(source).facts);
}

function walkOf(source: string) {
	return scanOf(source).walk;
}

function fateOfFirst(source: string) {
	return walkOf(source)[0]?.fate;
}

function markOfFirst(source: string) {
	return walkOf(source)[0]?.marked;
}

describe('scanme core', () => {
	describe('the gate', () => {
		describe('serves a reading that carries the sequence', () => {
			it.skip('a program that lexes and parses → true', () => {
				expect(scanmeCore.applicability(embody('const x = 1').facts)).toBe(
					true,
				);
			});

			it.skip('a program that lexes but does not parse → true', () => {
				expect(scanmeCore.applicability(embody('const 1 = x').facts)).toBe(
					true,
				);
			});

			it.skip('a program that does not lex → true, because the account is published', () => {
				expect(scanmeCore.applicability(embody('const x = 1; "').facts)).toBe(
					true,
				);
			});

			it.skip('an empty program → true', () => {
				expect(scanmeCore.applicability(embody('').facts)).toBe(true);
			});
		});

		describe('declines a reading with no sequence, on either arm', () => {
			it.skip('a successful stage whose enrichment threw → false', () => {
				expect(
					scanmeCore.applicability({
						...embody('x').facts,
						tokens: { ok: true, value: { tokens: [], comments: [] } },
					}),
				).toBe(false);
			});

			it.skip('a failed stage whose account degraded → false', () => {
				expect(
					scanmeCore.applicability({
						...embody('x').facts,
						tokens: {
							ok: false,
							cause: { stage: 'tokens', message: 'unterminated' },
							value: { tokens: [], comments: [] },
						},
					}),
				).toBe(false);
			});

			it.skip('a failed stage carrying no account at all → false', () => {
				expect(
					scanmeCore.applicability({
						...embody('x').facts,
						tokens: {
							ok: false,
							cause: { stage: 'tokens', message: 'unterminated' },
						},
					}),
				).toBe(false);
			});
		});
	});

	describe('reading the scan', () => {
		describe('Zero', () => {
			it.skip('an empty program → an empty walk', () => {
				expect(walkOf('')).toEqual([]);
			});

			it.skip('an empty program → a whole reading', () => {
				expect(scanOf('').reading).toBe('whole');
			});
		});

		describe('One', () => {
			it.skip('a one-element program → one element', () => {
				expect(walkOf('x')).toHaveLength(1);
			});

			it.skip('a lone identifier → the token-tape fate', () => {
				expect(fateOfFirst('x')).toBe('token-tape');
			});

			it.skip('a lone identifier → unmarked', () => {
				expect(markOfFirst('x')).toBe(false);
			});
		});

		describe('Many', () => {
			it.skip('a short declaration → seven elements', () => {
				expect(walkOf('const x = 1')).toHaveLength(7);
			});

			it.skip('the walk is in source order', () => {
				expect(walkOf('const x = 1').map((step) => step.element.start)).toEqual(
					[0, 5, 6, 7, 8, 9, 10],
				);
			});

			it.skip('the walk tiles the source, so its texts rejoin it', () => {
				expect(
					walkOf('const x = 1; // hi')
						.map((step) => step.element.text)
						.join(''),
				).toBe('const x = 1; // hi');
			});

			it.skip('a whole reading carries the program text', () => {
				expect(scanOf('const x = 1').source).toBe('const x = 1');
			});
		});
	});

	describe('the fates', () => {
		it.skip.each<[InputElementKind, string]>([
			['IdentifierName', 'x'],
			['PrivateIdentifier', 'class A { #a }'],
			['Punctuator', 'a = b'],
			['DivPunctuator', 'a / b'],
			['RightBracePunctuator', 'x = { }'],
			['NumericLiteral', '1'],
			['StringLiteral', "'a'"],
			['Template', '`a`'],
			['TemplateSubstitutionTail', '`a${b}c`'],
			['RegularExpressionLiteral', 'a = /ab+c/gi'],
		])('%s lands on the token tape', (kind, source) => {
			const fates = walkOf(source)
				.filter((step) => step.element.kind === kind)
				.map((step) => step.fate);
			expect(
				fates.length > 0 && fates.every((fate) => fate === 'token-tape'),
			).toBe(true);
		});

		it.skip('a comment is set aside', () => {
			expect(fateOfFirst('// hi')).toBe('set-aside');
		});

		it.skip('a hashbang is set aside', () => {
			expect(fateOfFirst('#!/usr/bin/env node\n')).toBe('set-aside');
		});

		it.skip('whitespace is consumed', () => {
			expect(walkOf('a  b')[1]?.fate).toBe('consumed');
		});

		it.skip('a line terminator is consumed', () => {
			expect(walkOf('a\n\n\nb')[1]?.fate).toBe('consumed');
		});
	});

	describe('the mark', () => {
		it.skip('a line terminator is marked by its kind', () => {
			expect(walkOf('a\nb')[1]?.marked).toBe(true);
		});

		it.skip('a block comment carrying a line terminator is marked', () => {
			expect(markOfFirst('/* a\nb */')).toBe(true);
		});

		it.skip('a block comment with no line terminator is unmarked', () => {
			expect(markOfFirst('/* a */')).toBe(false);
		});

		it.skip('a line comment is unmarked', () => {
			expect(markOfFirst('// hi')).toBe(false);
		});

		it.skip('a hashbang is unmarked', () => {
			expect(markOfFirst('#!/usr/bin/env node\n')).toBe(false);
		});

		it.skip('a template whose own text carries a line break stays unmarked', () => {
			expect(markOfFirst('`a\nb`')).toBe(false);
		});
	});

	describe('the step', () => {
		describe('Boundaries', () => {
			it.skip('forward advances the position by one', () => {
				expect(
					scanmeCore.step(walkOf('const x = 1').length, 0, 'forward'),
				).toBe(1);
			});

			it.skip('backward retreats the position by one', () => {
				expect(
					scanmeCore.step(walkOf('const x = 1').length, 3, 'backward'),
				).toBe(2);
			});

			it.skip('backward at the first position moves nothing', () => {
				expect(
					scanmeCore.step(walkOf('const x = 1').length, 0, 'backward'),
				).toBe(0);
			});

			it.skip('forward at the last position moves nothing', () => {
				expect(
					scanmeCore.step(walkOf('const x = 1').length, 7, 'forward'),
				).toBe(7);
			});

			it.skip('an empty walk has one position and forward moves nothing', () => {
				expect(scanmeCore.step(walkOf('').length, 0, 'forward')).toBe(0);
			});

			it.skip('forward stops on a trivia element rather than past it', () => {
				expect(
					walkOf('a  b')[
						scanmeCore.step(walkOf('a  b').length, 1, 'forward') - 1
					]?.fate,
				).toBe('consumed');
			});
		});

		describe('run collapsing', () => {
			it.skip('one step crosses a whole run of line terminators', () => {
				expect(walkOf('a\n\n\nb')[1]?.element.text).toBe('\n\n\n');
			});

			it.skip('a whitespace run and a line-terminator run are separate steps', () => {
				expect(walkOf('a \n b')).toHaveLength(5);
			});
		});
	});

	describe('standing and the current element', () => {
		it.skip('before anything is read every element is unscanned', () => {
			expect(scanmeCore.standingAt(0, 0)).toBe('unscanned');
		});

		it.skip('an element the position has passed is scanned', () => {
			expect(scanmeCore.standingAt(3, 0)).toBe('scanned');
		});

		it.skip('the element the position rests just past is scanned', () => {
			expect(scanmeCore.standingAt(3, 2)).toBe('scanned');
		});

		it.skip('the element the position has not reached is unscanned', () => {
			expect(scanmeCore.standingAt(3, 3)).toBe('unscanned');
		});

		it.skip('there is no current element before anything is read', () => {
			expect(scanmeCore.currentIndex(0)).toBe(null);
		});

		it.skip('the current element is the one most recently read', () => {
			expect(scanmeCore.currentIndex(3)).toBe(2);
		});
	});

	describe('a partial reading', () => {
		it.skip('a program that does not lex → a partial reading', () => {
			expect(scanOf('const x = 1; "').reading).toBe('partial');
		});

		it.skip('the walk holds only the completed turns', () => {
			expect(
				walkOf('const x = 1; "')
					.map((step) => step.element.text)
					.join(''),
			).toBe('const x = 1;');
		});

		it.skip('the boundary is the end of the walk, not the machine’s offset', () => {
			expect(walkOf('const x = 1; "').at(-1)?.element.end).toBe(12);
		});

		it.skip('the machine’s offset sits after the boundary', () => {
			const scan = scanOf('const x = 1; "');
			expect(scan.reading === 'partial' && scan.offset).toBe(13);
		});

		it.skip('the source past the boundary is not covered by the walk', () => {
			const scan = scanOf('const x = 1; "');
			const boundary = scan.walk.at(-1)?.element.end ?? 0;
			expect(scan.source.slice(boundary)).toBe(' "');
		});

		it.skip('the walk’s last element is never trivia', () => {
			expect(walkOf('const x = \n   "').at(-1)?.fate).not.toBe('consumed');
		});

		it.skip('a partial reading carries the machine’s own words', () => {
			const scan = scanOf('const x = 1; "');
			expect(scan.reading === 'partial' && scan.message.length > 0).toBe(true);
		});

		it.skip('trailing trivia the scanner completed falls outside the boundary', () => {
			expect(walkOf('const x = \n   "')).toHaveLength(5);
		});

		it.skip('an empty walk is reachable behind leading trivia', () => {
			expect(walkOf('\n\n\n"')).toEqual([]);
		});

		it.skip('an empty walk still reports a partial reading', () => {
			expect(scanOf('\n\n\n"').reading).toBe('partial');
		});
	});

	describe('splitting the tail', () => {
		it.skip('a whole reading has no unaccounted region', () => {
			expect(scanmeCore.splitTail(scanOf('const x = 1')).unaccounted).toBe('');
		});

		it.skip('a whole reading has no remainder', () => {
			expect(scanmeCore.splitTail(scanOf('const x = 1')).remainder).toBe('');
		});

		it.skip('the unaccounted region is the trivia the boundary cut off', () => {
			expect(scanmeCore.splitTail(scanOf('const x = 1; "')).unaccounted).toBe(
				' ',
			);
		});

		it.skip('the remainder runs from the machine’s offset', () => {
			expect(scanmeCore.splitTail(scanOf('const x = 1; "')).remainder).toBe(
				'"',
			);
		});

		it.skip('the two regions rejoin the text the walk does not cover', () => {
			const regions = scanmeCore.splitTail(scanOf('const x = \n   "'));
			expect(regions.unaccounted + regions.remainder).toBe(' \n   "');
		});

		it.skip('a whole run of trivia lands in the unaccounted region', () => {
			expect(scanmeCore.splitTail(scanOf('const x = \n   "')).unaccounted).toBe(
				' \n   ',
			);
		});

		it.skip('an empty walk puts the leading trivia in the unaccounted region', () => {
			expect(scanmeCore.splitTail(scanOf('\n\n\n"')).unaccounted).toBe(
				'\n\n\n',
			);
		});

		it.skip('a boundary coinciding with the offset leaves no middle region', () => {
			expect(
				scanmeCore.splitTail(scanOf('const x = 1; `abc')).unaccounted,
			).toBe('');
		});

		it.skip('a coinciding boundary sends everything past it to the remainder', () => {
			expect(scanmeCore.splitTail(scanOf('const x = 1; `abc')).remainder).toBe(
				'abc',
			);
		});

		it.skip('the boundary coincides because a token completed at the failure', () => {
			expect(walkOf('const x = 1; `abc').at(-1)?.element.text).toBe('`');
		});
	});

	describe('Exceptions', () => {
		it.skip('reading a scan the gate would have declined throws', () => {
			expect(() =>
				scanmeCore.readScan({} as Parameters<typeof scanmeCore.readScan>[0]),
			).toThrow(TypeError);
		});

		it.skip('the throw names the module', () => {
			expect(() =>
				scanmeCore.readScan({} as Parameters<typeof scanmeCore.readScan>[0]),
			).toThrow('scanme');
		});
	});
});
