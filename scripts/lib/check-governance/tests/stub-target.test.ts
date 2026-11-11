import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkStubTargets from '../stub-target.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

const TWINS =
	'# Twins\n\n## The twin-doc value\n\nThe value is none, user or data, as asked at step two.\n';

const DEV_STUB =
	'# Dev\n\n## twin-doc\n\nMoved to [the twins](./.claude/skills/phase-0/twins.md#the-twin-doc-value).\n';

function f5Corpus() {
	return outline({
		'DEV.md': DEV_STUB,
		'.claude/skills/phase-0/twins.md': TWINS,
		'scripts/README.md':
			'# Scripts\n\nSee [DEV.md § twin-doc](../DEV.md#twin-doc) for the dial.\n',
	});
}

describe('checkStubTargets', () => {
	describe('zero', () => {
		it('no documents raise no finding', () => {
			expect(checkStubTargets([])).toEqual([]);
		});

		it('a link to a section that is no stub raises no finding', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nSee [§ B](#b) first.\n\n## B\n\nThe rule of B is stated here in full.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link to a whole document raises no finding', () => {
			expect(
				checkStubTargets(
					outline({ 'A.md': '# A\n\n[x](./B.md)\n', 'B.md': DEV_STUB }),
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a link landing on a stub is advisory at its line, its fix written from the linking document', () => {
			expect(checkStubTargets(f5Corpus())).toEqual([
				{
					path: 'scripts/README.md',
					line: 3,
					check: 'stub-target',
					severity: 'advisory',
					message: expect.stringContaining(
						'fix: link ../.claude/skills/phase-0/twins.md#the-twin-doc-value',
					),
				},
			]);
		});

		it('its message names the link as written and the stub', () => {
			expect(checkStubTargets(f5Corpus())[0].message).toContain(
				'[DEV.md § twin-doc](../DEV.md#twin-doc) lands on a forwarding stub (DEV.md § twin-doc)',
			);
		});

		it('a same-document link to a stub gets a bare-fragment fix', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nRead [g](#gone) first.\n\n## Gone\n\nMoved to [home](#home).\n\n## Home\n\nThe rule is stated here in full.\n',
					}),
				)[0].message,
			).toContain('fix: link #home');
		});

		it('a stub with an external link gives that target as written', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nRead [g](#gone) first.\n\n## Gone\n\nSee [the site](https://example.com/x).\n',
					}),
				)[0].message,
			).toContain('fix: link https://example.com/x');
		});
	});

	describe('many', () => {
		it('a chain of two stubs is followed to its end', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Old\n\n[x](#mid)\n\n## Mid\n\nNow in [y](#home).\n\n## Home\n\nThe real text lives here in full.\n',
						'B.md': '# B\n\nRead [o](./A.md#old) now.\n',
					}),
				),
			).toEqual([
				{
					path: 'A.md',
					line: 5,
					check: 'stub-target',
					severity: 'advisory',
					message: expect.stringContaining('fix: link #home'),
				},
				{
					path: 'B.md',
					line: 3,
					check: 'stub-target',
					severity: 'advisory',
					message: expect.stringContaining('fix: link ./A.md#home'),
				},
			]);
		});

		it('a cycle of two stubs ends, at its first revisit', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md': '# A\n\n## P\n\n[to q](#q)\n\n## Q\n\n[to p](#p)\n',
						'B.md': '# B\n\nRead [s](./A.md#p) now.\n',
					}),
				),
			).toContainEqual({
				path: 'B.md',
				line: 3,
				check: 'stub-target',
				severity: 'advisory',
				message: expect.stringContaining('fix: link ./A.md#q'),
			});
		});

		it('every link landing on a stub is reported, documents in the order given', () => {
			expect(
				checkStubTargets(
					outline({
						'Z.md': '# Z\n\nSee [d](./DEV.md#twin-doc) here.\n',
						'DEV.md': DEV_STUB,
						'.claude/skills/phase-0/twins.md': TWINS,
						'A.md': '# A\n\nSee [d](./DEV.md#twin-doc) there.\n',
					}),
				).map((finding) => finding.path),
			).toEqual(['Z.md', 'A.md']);
		});
	});

	describe('boundaries', () => {
		it('a link in a Contents section is skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Contents\n\n- [Gone](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link in a Table of contents section, in any case, is skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## TABLE OF CONTENTS\n\n- [Gone](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link in a section nested under a Contents section is skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Contents\n\n### Part one\n\n- [Gone](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link in a section only named like Contents is not skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Contents of the box\n\n- [Gone](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([5]);
		});

		it('a link in a section whose heading only ends in contents is not skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Box contents\n\n- [Gone](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([5]);
		});

		it('a link above a Contents section is not skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nRead [g](#gone) first.\n\n## Contents\n\n- One\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([3]);
		});

		it('a link below a Contents section is not skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Contents\n\n- One\n\n## Usage\n\nRead [g](#gone) first.\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([9]);
		});

		it('a link in the heading that ends a Contents section is not skipped', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\n## Contents\n\n- One\n\n## See [g](#gone)\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([7]);
		});

		it.each([['forward'], ['forwards'], ['Forwarded'], ['forwarding']])(
			'a link in a block that says %s is skipped',
			(word) => {
				expect(
					checkStubTargets(
						outline({
							'A.md': `# A\n\nThis ${word} to [g](#gone).\n\n## Gone\n\nMoved to [x](./B.md#b).\n`,
							'B.md': '# B\n\nThe text of B stands here in full.\n',
						}),
					),
				).toEqual([]);
			},
		);

		it('forward inside a longer word is no skip', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nA forwardslash [g](#gone).\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([3]);
		});

		it('forward directly after a non-ASCII letter is no skip', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nAn éforward [g](#gone).\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([3]);
		});
	});
	describe('reading the text', () => {
		it('a forward word inside a code span still marks the block as forwarding', () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nThe `forward` key: [g](#gone).\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				),
			).toEqual([]);
		});

		it("a link on a paragraph's second line is reported at that line", () => {
			expect(
				checkStubTargets(
					outline({
						'A.md':
							'# A\n\nRead this first\nand [g](#gone) now.\n\n## Gone\n\nMoved to [x](./B.md#b).\n',
						'B.md': '# B\n\nThe text of B stands here in full.\n',
					}),
				).map((finding) => finding.line),
			).toEqual([4]);
		});
	});
});
