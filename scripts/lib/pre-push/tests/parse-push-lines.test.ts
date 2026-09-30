import { describe, expect, it } from 'vitest';
import parsePushLines from '../parse-push-lines.mjs';

describe('parsePushLines', () => {
	describe('zero', () => {
		it.skip('empty stdin is no push lines', () => {
			expect(parsePushLines('')).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('one line becomes its four fields', () => {
			expect(
				parsePushLines(`refs/heads/main ${LOCAL} refs/heads/main ${REMOTE}\n`),
			).toEqual([
				{
					localRef: 'refs/heads/main',
					localObject: LOCAL,
					remoteRef: 'refs/heads/main',
					remoteObject: REMOTE,
				},
			]);
		});
	});

	describe('many', () => {
		it.skip('several lines keep git’s order', () => {
			expect(
				parsePushLines(
					`refs/heads/main ${LOCAL} refs/heads/main ${REMOTE}\nrefs/tags/v1 ${REMOTE} refs/tags/v1 ${ZERO}\n`,
				),
			).toMatchObject([
				{ remoteRef: 'refs/heads/main' },
				{ remoteRef: 'refs/tags/v1' },
			]);
		});
	});

	describe('boundaries', () => {
		it.skip('a deletion keeps (delete) and the all-zero local object', () => {
			expect(
				parsePushLines(`(delete) ${ZERO} refs/heads/side ${REMOTE}\n`),
			).toEqual([
				{
					localRef: '(delete)',
					localObject: ZERO,
					remoteRef: 'refs/heads/side',
					remoteObject: REMOTE,
				},
			]);
		});

		it.skip('a local ref given as HEAD is kept as given', () => {
			expect(
				parsePushLines(`HEAD ${LOCAL} refs/heads/main ${REMOTE}\n`)[0],
			).toMatchObject({ localRef: 'HEAD' });
		});

		it.skip('a 64-digit object name is read', () => {
			expect(
				parsePushLines(
					`refs/heads/main ${'e'.repeat(64)} refs/heads/main ${'f'.repeat(64)}\n`,
				)[0],
			).toMatchObject({ localObject: 'e'.repeat(64) });
		});

		it.skip('a last line without its newline is still read', () => {
			expect(
				parsePushLines(`refs/heads/main ${LOCAL} refs/heads/main ${REMOTE}`),
			).toHaveLength(1);
		});
	});

	describe('exceptions', () => {
		it.skip('a line with three fields throws', () => {
			expect(() =>
				parsePushLines(`refs/heads/main ${LOCAL} refs/heads/main\n`),
			).toThrow();
		});

		it.skip('a line with five fields throws', () => {
			expect(() =>
				parsePushLines(
					`refs/heads/main ${LOCAL} refs/heads/main ${REMOTE} extra\n`,
				),
			).toThrow();
		});

		it.skip('an object that is not a full object name throws', () => {
			expect(() =>
				parsePushLines(`refs/heads/main abc123 refs/heads/main ${REMOTE}\n`),
			).toThrow();
		});

		it.skip('an uppercase object name throws', () => {
			expect(() =>
				parsePushLines(
					`refs/heads/main ${LOCAL.toUpperCase()} refs/heads/main ${REMOTE}\n`,
				),
			).toThrow();
		});

		it.skip('two spaces between fields throw', () => {
			expect(() =>
				parsePushLines(`refs/heads/main  ${LOCAL} refs/heads/main ${REMOTE}\n`),
			).toThrow();
		});

		it.skip('a blank line throws', () => {
			expect(() =>
				parsePushLines(
					`refs/heads/main ${LOCAL} refs/heads/main ${REMOTE}\n\n`,
				),
			).toThrow();
		});

		it.skip('the error names the malformed line', () => {
			expect(() => parsePushLines('refs/heads/main nonsense\n')).toThrow(
				'refs/heads/main nonsense',
			);
		});
	});
});

const LOCAL = 'a'.repeat(40);
const REMOTE = 'b'.repeat(40);
const ZERO = '0'.repeat(40);
