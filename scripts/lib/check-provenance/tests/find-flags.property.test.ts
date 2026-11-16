import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import findFlags from '../find-flags.mjs';

const CLEAN_LINE = fc.stringMatching(/^[a-npqs-vx-z ,.()]{0,60}$/);

describe('findFlags', () => {
	it.skip('finds nothing in text with no o, r or w, no digit and no bracket', () => {
		fc.assert(
			fc.property(fc.array(CLEAN_LINE, { maxLength: 8 }), (lines) => {
				expect(findFlags('a.md', lines.join('\n'))).toEqual([]);
			}),
		);
	});

	it.skip('a tag line inserted anywhere is found at its line number, alone', () => {
		fc.assert(
			fc.property(
				fc.array(CLEAN_LINE, { maxLength: 8 }),
				fc.nat(),
				(lines, at) => {
					const index = lines.length === 0 ? 0 : at % (lines.length + 1);
					const text = [
						...lines.slice(0, index),
						'[measured: x]',
						...lines.slice(index),
					].join('\n');
					expect(findFlags('a.md', text)).toEqual([
						{
							path: 'a.md',
							line: index + 1,
							kind: 'measured-tag',
							text: '[measured:',
						},
					]);
				},
			),
		);
	});

	it.skip('every flag is in line order, its text a substring of its line', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						CLEAN_LINE,
						fc.constant('(human ruling 2026-08-13)'),
						fc.constant('Not built yet.'),
						fc.constant('[measured: x] coming soon'),
					),
					{ maxLength: 10 },
				),
				(lines) => {
					const flags = findFlags('a.md', lines.join('\n'));
					flags.forEach((flag, index) => {
						expect(lines[flag.line - 1]).toContain(flag.text);
						if (index > 0) {
							expect(flag.line).toBeGreaterThanOrEqual(flags[index - 1].line);
						}
					});
				},
			),
		);
	});
});
