/**
 * The unified-diff reading (scripts/DOCS.md § Shared leaves) — the security
 * trigger's Parse phase, and the governance checker's changed lines: one git
 * diff, run once for its NUL-delimited raw listing and once for its patch,
 * becomes the changed files, in listing order, each with its added lines. Pure.
 * The listing is `parseChangedPaths`' input (`--raw -z --no-renames`); the
 * patch is the same diff's `-p -U0 --no-color --no-ext-diff --no-textconv
 * --no-renames --full-index --src-prefix=a/ --dst-prefix=b/ --submodule=short`
 * output:
 *
 * - The listing is read by `parseChangedPaths`; each record's path is the
 *   changed file's path, verbatim. Its status comes from the record's sides:
 *   no base side → `added`, no changed side → `deleted`, both → `modified` (a
 *   mode or type change included). Its `newMode` and `newObject` are the
 *   changed side's mode and object name, each `null` for a deleted file.
 * - The patch is a run of sections, each opening with a `diff --git` line;
 *   any text before the first section, or a line no section can hold (git's
 *   `* Unmerged path` included), throws. Sections pair with the records in
 *   order, one each — except a type change, whose sides' modes differ in kind
 *   (regular file `100644`/`100755`, symlink `120000`, submodule `160000`):
 *   git writes it as two sections of its path, the old kind's deletion then
 *   the new kind's addition, and both pair with its one record, the added
 *   lines taken from the second (none when the pair is binary, below). A
 *   record whose changed side is the working
 *   tree's, not yet hashed — its object name all zeros under a mode, as a
 *   diff of the working tree writes it for a file whose stat changed (only
 *   the governance checker's reading, which is not `--cached`, produces one)
 *   — may have no section: git found its content unchanged. It has none when
 *   the next section's `diff --git` line names another path, or no section
 *   is left; it is then a `modified` file with no lines, and that next
 *   section pairs with the next record. A section left over, or any other
 *   record left with no section, throws.
 * - Each path a section's header names must be its record's path, or throws
 *   naming the record's path: the `diff --git` line is compared whole with
 *   `diff --git a/<path> b/<path>` (it cannot be split where a path holds a
 *   space); the `---`, `+++` and `Binary files … and … differ` lines name
 *   `a/<path>`, `b/<path>`, or `/dev/null` on the side the record lacks. Each
 *   name is read back from git's C-quoting first — a name in double quotes,
 *   with `\"`, `\\`, `\a`, `\b`, `\t`, `\n`, `\v`, `\f`, `\r` and three-digit
 *   octal escapes of UTF-8 bytes — and a `---`/`+++` name loses the trailing
 *   tab git adds after a name holding a space, quoted or not.
 * - A section's `index <a>..<b>[ <mode>]` line, where it has one, must name
 *   its record's object names, or throws naming the record's path: on each
 *   side where neither the record's object name nor the line's is all zeros
 *   (a type change's sections write zeros for the kind they lack; a working
 *   tree side's record writes zeros while its line names the hash git
 *   computed), the line's name must equal the record's — whole under
 *   `--full-index`, as the trigger asks; an abbreviated name, from a patch
 *   asked without it, must be a prefix of the record's. Without this a
 *   peer re-staging a file between the two git calls would pair one content's
 *   lines with another's listing record. The other header lines (`new file
 *   mode`, `deleted file mode`, `old mode`, `new mode`) are read past.
 * - A `Binary files … differ` line makes the file `isBinary`; a binary file
 *   carries no lines. For a type change, a `Binary files` line in either of
 *   its two sections makes the pair binary, and neither section's lines are
 *   kept — git's numstat counts such a pair binary whole, and a symlink's
 *   target beside a binary side is not read. (A mode-only change to a binary
 *   file has no such line; the trigger's reading marks it binary from its
 *   numstat.)
 * - Hunks are read by their header's counts, never by a line's look: after a
 *   header line `@@ -<a>[,<b>] +<c>[,<d>]` and its closing at-signs, an
 *   omitted count meaning 1 and any text after the closing at-signs ignored,
 *   exactly `b` removed-or-context lines and `d` added-or-context lines
 *   follow. A `+` line is added (one whose text opens `++ ` too), a `-` line
 *   removed, a ` ` line context, counting toward both; a `\ No newline at end
 *   of file` line is skipped wherever it falls, between a hunk's removed and
 *   added lines included. The new-side line number starts at `c` and advances
 *   on each added or context line; each added line is kept as
 *   `{ line, text }`, its text without the `+` marker and with every character
 *   but the line's `\n`, a `\r` included. A hunk that ends before its counts,
 *   a line of another shape inside one, or a line after its counts that opens
 *   neither a hunk header nor a section throws.
 * - A deleted file, a mode-only change and an empty new file have no hunks,
 *   so no lines; a submodule — a record whose changed side's mode is
 *   `160000` — carries no lines, though git writes its `Subproject commit`
 *   line as an added one.
 *
 * @typedef {import('./types.mjs').DiffFile} DiffFile
 */

/**
 * @param {{ listing: string, patch: string }} _diff The raw listing and the
 *   patch of the same git diff, exactly as git wrote them.
 * @returns {DiffFile[]} In listing order.
 * @throws {Error} On a malformed listing, a section that does not pair with
 *   its record, or a hunk that does not match its counts — a patch never
 *   reads as a smaller change.
 */
export default function parseUnifiedDiff(_diff) {
	throw new Error('parseUnifiedDiff: not implemented');
}
