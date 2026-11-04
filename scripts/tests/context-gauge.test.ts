import { spawn, spawnSync } from 'node:child_process';
import {
	closeSync,
	ftruncateSync,
	mkdirSync,
	mkdtempSync,
	openSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
	writeSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import GAUGE_SETTINGS from '../lib/context-gauge/gauge-settings.mjs';
import renderNotice from '../lib/context-gauge/render-notice.mjs';

const ENTRY = path.resolve(__dirname, '..', 'context-gauge.mjs');

// A spawned `node` per test, and files up to a few MiB written first.
const TIMEOUT = 30_000;

const { bound: BOUND, tailBytes: TAIL_BYTES } = GAUGE_SETTINGS;

const SILENCE = { status: 0, signal: null, stdout: '', stderr: '' };

const FILLER_LINE = JSON.stringify({ type: 'user', message: 'filler' });

const COMPACT_BOUNDARY = JSON.stringify({
	type: 'system',
	subtype: 'compact_boundary',
});

const SYNTHETIC = JSON.stringify({
	type: 'assistant',
	isApiErrorMessage: true,
	message: {
		model: '<synthetic>',
		usage: {
			input_tokens: 0,
			cache_read_input_tokens: 0,
			cache_creation_input_tokens: 0,
		},
	},
});

const folders: string[] = [];

afterEach(() => {
	folders
		.splice(0)
		.forEach((folder) => rmSync(folder, { recursive: true, force: true }));
});

function temporaryFolder(): string {
	const folder = mkdtempSync(path.join(tmpdir(), 'context-gauge-'));
	folders.push(folder);
	return folder;
}

/** A model reply in the main session whose context size is `size`. */
function qualifying(size: number): string {
	return JSON.stringify({
		type: 'assistant',
		isSidechain: false,
		message: {
			model: 'claude-opus-5-5',
			usage: {
				input_tokens: 2,
				cache_read_input_tokens: size - 3,
				cache_creation_input_tokens: 1,
			},
		},
	});
}

/** Lines joined as the harness writes them: one per line, each ended. */
function jsonl(lines: string[]): string {
	return lines.map((line) => `${line}\n`).join('');
}

/**
 * `head` followed by filler lines and a last line padded so the whole text is
 * exactly `totalBytes` bytes long.
 */
function padded(head: string, totalBytes: number): string {
	const room = totalBytes - Buffer.byteLength(head);
	const fillerBytes = Buffer.byteLength(`${FILLER_LINE}\n`);
	const lastLineOverhead = Buffer.byteLength(
		`${JSON.stringify({ type: 'user', message: '' })}\n`,
	);
	const fillerCount = Math.floor((room - lastLineOverhead) / fillerBytes);
	const padding = room - lastLineOverhead - fillerCount * fillerBytes;
	const last = JSON.stringify({ type: 'user', message: 'x'.repeat(padding) });
	const text = head + jsonl([...Array(fillerCount).fill(FILLER_LINE), last]);
	expect(Buffer.byteLength(text)).toBe(totalBytes);
	return text;
}

function writeTranscript(
	text: string | Buffer,
	folder = temporaryFolder(),
): string {
	const transcript = path.join(folder, 'session.jsonl');
	writeFileSync(transcript, text);
	return transcript;
}

/**
 * A sparse file of `totalBytes` whose only written bytes are `text`, at its
 * end: reading the whole of it would take minutes, its tail milliseconds.
 */
function writeSparseTranscript(text: string, totalBytes: number): string {
	const transcript = path.join(temporaryFolder(), 'session.jsonl');
	const descriptor = openSync(transcript, 'w');
	try {
		ftruncateSync(descriptor, totalBytes);
		writeSync(descriptor, text, totalBytes - Buffer.byteLength(text));
	} finally {
		closeSync(descriptor);
	}
	return transcript;
}

/** The node flag that turns the permission model on: v20 names it experimental. */
const PERMISSION_FLAG = process.allowedNodeEnvironmentFlags.has('--permission')
	? '--permission'
	: '--experimental-permission';

/** The payload as the VS Code extension sends it (measured, eight keys). */
function payload(transcriptPath: string, prompt = '<redacted>'): string {
	return JSON.stringify({
		session_id: 'a6f78d1f-3338-4e95-a5d5-454b7f5e63b8',
		transcript_path: transcriptPath,
		cwd: '/Users/master/Documents/0-teach-code',
		scratchpad_dir: '/private/tmp/claude-501/scratchpad',
		prompt_id: '358a30ce-abc8-4c66-89c2-2bf3fcc60c61',
		permission_mode: 'auto',
		hook_event_name: 'UserPromptSubmit',
		prompt,
	});
}

function runGauge(
	stdin: string,
	extraEnv: Record<string, string> = {},
	nodeFlags: string[] = [],
) {
	const result = spawnSync(process.execPath, [...nodeFlags, ENTRY], {
		input: stdin,
		encoding: 'utf8',
		env: { ...process.env, ...extraEnv },
		timeout: TIMEOUT / 3,
	});
	return {
		status: result.status,
		signal: result.signal,
		stdout: result.stdout,
		stderr: result.stderr,
	};
}

function noticeFor(size: number) {
	return {
		status: 0,
		signal: null,
		stdout: `${renderNotice(size, BOUND)}\n`,
		stderr: '',
	};
}

/** Commas every three digits, written here so no locale reaches it. */
function withCommas(count: number): string {
	const digits = String(count);
	const groups: string[] = [];
	for (let end = digits.length; end > 0; end -= 3) {
		groups.unshift(digits.slice(Math.max(0, end - 3), end));
	}
	return groups.join(',');
}

describe.skip('the context gauge entry, run as the hook runs it', () => {
	describe('zero', () => {
		it(
			'empty stdin → silence',
			() => {
				expect(runGauge('')).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'stdin that is not JSON → silence',
			() => {
				expect(runGauge('not json')).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a payload with no transcript_path → silence',
			() => {
				expect(runGauge('{}')).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a transcript that does not exist (a fresh session’s first prompt) → silence',
			() => {
				const missing = path.join(temporaryFolder(), 'missing.jsonl');
				expect(runGauge(payload(missing))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'an empty transcript → silence',
			() => {
				expect(runGauge(payload(writeTranscript('')))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a file whose size reads as 0 but never ends (/dev/zero) → silence, nothing read past the size',
			() => {
				expect(runGauge(payload('/dev/zero'))).toEqual(SILENCE);
			},
			TIMEOUT,
		);
	});

	describe('one', () => {
		it(
			'one reply a token below the bound → silence',
			() => {
				const transcript = writeTranscript(jsonl([qualifying(BOUND - 1)]));
				expect(runGauge(payload(transcript))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'one reply exactly at the bound → the notice and a newline',
			() => {
				const transcript = writeTranscript(jsonl([qualifying(BOUND)]));
				expect(runGauge(payload(transcript))).toEqual(noticeFor(BOUND));
			},
			TIMEOUT,
		);

		it(
			'one reply past the bound, in the VS Code payload’s shape → the notice',
			() => {
				const size = BOUND + 12_345;
				const transcript = writeTranscript(jsonl([qualifying(size)]));
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a transcript under a folder with non-ASCII characters → stdin decoded as UTF-8, the notice',
			() => {
				const size = BOUND + 2;
				const folder = path.join(temporaryFolder(), 'sessión-日本');
				mkdirSync(folder);
				const transcript = writeTranscript(jsonl([qualifying(size)]), folder);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a payload larger than a pipe’s buffer (a 1 MiB prompt) → read whole, the notice',
			() => {
				const size = BOUND + 1;
				const transcript = writeTranscript(jsonl([qualifying(size)]));
				const stdin = payload(transcript, 'p'.repeat(1024 * 1024));
				expect(runGauge(stdin)).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);
	});

	describe('many', () => {
		it(
			'a reply past the bound, then a <synthetic> line → the earlier reply decides, the notice',
			() => {
				const size = BOUND + 7;
				const transcript = writeTranscript(
					jsonl([qualifying(size), SYNTHETIC]),
				);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a reply past the bound, then a compact boundary → silence',
			() => {
				const transcript = writeTranscript(
					jsonl([qualifying(BOUND + 7), COMPACT_BOUNDARY]),
				);
				expect(runGauge(payload(transcript))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a compact boundary, then a reply past the bound → that reply’s notice',
			() => {
				const size = BOUND + 99;
				const transcript = writeTranscript(
					jsonl([qualifying(BOUND * 2), COMPACT_BOUNDARY, qualifying(size)]),
				);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a reply past the bound, then a later reply below it → the last decides, silence',
			() => {
				const transcript = writeTranscript(
					jsonl([qualifying(BOUND * 2), FILLER_LINE, qualifying(BOUND - 1)]),
				);
				expect(runGauge(payload(transcript))).toEqual(SILENCE);
			},
			TIMEOUT,
		);
	});

	describe('boundaries — the tail', () => {
		it(
			'a file of exactly tailBytes → the read starts the file, its first line is read',
			() => {
				const size = BOUND + 1;
				const text = padded(jsonl([qualifying(size)]), TAIL_BYTES);
				const transcript = writeTranscript(text);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a file one byte past tailBytes → the read starts one byte in, so its first reply is cut, silence',
			() => {
				const text = padded(jsonl([qualifying(BOUND + 1)]), TAIL_BYTES + 1);
				const transcript = writeTranscript(text);
				expect(runGauge(payload(transcript))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a whole reply starting at the tail’s first byte of a longer file → still dropped, silence',
			() => {
				const text = padded(
					`\n${jsonl([qualifying(BOUND + 1)])}`,
					TAIL_BYTES + 1,
				);
				const transcript = writeTranscript(text);
				expect(runGauge(payload(transcript))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a file past tailBytes whose last reply lies inside the tail → the notice',
			() => {
				const size = BOUND + 3;
				const text =
					padded('', TAIL_BYTES + 1024 * 1024) +
					jsonl([qualifying(size), FILLER_LINE]);
				const transcript = writeTranscript(text);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a sparse 256 GiB file whose last reply is at its end → only the tail is read, the notice',
			() => {
				const size = BOUND + 11;
				const transcript = writeSparseTranscript(
					`\n${jsonl([qualifying(size)])}`,
					256 * 1024 ** 3,
				);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);

		it(
			'a tail that starts inside a two-byte character → decodes, the notice',
			() => {
				const size = BOUND + 5;
				// "é" is two bytes; the tail starts at its second.
				const text = padded(`é\n${jsonl([qualifying(size)])}`, TAIL_BYTES + 1);
				const transcript = writeTranscript(text);
				expect(runGauge(payload(transcript))).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);
	});

	describe('exceptions — paths that cannot be read', () => {
		it(
			'a directory → silence',
			() => {
				const directory = path.join(temporaryFolder(), 'session.jsonl');
				mkdirSync(directory);
				expect(runGauge(payload(directory))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a named pipe with no writer → not waited on, silence',
			() => {
				const pipe = path.join(temporaryFolder(), 'session.jsonl');
				expect(spawnSync('mkfifo', [pipe]).status).toBe(0);
				expect(runGauge(payload(pipe))).toEqual(SILENCE);
			},
			TIMEOUT,
		);

		it(
			'a path holding a NUL byte, which the filesystem rejects → silence',
			() => {
				const transcript = writeTranscript(jsonl([qualifying(BOUND + 1)]));
				expect(runGauge(payload(`${transcript}\u0000`))).toEqual(SILENCE);
			},
			TIMEOUT,
		);
	});

	describe('interfaces — the process around it', () => {
		it(
			'under a German locale → the numbers keep their commas',
			() => {
				const size = BOUND + 1234;
				const transcript = writeTranscript(jsonl([qualifying(size)]));
				const german = { LC_ALL: 'de_DE.UTF-8', LANG: 'de_DE.UTF-8' };
				// The row means something only where the locale reaches node.
				const probe = spawnSync(
					process.execPath,
					['-e', 'process.stdout.write((500000).toLocaleString())'],
					{ encoding: 'utf8', env: { ...process.env, ...german } },
				);
				expect(probe.stdout).toBe('500.000');
				const expected = noticeFor(size);
				// Guards the expectation itself against a locale-formatted renderer.
				expect(expected.stdout).toContain(withCommas(size));
				expect(expected.stdout).toContain(withCommas(BOUND));
				expect(runGauge(payload(transcript), german)).toEqual(expected);
			},
			TIMEOUT,
		);

		it(
			'a reader gone before the notice is written → exit 0, nothing on stderr',
			async () => {
				const transcript = writeTranscript(jsonl([qualifying(BOUND + 1)]));
				const child = spawn(process.execPath, [ENTRY], {
					stdio: ['pipe', 'pipe', 'pipe'],
				});
				child.stdout.destroy();
				let stderr = '';
				child.stderr.setEncoding('utf8');
				child.stderr.on('data', (chunk: string) => {
					stderr += chunk;
				});
				const closed = new Promise<number | null>((resolve) => {
					child.on('close', (code) => resolve(code));
				});
				child.stdin.end(payload(transcript));
				expect({ status: await closed, stderr }).toEqual({
					status: 0,
					stderr: '',
				});
			},
			TIMEOUT,
		);

		it(
			'a run writes nothing: its folder, the transcript, an empty TMPDIR and HOME unchanged, the notice printed',
			() => {
				const size = BOUND + 1;
				const transcript = writeTranscript(jsonl([qualifying(size)]));
				const folder = path.dirname(transcript);
				const temporary = temporaryFolder();
				const home = temporaryFolder();
				const snapshot = () => ({
					listing: readdirSync(folder).sort(),
					bytes: readFileSync(transcript).toString('hex'),
					temporary: readdirSync(temporary),
					home: readdirSync(home),
				});
				const before = snapshot();
				const result = runGauge(payload(transcript), {
					TMPDIR: temporary,
					HOME: home,
				});
				expect({ result, ...snapshot() }).toEqual({
					result: noticeFor(size),
					...before,
				});
			},
			TIMEOUT,
		);

		it(
			'under node’s permission model, reads allowed and nothing else → no child process or write is tried, the notice',
			() => {
				const size = BOUND + 1;
				const transcript = writeTranscript(jsonl([qualifying(size)]));
				expect(
					runGauge(payload(transcript), {}, [
						'--no-warnings',
						PERMISSION_FLAG,
						'--allow-fs-read=*',
					]),
				).toEqual(noticeFor(size));
			},
			TIMEOUT,
		);
	});
});
