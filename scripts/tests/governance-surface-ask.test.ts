import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Reads the live AGENTS files and .claude/settings.json: this is a consistency
// pin between two texts, with no unit to feed inline data to. A pass proves the
// texts agree, not that Claude Code enforces the rules — the live-fire does.
// The ask list holds only `Edit(/<path>)` rules: another rule there (a typed
// `Write(...)`, which Claude Code never consults for paths, or a future
// `Bash(...)` ask) fails the second test until this pin learns about it.
describe('the governance-surface ask rules', () => {
	it('are named by at least one AGENTS file', () => {
		expect(surfaceListsInAgentsFiles().length).toBeGreaterThan(0);
	});

	it('ask about exactly the paths every AGENTS file names', () => {
		const lists = surfaceListsInAgentsFiles();
		expect(lists).toEqual(lists.map(() => askedPaths()));
	});

	it('are readable from every AGENTS file that mentions them', () => {
		expect(agentsTexts().filter((text) => MENTION.test(text)).length).toBe(
			surfaceListsInAgentsFiles().length,
		);
	});
});

const ROOT = path.resolve(__dirname, '..', '..');
const MENTION = /governance surface/i;
const SENTENCE =
	/\*\*Governance surface \(invariant\):\*\*(.*?) are governance surface/;

function surfaceListsInAgentsFiles() {
	return agentsTexts()
		.map((text) => SENTENCE.exec(text)?.[1])
		.filter((sentence) => sentence !== undefined)
		.map((sentence) =>
			[...sentence.matchAll(/`([^`]+)`/g)].map((match) => match[1]).sort(),
		);
}

function agentsTexts() {
	return readdirSync(ROOT)
		.filter((name) => /^AGENTS.*\.md$/.test(name))
		.map((name) =>
			readFileSync(path.join(ROOT, name), 'utf8').replace(/\s+/g, ' '),
		);
}

function askedPaths() {
	const settings = JSON.parse(
		readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8'),
	);
	const asks = settings.permissions?.ask ?? [];
	return asks
		.map((rule: string) => /^Edit\(\/(.+)\)$/.exec(rule)?.[1] ?? rule)
		.sort();
}
