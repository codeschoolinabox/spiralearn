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

throw new Error('context gauge: not implemented');
