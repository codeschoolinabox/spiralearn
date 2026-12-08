import type { Snippet } from '../../contracts/snippet/types.js';

import type ContextSection from './types/context-section.js';

/**
 * What one model prompt is rendered from: the request in English, as far as it
 * was translated, and on a repair turn the last attempt's candidate and
 * findings. `prompt` is the caller's prompt.
 */
type PromptInput = {
	readonly seed: Snippet;
	readonly prompt: string;
	readonly context: readonly ContextSection[];
	readonly repair?: {
		readonly candidate: Snippet;
		readonly findings: readonly string[];
	};
};

/**
 * Renders the model prompt, the one string a model call receives: the
 * instruction first, then what the model should know, then what it should
 * write.
 *
 * @remarks
 * The model prompt is the parts below, in this order, each omitted where its
 * rule says, joined by one blank line:
 *
 * 1. The instruction, always: the model writes one short program for a learner
 *    to read, in the notation whose file extension is `.<extension>` (the
 *    seed's), with its keywords and names in English. It names no programming
 *    language; the caller's context does.
 * 2. Each context section, in the order given: a line `## <title>`, then its
 *    content from the next line — a string as it is, any other value as
 *    `JSON.stringify(content, null, 2)`.
 * 3. The seed. Where its `source` is not empty: a line saying the program below
 *    is a starting point for a new one; a line `Title: <title>` where the seed
 *    has a title; then the source, fenced (rule 7). Where its `source` is empty
 *    and it has a title: the line `Title: <title>` alone. Otherwise omitted.
 * 4. The caller's prompt, as it is, omitted where it is empty.
 * 5. The repair, only on a repair turn: a line saying the previous program was
 *    not accepted; the candidate's source, fenced (rule 7); a line asking for
 *    the problems below to be fixed; then each finding on a line of its own as
 *    `- <finding>`, in order.
 * 6. The output instruction, always: a first line `Title: ` followed by a short
 *    title, then the program in one block opened by three backticks and the
 *    extension (`` ```scm ``), and nothing else. Both literals appear in it.
 * 7. A fenced source is a line of backticks and the extension, the source, and
 *    a line of the same backticks. The run is the longer of three backticks and
 *    one more than the longest backtick run in the source, so a source cannot
 *    close its own fence. A source that ends in a line feed gets no second one
 *    before the closing line.
 *
 * The output instruction's `Title:` is the line `parseReply` reads back.
 *
 * Pure: the same input renders the same model prompt.
 */
export default function renderPrompt(input: PromptInput): string {
	const { seed, prompt, context, repair } = input;
	const parts: readonly (readonly string[])[] = [
		[renderInstruction(seed.extension)],
		...context.map(renderSection),
		renderSeed(seed),
		prompt === '' ? [] : [prompt],
		repair === undefined ? [] : renderRepair(repair),
		[renderOutputInstruction(seed.extension)],
	];
	return parts.filter(isNotEmpty).map(joinLines).join('\n\n');
}

function isNotEmpty(part: readonly string[]): boolean {
	return part.length > 0;
}

function joinLines(part: readonly string[]): string {
	return part.join('\n');
}

function renderInstruction(extension: string): string {
	return `Write one short program for a learner to read, in the notation whose file extension is .${extension}, with its keywords and names in English.`;
}

function renderSection(section: ContextSection): readonly string[] {
	const { title, content } = section;
	const body =
		typeof content === 'string' ? content : JSON.stringify(content, null, 2);
	return [`## ${title}`, body];
}

function renderSeed(seed: Snippet): readonly string[] {
	const titleLines = seed.title === undefined ? [] : [`Title: ${seed.title}`];
	if (seed.source === '') {
		return titleLines;
	}
	return [
		'The program below is a starting point for a new one.',
		...titleLines,
		renderFenced(seed),
	];
}

function renderRepair(
	repair: NonNullable<PromptInput['repair']>,
): readonly string[] {
	return [
		'The previous program was not accepted.',
		renderFenced(repair.candidate),
		'Please fix the problems below.',
		...repair.findings.map(renderFinding),
	];
}

function renderFinding(finding: string): string {
	return `- ${finding}`;
}

function renderOutputInstruction(extension: string): string {
	return `Reply with a first line \`Title: \` followed by a short title, then the program in one block opened by \`\`\`${extension}, and nothing else.`;
}

function renderFenced(snippet: Snippet): string {
	const fence = '`'.repeat(Math.max(3, longestBacktickRun(snippet.source) + 1));
	const source = snippet.source.endsWith('\n')
		? snippet.source.slice(0, -1)
		: snippet.source;
	return `${fence}${snippet.extension}\n${source}\n${fence}`;
}

function longestBacktickRun(source: string): number {
	return (source.match(/`+/gu) ?? []).reduce(
		(longest, run) => Math.max(longest, run.length),
		0,
	);
}
