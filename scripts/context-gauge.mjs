#!/usr/bin/env node
/**
 * The context gauge's thin entry (scripts/DOCS.md § Context gauge): Read →
 * Measure → Render → Print. Every process and filesystem touch lives here; the
 * pure functions live in lib/context-gauge/. A UserPromptSubmit command hook
 * runs it with the payload on stdin. It fails open: every error is silence,
 * exit 0 — never 2, which would block the prompt.
 *
 * - **Read** — stdin, read whole and decoded as UTF-8, goes to `readPayload`;
 *   `null` is silence. The file at the path it gives is opened for reading
 *   without blocking — a named pipe with no writer is not waited on — and its
 *   size read from the open file; the last `GAUGE_SETTINGS.tailBytes` bytes are
 *   read, or the whole file when it is shorter — never more bytes than that,
 *   whatever the file is, and none from a file whose size reads as 0. The
 *   bytes are decoded as UTF-8 without failing on a malformed sequence, so a
 *   tail that starts inside a multi-byte character still decodes. The `Tail`
 *   is that text, with `fromStart` true exactly when the read starts at the
 *   file's first byte.
 * - **Measure** — `readContextSize(tail)`; `null` is silence.
 * - **Render** — `renderNotice(size, GAUGE_SETTINGS.bound)`; `null` is
 *   silence.
 * - **Print** — the notice and one `\n` on stdout, nothing on stderr, exit 0.
 * - **Silence** — nothing on stdout or stderr, exit 0, on every other path: a
 *   file that does not exist, is a directory or cannot be read, a path the
 *   filesystem rejects, a stdout write that fails (the reader gone — a failed
 *   write would otherwise exit 1), and any error the entry did not expect. It
 *   never exits 2.
 * - **Never** — it starts no child process, runs no git, makes no network
 *   call and writes no file.
 *
 * It runs on the hook's `node` — v20.11.0, measured on 2026-11-04 — so it uses
 * no API newer than Node 20.11.
 *
 * @remarks No property tests: I/O glue.
 * @remarks No Stryker: I/O glue.
 */

import { Buffer } from 'node:buffer';
import {
	closeSync,
	constants,
	fstatSync,
	openSync,
	readSync,
	writeSync,
} from 'node:fs';

import GAUGE_SETTINGS from './lib/context-gauge/gauge-settings.mjs';
import readContextSize from './lib/context-gauge/read-context-size.mjs';
import readPayload from './lib/context-gauge/read-payload.mjs';
import renderNotice from './lib/context-gauge/render-notice.mjs';

/** @typedef {import('./lib/context-gauge/types.mjs').Tail} Tail */

const STDOUT = 1;

await main();

/** Runs the four phases; every failure is silence, so it never rejects. */
async function main() {
	try {
		const transcriptPath = readPayload(await readStdin());
		if (transcriptPath === null) return;

		const tail = readTail(transcriptPath);
		if (tail === null) return;

		const contextSize = readContextSize(tail);
		if (contextSize === null) return;

		const notice = renderNotice(contextSize, GAUGE_SETTINGS.bound);
		if (notice === null) return;

		writeSync(STDOUT, `${notice}\n`);
	} catch {
		// Fails open: silence and exit 0 — an exit 2 would block the prompt.
	}
}

/** @returns {Promise<string>} Stdin, read whole and decoded as UTF-8. */
async function readStdin() {
	/** @type {Buffer[]} */
	const chunks = [];
	for await (const chunk of process.stdin) {
		chunks.push(Buffer.from(chunk));
	}
	return Buffer.concat(chunks).toString('utf8');
}

/**
 * The file's last `tailBytes` bytes, or all of it when shorter. The file is
 * opened without blocking and its size read from the open file, so a named
 * pipe with no writer is not waited on and never more than `tailBytes` is read.
 *
 * @param {string} filePath
 * @returns {Tail | null} `null` where the file's size reads as 0.
 */
function readTail(filePath) {
	const descriptor = openSync(
		filePath,
		constants.O_RDONLY | constants.O_NONBLOCK,
	);
	try {
		const { size } = fstatSync(descriptor);
		const length = Math.min(size, GAUGE_SETTINGS.tailBytes);
		if (length === 0) return null;

		const start = size - length;
		const bytes = Buffer.alloc(length);
		let filled = 0;
		while (filled < length) {
			const count = readSync(
				descriptor,
				bytes,
				filled,
				length - filled,
				start + filled,
			);
			if (count === 0) break;
			filled += count;
		}
		return {
			text: bytes.subarray(0, filled).toString('utf8'),
			fromStart: start === 0,
		};
	} finally {
		closeSync(descriptor);
	}
}
