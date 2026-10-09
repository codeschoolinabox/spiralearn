import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkPublishedCommands from '../published-commands.mjs';

function commandsWithRuns() {
	return fc.array(
		fc.oneof(
			fc.record({
				line: fc.nat({ max: 500 }),
				exitCodes: fc.array(fc.oneof(fc.nat({ max: 255 }), fc.constant(null)), {
					minLength: 1,
					maxLength: 5,
				}),
				firstLines: fc.array(fc.string({ maxLength: 20 }), { maxLength: 5 }),
				refused: fc.constant(false),
			}),
			fc.record({
				line: fc.nat({ max: 500 }),
				exitCodes: fc.constant([] as (number | null)[]),
				firstLines: fc.constant([] as string[]),
				refused: fc.constant(true),
			}),
		),
		{ maxLength: 8 },
	);
}

function toCommand(entry: { line: number; refused: boolean }) {
	return {
		path: 'DEV.md',
		line: entry.line,
		text: 'git grep -c x',
		parsed: entry.refused
			? { notRun: 'refused' }
			: { stages: [['git', 'grep', '-c', 'x']] },
	};
}

function toRun(entry: {
	exitCodes: (number | null)[];
	firstLines: string[];
	refused: boolean;
}) {
	return entry.refused
		? null
		: {
				exitCodes: entry.exitCodes,
				lineCount: entry.firstLines.length,
				firstLines: entry.firstLines,
				truncated: false,
			};
}

describe('checkPublishedCommands — properties', () => {
	it.skip('with runs given, there is exactly one finding per command, at its line', () => {
		fc.assert(
			fc.property(commandsWithRuns(), (entries) => {
				expect(
					checkPublishedCommands(
						entries.map(toCommand),
						entries.map(toRun),
					).map((found) => found.line),
				).toEqual(entries.map((entry) => entry.line));
			}),
		);
	});

	it.skip('every finding is an advisory, whether the commands ran or not', () => {
		fc.assert(
			fc.property(commandsWithRuns(), fc.boolean(), (entries, ran) => {
				const runs = ran ? entries.map(toRun) : null;
				expect(
					checkPublishedCommands(entries.map(toCommand), runs).every(
						(found) => found.severity === 'advisory',
					),
				).toBe(true);
			}),
		);
	});
});
