import { describe, expect, it } from 'vitest';
import parseUnifiedDiff from '../parse-unified-diff.mjs';

describe('parseUnifiedDiff', () => {
	describe('zero', () => {
		it('an empty listing and an empty patch → no files', () => {
			expect(parseUnifiedDiff({ listing: '', patch: '' })).toEqual([]);
		});
	});

	describe('one', () => {
		it('an added file → its lines numbered from the +c header, its new mode kept', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1,2 @@',
						'+one',
						'+two',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'new.txt',
					status: 'added',
					newMode: '100644',
					newObject: '814f4a422927b82f5f8a43f8fab6d3839e3983f2',
					isBinary: false,
					addedLines: [
						{ line: 1, text: 'one' },
						{ line: 2, text: 'two' },
					],
				},
			]);
		});
	});

	describe('many', () => {
		it('a modified file’s hunks → added lines numbered from each +c, a ,0 adding none and an omitted count adding one', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 01f84f8898b03622081248c75d0e5d749371595b 313ee48b55cbaff35a475b2386be71ca8b3c378f M\0base.txt\0',
					patch: [
						'diff --git a/base.txt b/base.txt',
						'index 01f84f8898b03622081248c75d0e5d749371595b..313ee48b55cbaff35a475b2386be71ca8b3c378f 100644',
						'--- a/base.txt',
						'+++ b/base.txt',
						'@@ -2 +2 @@ l1',
						'-l2',
						'+L2',
						'@@ -5 +4,0 @@ l4',
						'-l5',
						'@@ -8,0 +8 @@ l8',
						'+x',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'base.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '313ee48b55cbaff35a475b2386be71ca8b3c378f',
					isBinary: false,
					addedLines: [
						{ line: 2, text: 'L2' },
						{ line: 8, text: 'x' },
					],
				},
			]);
		});

		it('two files → both, in listing order, a binary added one without lines', () => {
			expect(
				parseUnifiedDiff({
					listing: [
						':000000 100644 0000000000000000000000000000000000000000 78981922613b2afb6025042ff6bd878ac1994e85 A\0a.txt\0',
						':000000 100644 0000000000000000000000000000000000000000 718882ce3e4b770a94fed2050e5fb06aac7af37d A\0b.bin\0',
					].join(''),
					patch: [
						'diff --git a/a.txt b/a.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..78981922613b2afb6025042ff6bd878ac1994e85',
						'--- /dev/null',
						'+++ b/a.txt',
						'@@ -0,0 +1 @@',
						'+a',
						'diff --git a/b.bin b/b.bin',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..718882ce3e4b770a94fed2050e5fb06aac7af37d',
						'Binary files /dev/null and b/b.bin differ',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'a.txt',
					status: 'added',
					newMode: '100644',
					newObject: '78981922613b2afb6025042ff6bd878ac1994e85',
					isBinary: false,
					addedLines: [{ line: 1, text: 'a' }],
				},
				{
					path: 'b.bin',
					status: 'added',
					newMode: '100644',
					newObject: '718882ce3e4b770a94fed2050e5fb06aac7af37d',
					isBinary: true,
					addedLines: [],
				},
			]);
		});
	});

	describe('boundaries', () => {
		it('a deleted file → deleted, no new mode, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 000000 afacc5d03d23f3c10a38ceaaf5657689fa35172c 0000000000000000000000000000000000000000 D\0gone.txt\0',
					patch: [
						'diff --git a/gone.txt b/gone.txt',
						'deleted file mode 100644',
						'index afacc5d03d23f3c10a38ceaaf5657689fa35172c..0000000000000000000000000000000000000000',
						'--- a/gone.txt',
						'+++ /dev/null',
						'@@ -1,2 +0,0 @@',
						'-g1',
						'-g2',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'gone.txt',
					status: 'deleted',
					newMode: null,
					newObject: null,
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('a modified binary file → binary, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 20b5be91886d0b6f26dc98a225c0dac05fe2c86e 88f37001cec36655decf891d4244853aaa51a00a M\0bin.dat\0',
					patch: [
						'diff --git a/bin.dat b/bin.dat',
						'index 20b5be91886d0b6f26dc98a225c0dac05fe2c86e..88f37001cec36655decf891d4244853aaa51a00a 100644',
						'Binary files a/bin.dat and b/bin.dat differ',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'bin.dat',
					status: 'modified',
					newMode: '100644',
					newObject: '88f37001cec36655decf891d4244853aaa51a00a',
					isBinary: true,
					addedLines: [],
				},
			]);
		});

		it('a deleted binary file → deleted, binary, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 000000 718882ce3e4b770a94fed2050e5fb06aac7af37d 0000000000000000000000000000000000000000 D\0b.bin\0',
					patch: [
						'diff --git a/b.bin b/b.bin',
						'deleted file mode 100644',
						'index 718882ce3e4b770a94fed2050e5fb06aac7af37d..0000000000000000000000000000000000000000',
						'Binary files a/b.bin and /dev/null differ',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'b.bin',
					status: 'deleted',
					newMode: null,
					newObject: null,
					isBinary: true,
					addedLines: [],
				},
			]);
		});

		it('a mode-only change → modified, its new mode kept, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100755 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 M\0mode.sh\0',
					patch: [
						'diff --git a/mode.sh b/mode.sh',
						'old mode 100644',
						'new mode 100755',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'mode.sh',
					status: 'modified',
					newMode: '100755',
					newObject: 'fa11a6a9c54797a8f68963af8ffc4d92bbffc660',
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('a mode-only change to a binary file → not binary from the patch alone, which has no Binary files line', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100755 20b5be91886d0b6f26dc98a225c0dac05fe2c86e 20b5be91886d0b6f26dc98a225c0dac05fe2c86e M\0bin.dat\0',
					patch: [
						'diff --git a/bin.dat b/bin.dat',
						'old mode 100644',
						'new mode 100755',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'bin.dat',
					status: 'modified',
					newMode: '100755',
					newObject: '20b5be91886d0b6f26dc98a225c0dac05fe2c86e',
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('an empty new file → added, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 e69de29bb2d1d6434b8b29ae775ad8c2e48c5391 A\0empty.txt\0',
					patch: [
						'diff --git a/empty.txt b/empty.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..e69de29bb2d1d6434b8b29ae775ad8c2e48c5391',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'empty.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391',
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('a submodule → added, mode 160000, no lines, its Subproject commit line dropped', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 160000 0000000000000000000000000000000000000000 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa A\0sub\0',
					patch: [
						'diff --git a/sub b/sub',
						'new file mode 160000',
						'index 0000000000000000000000000000000000000000..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
						'--- /dev/null',
						'+++ b/sub',
						'@@ -0,0 +1 @@',
						'+Subproject commit aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'sub',
					status: 'added',
					newMode: '160000',
					newObject: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('an added symlink → mode 120000, its target its added line', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 120000 0000000000000000000000000000000000000000 fb9377d5e73acfa435b52045e918fea8988134f4 A\0link\0',
					patch: [
						'diff --git a/link b/link',
						'new file mode 120000',
						'index 0000000000000000000000000000000000000000..fb9377d5e73acfa435b52045e918fea8988134f4',
						'--- /dev/null',
						'+++ b/link',
						'@@ -0,0 +1 @@',
						'+../t.txt',
						'\\ No newline at end of file',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'link',
					status: 'added',
					newMode: '120000',
					newObject: 'fb9377d5e73acfa435b52045e918fea8988134f4',
					isBinary: false,
					addedLines: [{ line: 1, text: '../t.txt' }],
				},
			]);
		});

		it('a path with a space → read through the trailing tab git writes on +++', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 b4785957bc986dc39c629de9fac9df46972c00fc A\0sp ace.txt\0',
					patch: [
						'diff --git a/sp ace.txt b/sp ace.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..b4785957bc986dc39c629de9fac9df46972c00fc',
						'--- /dev/null',
						'+++ b/sp ace.txt\t',
						'@@ -0,0 +1 @@',
						'+s',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'sp ace.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'b4785957bc986dc39c629de9fac9df46972c00fc',
					isBinary: false,
					addedLines: [{ line: 1, text: 's' }],
				},
			]);
		});

		it('a modified path with a space → read through the trailing tabs on --- and +++', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0cfbf08886fca9a91cb753ec8734c84fcbe52c9f M\0s p.txt\0',
					patch: [
						'diff --git a/s p.txt b/s p.txt',
						'index d00491fd7e5bb6fa28c517a0bb32b8b506539d4d..0cfbf08886fca9a91cb753ec8734c84fcbe52c9f 100644',
						'--- a/s p.txt\t',
						'+++ b/s p.txt\t',
						'@@ -1 +1 @@',
						'-1',
						'+2',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 's p.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '0cfbf08886fca9a91cb753ec8734c84fcbe52c9f',
					isBinary: false,
					addedLines: [{ line: 1, text: '2' }],
				},
			]);
		});

		it('a C-quoted path holding a double quote → read back to the listing’s path', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 bca70f35318f31dd1d1d1d2d2e64c19b880899ff A\0q"y.txt\0',
					patch: [
						'diff --git "a/q\\"y.txt" "b/q\\"y.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..bca70f35318f31dd1d1d1d2d2e64c19b880899ff',
						'--- /dev/null',
						'+++ "b/q\\"y.txt"',
						'@@ -0,0 +1 @@',
						'+q',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'q"y.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'bca70f35318f31dd1d1d1d2d2e64c19b880899ff',
					isBinary: false,
					addedLines: [{ line: 1, text: 'q' }],
				},
			]);
		});

		it('a C-quoted path holding a space → read through the trailing tab after the closing quote', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 bca70f35318f31dd1d1d1d2d2e64c19b880899ff A\0a b"c.txt\0',
					patch: [
						'diff --git "a/a b\\"c.txt" "b/a b\\"c.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..bca70f35318f31dd1d1d1d2d2e64c19b880899ff',
						'--- /dev/null',
						'+++ "b/a b\\"c.txt"\t',
						'@@ -0,0 +1 @@',
						'+q',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'a b"c.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'bca70f35318f31dd1d1d1d2d2e64c19b880899ff',
					isBinary: false,
					addedLines: [{ line: 1, text: 'q' }],
				},
			]);
		});

		it('a C-quoted path with octal escapes → read back as UTF-8', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 d905d9da82c97264ab6f4920e20242e088850ce9 A\0é.txt\0',
					patch: [
						'diff --git "a/\\303\\251.txt" "b/\\303\\251.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..d905d9da82c97264ab6f4920e20242e088850ce9',
						'--- /dev/null',
						'+++ "b/\\303\\251.txt"',
						'@@ -0,0 +1 @@',
						'+e',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'é.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'd905d9da82c97264ab6f4920e20242e088850ce9',
					isBinary: false,
					addedLines: [{ line: 1, text: 'e' }],
				},
			]);
		});

		it('a C-quoted path with a tab escape → read back to the listing’s path', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d A\0t\tab.txt\0',
					patch: [
						'diff --git "a/t\\tab.txt" "b/t\\tab.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..d00491fd7e5bb6fa28c517a0bb32b8b506539d4d',
						'--- /dev/null',
						'+++ "b/t\\tab.txt"',
						'@@ -0,0 +1 @@',
						'+1',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 't\tab.txt',
					status: 'added',
					newMode: '100644',
					newObject: 'd00491fd7e5bb6fa28c517a0bb32b8b506539d4d',
					isBinary: false,
					addedLines: [{ line: 1, text: '1' }],
				},
			]);
		});

		it('added lines whose text opens ++ → still added, read by the hunk’s count', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 75ddf1861a9cccbcf6108230726df46b7744b708 A\0pp.txt\0',
					patch: [
						'diff --git a/pp.txt b/pp.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..75ddf1861a9cccbcf6108230726df46b7744b708',
						'--- /dev/null',
						'+++ b/pp.txt',
						'@@ -0,0 +1,2 @@',
						'+++ b/x',
						'++++ c',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'pp.txt',
					status: 'added',
					newMode: '100644',
					newObject: '75ddf1861a9cccbcf6108230726df46b7744b708',
					isBinary: false,
					addedLines: [
						{ line: 1, text: '++ b/x' },
						{ line: 2, text: '+++ c' },
					],
				},
			]);
		});

		it('a \\ No newline at end of file line after the last added line → skipped', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 0a207c060e61f3b88eaee0a8cd0696f46fb155eb A\0nonl.txt\0',
					patch: [
						'diff --git a/nonl.txt b/nonl.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..0a207c060e61f3b88eaee0a8cd0696f46fb155eb',
						'--- /dev/null',
						'+++ b/nonl.txt',
						'@@ -0,0 +1,2 @@',
						'+a',
						'+b',
						'\\ No newline at end of file',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'nonl.txt',
					status: 'added',
					newMode: '100644',
					newObject: '0a207c060e61f3b88eaee0a8cd0696f46fb155eb',
					isBinary: false,
					addedLines: [
						{ line: 1, text: 'a' },
						{ line: 2, text: 'b' },
					],
				},
			]);
		});

		it('a \\ No newline at end of file line between a hunk’s removed and added lines → skipped', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0eol.txt\0',
					patch: [
						'diff --git a/eol.txt b/eol.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/eol.txt',
						'+++ b/eol.txt',
						'@@ -1 +1 @@',
						'-old',
						'\\ No newline at end of file',
						'+new',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'eol.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '2222222222222222222222222222222222222222',
					isBinary: false,
					addedLines: [{ line: 1, text: 'new' }],
				},
			]);
		});

		it('a carriage return → kept in the line’s text', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 1111111111111111111111111111111111111111 A\0crlf.txt\0',
					patch: [
						'diff --git a/crlf.txt b/crlf.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..1111111111111111111111111111111111111111',
						'--- /dev/null',
						'+++ b/crlf.txt',
						'@@ -0,0 +1 @@',
						'+a\r',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'crlf.txt',
					status: 'added',
					newMode: '100644',
					newObject: '1111111111111111111111111111111111111111',
					isBinary: false,
					addedLines: [{ line: 1, text: 'a\r' }],
				},
			]);
		});

		it('a context line → counted toward both sides, advancing the line number', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0ctx.txt\0',
					patch: [
						'diff --git a/ctx.txt b/ctx.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/ctx.txt',
						'+++ b/ctx.txt',
						'@@ -4,2 +4,2 @@',
						' a',
						'-b',
						'+B',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'ctx.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '2222222222222222222222222222222222222222',
					isBinary: false,
					addedLines: [{ line: 5, text: 'B' }],
				},
			]);
		});

		it('a type change → one modified file from its two sections, the new kind’s mode and lines kept', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 120000 718f4d2ff533cf8ead8d3556cf43912bd245fbc4 1de565933b05f74c75ff9a6520af5f9f8a5a2f1d T\0tc.txt\0',
					patch: [
						'diff --git a/tc.txt b/tc.txt',
						'deleted file mode 100644',
						'index 718f4d2ff533cf8ead8d3556cf43912bd245fbc4..0000000000000000000000000000000000000000',
						'--- a/tc.txt',
						'+++ /dev/null',
						'@@ -1 +0,0 @@',
						'-t',
						'diff --git a/tc.txt b/tc.txt',
						'new file mode 120000',
						'index 0000000000000000000000000000000000000000..1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
						'--- /dev/null',
						'+++ b/tc.txt',
						'@@ -0,0 +1 @@',
						'+target',
						'\\ No newline at end of file',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'tc.txt',
					status: 'modified',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: false,
					addedLines: [{ line: 1, text: 'target' }],
				},
			]);
		});

		it('a binary file replaced by a symlink → binary, no lines from either section, the symlink’s target unread', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 120000 20b5be91886d0b6f26dc98a225c0dac05fe2c86e 1de565933b05f74c75ff9a6520af5f9f8a5a2f1d T\0bin.dat\0',
					patch: [
						'diff --git a/bin.dat b/bin.dat',
						'deleted file mode 100644',
						'index 20b5be91886d0b6f26dc98a225c0dac05fe2c86e..0000000000000000000000000000000000000000',
						'Binary files a/bin.dat and /dev/null differ',
						'diff --git a/bin.dat b/bin.dat',
						'new file mode 120000',
						'index 0000000000000000000000000000000000000000..1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
						'--- /dev/null',
						'+++ b/bin.dat',
						'@@ -0,0 +1 @@',
						'+target',
						'\\ No newline at end of file',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'bin.dat',
					status: 'modified',
					newMode: '120000',
					newObject: '1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
					isBinary: true,
					addedLines: [],
				},
			]);
		});

		it('a symlink replaced by a binary file → binary, no lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':120000 100644 85f0f00c1ee54f9b3619f9e745eaf64a0c95eed6 57264122d20e967776134521a77ce1c8936817f4 T\0ln\0',
					patch: [
						'diff --git a/ln b/ln',
						'deleted file mode 120000',
						'index 85f0f00c1ee54f9b3619f9e745eaf64a0c95eed6..0000000000000000000000000000000000000000',
						'--- a/ln',
						'+++ /dev/null',
						'@@ -1 +0,0 @@',
						'-t2',
						'\\ No newline at end of file',
						'diff --git a/ln b/ln',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..57264122d20e967776134521a77ce1c8936817f4',
						'Binary files /dev/null and b/ln differ',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'ln',
					status: 'modified',
					newMode: '100644',
					newObject: '57264122d20e967776134521a77ce1c8936817f4',
					isBinary: true,
					addedLines: [],
				},
			]);
		});

		it('an abbreviated index line that is a prefix of the record’s names → accepted', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000..814f4a4',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[{ line: 1, text: 'one' }]]);
		});

		it('working-tree records → a computed index name pairs, and a stat-only record with no section left is modified with no lines', () => {
			expect(
				parseUnifiedDiff({
					listing: [
						':100644 100644 78981922613b2afb6025042ff6bd878ac1994e85 0000000000000000000000000000000000000000 M\0a.txt\0',
						':100644 100644 61780798228d17af2d34fce4cfbdf35556832472 0000000000000000000000000000000000000000 M\0b.txt\0',
					].join(''),
					patch: [
						'diff --git a/a.txt b/a.txt',
						'index 7898192..58f424c 100644',
						'--- a/a.txt',
						'+++ b/a.txt',
						'@@ -1,0 +2 @@ a',
						'+z',
						'',
					].join('\n'),
				}),
			).toEqual([
				{
					path: 'a.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '0000000000000000000000000000000000000000',
					isBinary: false,
					addedLines: [{ line: 2, text: 'z' }],
				},
				{
					path: 'b.txt',
					status: 'modified',
					newMode: '100644',
					newObject: '0000000000000000000000000000000000000000',
					isBinary: false,
					addedLines: [],
				},
			]);
		});

		it('a stat-only record whose next section names another path → sectionless, and that section pairs with the next record', () => {
			expect(
				parseUnifiedDiff({
					listing: [
						':100644 100644 61780798228d17af2d34fce4cfbdf35556832472 0000000000000000000000000000000000000000 M\0b.txt\0',
						':000000 100644 0000000000000000000000000000000000000000 b4785957bc986dc39c629de9fac9df46972c00fc A\0c.txt\0',
					].join(''),
					patch: [
						'diff --git a/c.txt b/c.txt',
						'new file mode 100644',
						'index 0000000..b478595',
						'--- /dev/null',
						'+++ b/c.txt',
						'@@ -0,0 +1 @@',
						'+s',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[], [{ line: 1, text: 's' }]]);
		});

		it('a carriage return on a line that is not the patch’s last → kept in the line’s text', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 1111111111111111111111111111111111111111 A\0crlf.txt\0',
					patch: [
						'diff --git a/crlf.txt b/crlf.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..1111111111111111111111111111111111111111',
						'--- /dev/null',
						'+++ b/crlf.txt',
						'@@ -0,0 +1,2 @@',
						'+a\r',
						'+b',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([
				[
					{ line: 1, text: 'a\r' },
					{ line: 2, text: 'b' },
				],
			]);
		});

		it('a type change → only its second section’s added lines kept, whatever its first holds', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 120000 718f4d2ff533cf8ead8d3556cf43912bd245fbc4 1de565933b05f74c75ff9a6520af5f9f8a5a2f1d T\0tc.txt\0',
					patch: [
						'diff --git a/tc.txt b/tc.txt',
						'deleted file mode 100644',
						'index 718f4d2ff533cf8ead8d3556cf43912bd245fbc4..0000000000000000000000000000000000000000',
						'--- a/tc.txt',
						'+++ /dev/null',
						'@@ -1 +1 @@',
						'-t',
						'+u',
						'diff --git a/tc.txt b/tc.txt',
						'new file mode 120000',
						'index 0000000000000000000000000000000000000000..1de565933b05f74c75ff9a6520af5f9f8a5a2f1d',
						'--- /dev/null',
						'+++ b/tc.txt',
						'@@ -0,0 +1 @@',
						'+target',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[{ line: 1, text: 'target' }]]);
		});

		it('a hunk header with multi-digit starts and counts → its added line numbered from the new start through its context lines', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0long.txt\0',
					patch: [
						'diff --git a/long.txt b/long.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/long.txt',
						'+++ b/long.txt',
						'@@ -10,10 +10,10 @@',
						' c1',
						' c2',
						' c3',
						' c4',
						' c5',
						' c6',
						' c7',
						' c8',
						' c9',
						'-old',
						'+new',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[{ line: 19, text: 'new' }]]);
		});

		it('an index line naming an object on the side its record lacks → still pairs, only the record’s all-zeros side being skipped', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 1234567..814f4a4',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[{ line: 1, text: 'one' }]]);
		});

		it('a C-quoted path holding an unescaped character outside the basic plane → read back to the listing’s path', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d A\0t\t😀.txt\0',
					patch: [
						'diff --git "a/t\\t😀.txt" "b/t\\t😀.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..d00491fd7e5bb6fa28c517a0bb32b8b506539d4d',
						'--- /dev/null',
						'+++ "b/t\\t😀.txt"',
						'@@ -0,0 +1 @@',
						'+1',
						'',
					].join('\n'),
				}).map((file) => file.path),
			).toEqual(['t\t😀.txt']);
		});

		it('a diff --git line quoting only its new-side name → each name read back on its own', () => {
			expect(
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt "b/new.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}).map((file) => file.addedLines),
			).toEqual([[{ line: 1, text: 'one' }]]);
		});
	});

	describe('exceptions', () => {
		it('a diff --git path that disagrees with its listing record → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0other.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('the disagreement error names the record’s path', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0other.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}),
			).toThrow('other.txt');
		});

		it('a +++ path that disagrees while the diff --git line agrees → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/old.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a --- path that disagrees while the diff --git line agrees → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0cfbf08886fca9a91cb753ec8734c84fcbe52c9f M\0a.txt\0',
					patch: [
						'diff --git a/a.txt b/a.txt',
						'index d00491fd7e5bb6fa28c517a0bb32b8b506539d4d..0cfbf08886fca9a91cb753ec8734c84fcbe52c9f 100644',
						'--- a/other.txt',
						'+++ b/a.txt',
						'@@ -1 +1 @@',
						'-1',
						'+2',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a Binary files path that disagrees while the diff --git line agrees → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 20b5be91886d0b6f26dc98a225c0dac05fe2c86e 88f37001cec36655decf891d4244853aaa51a00a M\0bin.dat\0',
					patch: [
						'diff --git a/bin.dat b/bin.dat',
						'index 20b5be91886d0b6f26dc98a225c0dac05fe2c86e..88f37001cec36655decf891d4244853aaa51a00a 100644',
						'Binary files a/other.dat and b/bin.dat differ',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('an index line naming another object than the record’s → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..1111111111111111111111111111111111111111',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a patch with more sections than listing records → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 78981922613b2afb6025042ff6bd878ac1994e85 A\0a.txt\0',
					patch: [
						'diff --git a/a.txt b/a.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..78981922613b2afb6025042ff6bd878ac1994e85',
						'--- /dev/null',
						'+++ b/a.txt',
						'@@ -0,0 +1 @@',
						'+a',
						'diff --git a/b.bin b/b.bin',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..718882ce3e4b770a94fed2050e5fb06aac7af37d',
						'Binary files /dev/null and b/b.bin differ',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a listing record with no section → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing: [
						':000000 100644 0000000000000000000000000000000000000000 78981922613b2afb6025042ff6bd878ac1994e85 A\0a.txt\0',
						':000000 100644 0000000000000000000000000000000000000000 718882ce3e4b770a94fed2050e5fb06aac7af37d A\0b.bin\0',
					].join(''),
					patch: [
						'diff --git a/a.txt b/a.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..78981922613b2afb6025042ff6bd878ac1994e85',
						'--- /dev/null',
						'+++ b/a.txt',
						'@@ -0,0 +1 @@',
						'+a',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('text before the first section, with a real record → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'warning: something git printed',
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('an unmerged path → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 000000 ba2906d0666cf726c7eaadd2cd3db615dedfdf3a 0000000000000000000000000000000000000000 U\0a.txt\0',
					patch: '* Unmerged path a.txt\n',
				}),
			).toThrow();
		});

		it('a hunk that ends before its count → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1,3 @@',
						'+one',
						'+two',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a line beyond a hunk’s count → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'+two',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a line of another shape between a hunk’s counted lines → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1,2 @@',
						'+one',
						'?x',
						'+two',
						'',
					].join('\n'),
				}),
			).toThrow();
		});

		it('a C-quoted diff --git path that disagrees with its listing record → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 bca70f35318f31dd1d1d1d2d2e64c19b880899ff A\0q"y.txt\0',
					patch: [
						'diff --git "a/q\\"z.txt" "b/q\\"z.txt"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..bca70f35318f31dd1d1d1d2d2e64c19b880899ff',
						'--- /dev/null',
						'+++ "b/q\\"z.txt"',
						'@@ -0,0 +1 @@',
						'+q',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a section that ends after its --- line → throws naming the record’s path', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0cfbf08886fca9a91cb753ec8734c84fcbe52c9f M\0cut.txt\0',
					patch: [
						'diff --git a/cut.txt b/cut.txt',
						'index d00491fd7e5bb6fa28c517a0bb32b8b506539d4d..0cfbf08886fca9a91cb753ec8734c84fcbe52c9f 100644',
						'--- a/cut.txt',
						'',
					].join('\n'),
				}),
			).toThrow('cut.txt');
		});

		it('a line after a Binary files line → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 20b5be91886d0b6f26dc98a225c0dac05fe2c86e 88f37001cec36655decf891d4244853aaa51a00a M\0bin.dat\0',
					patch: [
						'diff --git a/bin.dat b/bin.dat',
						'index 20b5be91886d0b6f26dc98a225c0dac05fe2c86e..88f37001cec36655decf891d4244853aaa51a00a 100644',
						'Binary files a/bin.dat and b/bin.dat differ',
						'+x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('an added record whose changed side is not yet hashed, with no section → throws naming the record’s path', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 0000000000000000000000000000000000000000 A\0x.md\0',
					patch: '',
				}),
			).toThrow('x.md');
		});

		it('a section that does not pair → throws an Error', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0other.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'',
					].join('\n'),
				}),
			).toThrow(Error);
		});

		it('a mode-only section whose diff --git line names another new-side path → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100755 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 M\0mode.sh\0',
					patch: [
						'diff --git a/mode.sh b/other.sh',
						'old mode 100644',
						'new mode 100755',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a C-quoted name with a two-digit octal escape → throws naming the record’s path', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0x30\0',
					patch: [
						'diff --git "a/x\\30" "b/x\\30"',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'',
					].join('\n'),
				}),
			).toThrow('x30');
		});

		it('an index line naming another object than a record whose name opens and ends with zero → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 0111111111111111111111111111111111111110 0222222222222222222222222222222222222220 M\0z.txt\0',
					patch: [
						'diff --git a/z.txt b/z.txt',
						'index 0111111111111111111111111111111111111110..0333333333333333333333333333333333333330 100644',
						'--- a/z.txt',
						'+++ b/z.txt',
						'@@ -1 +1 @@',
						'-1',
						'+2',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a mode line with text before it → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100755 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 M\0mode.sh\0',
					patch: [
						'diff --git a/mode.sh b/mode.sh',
						'xold mode 100644',
						'new mode 100755',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a mode line with text after its mode → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100755 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 fa11a6a9c54797a8f68963af8ffc4d92bbffc660 M\0mode.sh\0',
					patch: [
						'diff --git a/mode.sh b/mode.sh',
						'old mode 100644x',
						'new mode 100755',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('an index line with text before it → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0cfbf08886fca9a91cb753ec8734c84fcbe52c9f M\0a.txt\0',
					patch: [
						'diff --git a/a.txt b/a.txt',
						'xindex d00491fd7e5bb6fa28c517a0bb32b8b506539d4d..0cfbf08886fca9a91cb753ec8734c84fcbe52c9f 100644',
						'--- a/a.txt',
						'+++ b/a.txt',
						'@@ -1 +1 @@',
						'-1',
						'+2',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('an index line with text after its mode → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 d00491fd7e5bb6fa28c517a0bb32b8b506539d4d 0cfbf08886fca9a91cb753ec8734c84fcbe52c9f M\0a.txt\0',
					patch: [
						'diff --git a/a.txt b/a.txt',
						'index d00491fd7e5bb6fa28c517a0bb32b8b506539d4d..0cfbf08886fca9a91cb753ec8734c84fcbe52c9f 100644x',
						'--- a/a.txt',
						'+++ b/a.txt',
						'@@ -1 +1 @@',
						'-1',
						'+2',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a line after a hunk’s counts that holds a hunk header past its first character → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':000000 100644 0000000000000000000000000000000000000000 814f4a422927b82f5f8a43f8fab6d3839e3983f2 A\0new.txt\0',
					patch: [
						'diff --git a/new.txt b/new.txt',
						'new file mode 100644',
						'index 0000000000000000000000000000000000000000..814f4a422927b82f5f8a43f8fab6d3839e3983f2',
						'--- /dev/null',
						'+++ b/new.txt',
						'@@ -0,0 +1 @@',
						'+one',
						'x@@ -0,0 +2 @@',
						'+two',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a line after a hunk’s counts that is no hunk header, followed by lines a hunk could hold → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1 +1 @@',
						'-a',
						'+b',
						'?x',
						'-c',
						'+d',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a hunk that ends before its removed count → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1,2 +1 @@',
						'-a',
						'+b',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('an added line beyond the new count while removed lines remain → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1 +1 @@',
						'+a',
						'+b',
						'-x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a removed line beyond the old count while added lines remain → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1 +1 @@',
						'-a',
						'-b',
						'+x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a context line once the old count is spent → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1 +1,2 @@',
						'-a',
						' c',
						'+x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a context line once the new count is spent → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1,2 +1 @@',
						'+a',
						' c',
						'-x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a line of another shape while both counts are open → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing:
						':100644 100644 1111111111111111111111111111111111111111 2222222222222222222222222222222222222222 M\0c.txt\0',
					patch: [
						'diff --git a/c.txt b/c.txt',
						'index 1111111111111111111111111111111111111111..2222222222222222222222222222222222222222 100644',
						'--- a/c.txt',
						'+++ b/c.txt',
						'@@ -1 +1 @@',
						'?x',
						'',
					].join('\n'),
				}),
			).toThrow('does not pair');
		});

		it('a malformed listing record → throws', () => {
			expect(() =>
				parseUnifiedDiff({
					listing: 'not a record\0new.txt\0',
					patch: '',
				}),
			).toThrow();
		});
	});
});
