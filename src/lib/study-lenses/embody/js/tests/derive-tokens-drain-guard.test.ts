import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// The Docusaurus/Babel loose-mode hazard class: iteration constructs over the
// tokenizer compile to forms that WRAP the iterator instead of draining it
// (spread becomes [].concat), so the stage reports ok for source that does not
// lex — and no test in this harness can see it, only the bundled site. This
// guard makes a future edit trip a gate instead of relying on the WHY comment
// alone (S1 A3 follow-on, human-approved 2026-09-09). The comment channel is
// stripped before matching — the WHY comment names the forbidden forms, so an
// unstripped absence check would falsify itself — and the first row is the
// positive control proving the stripping left the code behind. Known blind
// spot, deliberate: the stripper is a line scanner, not a parser — a '//'
// inside a string or template literal truncates that line, and /* */ blocks
// are not stripped at all (the driver file has neither today); an editor
// adding either to derive-tokens.ts extends this stripper first. The guard
// is file-scoped and fails safe: a future legitimate spread, Array.from, or
// for…of anywhere in the driver trips it too — deliberate friction, to be
// extended consciously, never loosened in passing.
describe('the tokenizer drain guard — the loose-mode compilation hazard', () => {
	it('the drain reads by plain getToken calls', () => {
		expect(commentFreeDriverSource()).toContain('.getToken()');
	});

	it('no spread ever touches the tokenizer', () => {
		expect(condensedDriverSource()).not.toContain('...');
	});

	it('Array.from never drains the reader', () => {
		expect(condensedDriverSource()).not.toContain('Array.from(');
	});

	it('no for…of ever drains the reader', () => {
		expect(
			/for\s*(?:await\s*)?\([^)]*\bof\b/.test(commentFreeDriverSource()),
		).toBe(false);
	});
});

function commentFreeDriverSource(): string {
	const raw = readFileSync(
		new URL('../derive-tokens.ts', import.meta.url),
		'utf8',
	);
	return raw
		.split('\n')
		.map((line) =>
			line.includes('//') ? line.slice(0, line.indexOf('//')) : line,
		)
		.join('\n');
}

// whitespace collapsed away, so a line break or space cannot smuggle a
// forbidden form past the containment rows
function condensedDriverSource(): string {
	return commentFreeDriverSource().replaceAll(/\s+/g, '');
}
