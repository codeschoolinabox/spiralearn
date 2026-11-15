import type { SkimResult } from '../../lib/skimming/types.js';
import type Feedback from '../components/drawings/shell/types/feedback.js';

type SourceFailure = SkimResult['failures'][number];

const NOTES: Readonly<Record<SourceFailure['cause'], string>> = {
	'unclosed-list': 'a bracket opened here is never closed',
	'unexpected-close': 'a closing bracket with no open one to close',
	'delimiter-mismatch':
		'opened with one kind of bracket and closed with another',
	'unterminated-string': 'a " opens text that never closes',
	'invalid-escape': 'a \\ in text starts an escape the reader does not know',
	'unterminated-block-comment': 'a #| opens a comment that never reaches |#',
	'dangling-prefix': "a mark like ' or #; has nothing after it",
	'misplaced-dot': 'a dot stands where no pair can be built',
	'unreadable-token': 'these characters spell nothing the reader knows',
};

/**
 * The feedback message for a program the reader could not read whole, or none.
 *
 * @remarks
 * No failures: `null`. Otherwise a `Feedback` with:
 *
 * - `tone` `'neutral'` — the failure is the reader's verdict, not the lens's;
 * - `message`
 *   `This program could not be read whole — the reader found a problem in 1 place. The picture shows what it could read.`,
 *   or `… found a problem in N places. …` for more, `N` the number of failures as
 *   digits;
 * - `detail` one line per failure, in the given order, joined by `\n`:
 *   `line L, column C: NOTE`, `L` the span's `startPosition.line`, `C` its
 *   `startPosition.column` plus one (columns counted from 1, as an editor
 *   counts them), and `NOTE` by cause:
 *
 * | cause                        | note                                                       |
 * | ---------------------------- | ---------------------------------------------------------- |
 * | `unclosed-list`              | `a bracket opened here is never closed`                    |
 * | `unexpected-close`           | `a closing bracket with no open one to close`              |
 * | `delimiter-mismatch`         | `opened with one kind of bracket and closed with another`  |
 * | `unterminated-string`        | `a " opens text that never closes`                         |
 * | `invalid-escape`             | `a \ in text starts an escape the reader does not know`    |
 * | `unterminated-block-comment` | `a #\| opens a comment that never reaches \|#`             |
 * | `dangling-prefix`            | `a mark like ' or #; has nothing after it`                 |
 * | `misplaced-dot`              | `a dot stands where no pair can be built`                  |
 * | `unreadable-token`           | `these characters spell nothing the reader knows`          |
 *
 * (`|` is written `\|` only to keep the table a table; the note holds `#|`
 * and `|#`.) No path, no offset and no cause's machine name reaches the text.
 *
 * Pure. Returns a fresh frozen record; the failures are only read.
 */
export default function describeFailures(
	failures: SkimResult['failures'],
): Feedback | null {
	if (failures.length === 0) {
		return null;
	}
	const places = failures.length === 1 ? 'place' : 'places';
	return Object.freeze({
		tone: 'neutral',
		message: `This program could not be read whole — the reader found a problem in ${failures.length} ${places}. The picture shows what it could read.`,
		detail: failures.map(lineOf).join('\n'),
	});
}

function lineOf({ cause, span }: SourceFailure): string {
	const { line, column } = span.startPosition;
	return `line ${line}, column ${column + 1}: ${NOTES[cause]}`;
}
