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

function commandsOfAnyText() {
	return fc.array(
		fc.record({
			path: fc.constantFrom('DEV.md', 'HUMANS.md', '.claude/README.md'),
			line: fc.nat({ max: 500 }),
			text: fc.string({ unit: 'binary', maxLength: 40 }),
		}),
		{ maxLength: 8 },
	);
}

describe('checkPublishedCommands — properties', () => {
	it('there is exactly one finding per command, at its line', () => {
		fc.assert(
			fc.property(commands(), (entries) => {
				expect(
					checkPublishedCommands(entries).map((found) => found.line),
				).toEqual(entries.map((entry) => entry.line));
			}),
		);
	});

	it('every finding is an advisory', () => {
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

	it('each finding’s message carries its command’s text as the listing gives it, unaltered', () => {
		fc.assert(
			fc.property(commandsOfAnyText(), (entries) => {
				expect(
					checkPublishedCommands(entries).map((found) => found.message),
				).toEqual(
					entries.map(
						(entry) =>
							`published command \`${entry.text}\` — listed, not run: run it by hand only if it is the evidence for a claim and read-only`,
					),
				);
			}),
		);
	});
});
