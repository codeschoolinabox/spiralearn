import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkPublishedCommands from '../published-commands.mjs';

function commands() {
	return fc.array(
		fc.record({
			path: fc.constantFrom('DEV.md', 'HUMANS.md', '.claude/README.md'),
			line: fc.nat({ max: 500 }),
			text: fc.string({ maxLength: 40 }),
		}),
		{ maxLength: 8 },
	);
}

describe('checkPublishedCommands — properties', () => {
	it.skip('there is exactly one finding per command, at its line', () => {
		fc.assert(
			fc.property(commands(), (entries) => {
				expect(
					checkPublishedCommands(entries).map((found) => found.line),
				).toEqual(entries.map((entry) => entry.line));
			}),
		);
	});

	it.skip('every finding is an advisory', () => {
		fc.assert(
			fc.property(commands(), (entries) => {
				expect(
					checkPublishedCommands(entries).every(
						(found) => found.severity === 'advisory',
					),
				).toBe(true);
			}),
		);
	});
});
