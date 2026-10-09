import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseUnifiedDiff from '../parse-unified-diff.mjs';

describe('parseUnifiedDiff — properties', () => {
	it.skip('every listed path comes back once, in listing order', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(
					fc.stringMatching(/^[a-z]{1,8}(\/[a-z]{1,8}){0,2}\.txt$/),
					{ minLength: 1, maxLength: 6 },
				),
				fc.array(fc.string(), { minLength: 1, maxLength: 4 }),
				(paths, texts) => {
					expect(
						parseUnifiedDiff(
							addedFiles(paths.map((path) => ({ path, texts }))),
						).map((file) => file.path),
					).toEqual(paths);
				},
			),
		);
	});

	it.skip('an added line’s text comes back whole, whatever it opens with', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc
							.string({ unit: 'grapheme' })
							.filter((text) => !text.includes('\n')),
						fc.constantFrom(
							'++ b/x',
							'--- a/x',
							'\\ No newline at end of file',
							'diff --git a/x b/x',
							'@@ -1 +1 @@',
							'',
						),
					),
					{ minLength: 1, maxLength: 8 },
				),
				(texts) => {
					expect(
						parseUnifiedDiff(addedFiles([{ path: 'a.txt', texts }])).map(
							(file) => file.addedLines.map((added) => added.text),
						),
					).toEqual([texts]);
				},
			),
		);
	});

	it.skip('a hunk at +c,d numbers its added lines c through c+d-1', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 100000 }),
				fc.array(fc.string(), { minLength: 1, maxLength: 6 }),
				(start, texts) => {
					expect(
						parseUnifiedDiff(modifiedFile('m.txt', start, texts)).map(
							(file) => file.addedLines,
						),
					).toEqual([texts.map((text, i) => ({ line: start + i, text }))]);
				},
			),
		);
	});

	it.skip('a path git C-quotes in the headers comes back as the listing’s path', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc
							.array(
								fc.constantFrom(
									'a',
									'Z',
									'0',
									'-',
									'.',
									'_',
									' ',
									'"',
									'\\',
									'\t',
									'\n',
									'\r',
									'\x07',
									'\b',
									'\v',
									'\f',
									'é',
									'日',
									'😀',
								),
								{ minLength: 1, maxLength: 8 },
							)
							.map((characters) => characters.join('')),
						{ minLength: 1, maxLength: 3 },
					)
					.map((segments) => segments.join('/')),
				(path) => {
					expect(
						parseUnifiedDiff(quotedFile(path)).map((file) => file.path),
					).toEqual([path]);
				},
			),
		);
	});
});

function addedFiles(files: { path: string; texts: string[] }[]): {
	listing: string;
	patch: string;
} {
	return {
		listing: files
			.map(({ path }) => `:000000 100644 ${ZERO} ${BASE_OBJECT} A\0${path}\0`)
			.join(''),
		patch: files
			.map(({ path, texts }) =>
				[
					`diff --git a/${path} b/${path}`,
					'new file mode 100644',
					`index ${ZERO}..${BASE_OBJECT}`,
					'--- /dev/null',
					`+++ b/${path}`,
					`@@ -0,0 +1,${texts.length} @@`,
					...texts.map((text) => `+${text}`),
					'',
				].join('\n'),
			)
			.join(''),
	};
}

function modifiedFile(
	path: string,
	start: number,
	texts: string[],
): { listing: string; patch: string } {
	return {
		listing: `:100644 100644 ${BASE_OBJECT} ${CHANGED_OBJECT} M\0${path}\0`,
		patch: [
			`diff --git a/${path} b/${path}`,
			`index ${BASE_OBJECT}..${CHANGED_OBJECT} 100644`,
			`--- a/${path}`,
			`+++ b/${path}`,
			`@@ -${start - 1},0 +${start},${texts.length} @@`,
			...texts.map((text) => `+${text}`),
			'',
		].join('\n'),
	};
}

function quotedFile(path: string): { listing: string; patch: string } {
	const tab = path.includes(' ') ? '\t' : '';
	return {
		listing: `:000000 100644 ${ZERO} ${BASE_OBJECT} A\0${path}\0`,
		patch: [
			`diff --git ${quoteName(`a/${path}`)} ${quoteName(`b/${path}`)}`,
			'new file mode 100644',
			`index ${ZERO}..${BASE_OBJECT}`,
			'--- /dev/null',
			`+++ ${quoteName(`b/${path}`)}${tab}`,
			'@@ -0,0 +1 @@',
			'+x',
			'',
		].join('\n'),
	};
}

function quoteName(name: string): string {
	const bytes = [...new TextEncoder().encode(name)];
	return bytes.some(needsQuoting)
		? `"${bytes.map(escapeByte).join('')}"`
		: name;
}

function needsQuoting(byte: number): boolean {
	return byte < 0x20 || byte === 0x22 || byte === 0x5c || byte >= 0x7f;
}

function escapeByte(byte: number): string {
	return (
		NAMED_ESCAPES[byte] ??
		(needsQuoting(byte)
			? `\\${byte.toString(8).padStart(3, '0')}`
			: String.fromCharCode(byte))
	);
}

const ZERO = '0'.repeat(40);
const BASE_OBJECT = '1'.repeat(40);
const CHANGED_OBJECT = '2'.repeat(40);
const NAMED_ESCAPES: Record<number, string> = {
	7: '\\a',
	8: '\\b',
	9: '\\t',
	10: '\\n',
	11: '\\v',
	12: '\\f',
	13: '\\r',
	34: '\\"',
	92: '\\\\',
};
