/**
 * @file The bench's own smoke test: show the raw `skim()` value, nothing else.
 *
 * It is NOT a candidate lens. It exists so that "is the harness working?" and
 * "is this proto working?" are never the same question, and so that every other
 * proto has a reference for what the data actually looks like.
 *
 * WAVE 3. It wears `harness/shell/` like every other surface — but only for the
 * frame. Before, three bare `<h3>` dumps ran down the page and it read like an
 * exercise with a lot of homework; now the same three tables sit behind
 * disclosures and the frame says out loud, in the task line, that there is
 * nothing to do here. Deliberately boring: no knobs, no view, no picture, no
 * grading. The one concession to usefulness is that FAILURES OPEN THEMSELVES
 * when there are any — when you come here it is usually because something is
 * broken, and the broken thing should not be one more click away.
 *
 * It does follow the bench's PROJECTION, because cons is a second folding of the
 * same tokens and therefore a second thing that can be broken — and this is the
 * only surface that shows either one raw. It does NOT carry a view picker: it
 * draws no picture, and a control that changes nothing is worse than no control.
 */

import type {
	ConsProjection,
	Proto,
	ProtoProperties,
	SexpSequence,
	SpansByPath,
} from '../../harness/contract.js';
import { consAsSexp, consFromTree, consSpansAsSpans, walkSexps } from '../../harness/contract.js';
import { Disclosure, Exercise } from '../../harness/shell/index.js';

const SkimDump = (properties: ProtoProperties) => {
	const { source, skim } = properties;
	// Defaulted: the headless gate builds property objects by hand and the axis
	// is newer than it. A missing projection means the original reading.
	const projection = properties.projection ?? 'elements';
	// The harness passes it; `ProtoProperties` has not caught up.
	const consGiven = (properties as { readonly cons?: ConsProjection }).cons;

	// THE SMOKE TEST FOLLOWS THE PROJECTION. Cons is a second answer to the same
	// source, folded by its own entry point — so it is a second thing that can be
	// broken, and this is the only surface that shows it raw. No picker here:
	// this proto draws no picture, so a view axis would be a control that lies.
	// The bench's own picker sets the projection; this dump just tells the truth
	// about whichever one is chosen.
	const asCons = projection === 'cons';
	const tree: SexpSequence = asCons
		? consAsSexp((consGiven?.tree ?? consFromTree(skim.tree)) as never)
		: skim.tree;
	const spans: SpansByPath = asCons
		? (consSpansAsSpans((consGiven?.spans ?? {}) as never) as SpansByPath)
		: skim.spans;

	const rows: Array<{ path: string; kind: string; text: string }> = [];
	walkSexps(tree, (sexp, path, depth) => {
		const span = spans[path];
		rows.push({
			path: '  '.repeat(depth) + path,
			kind: typeof sexp === 'string' ? 'leaf' : `branch(${sexp.length})`,
			text: span ? JSON.stringify(source.slice(span.start, span.end)) : '— no span —',
		});
	});

	const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

	return (
		<Exercise
			id="skim-dump--proto-0"
			task={
				asCons
					? 'Nothing to do here — this is the raw cons projection of the same source, so you can tell a broken bench from a broken lens.'
					: 'Nothing to do here — this is the raw skim() value, so you can tell a broken bench from a broken lens.'
			}
			status={
				<>
					{asCons ? 'cons' : 'elements'} · {count(tree.length, 'form')} ·{' '}
					{count(rows.length, 'sexp')} · {count(Object.keys(spans).length, 'span')} ·{' '}
					{count(skim.failures.length, 'failure')} · {count(source.length, 'char')}
					{asCons ? (consGiven?.ok === false ? ' · cons not ok' : ' · cons ok') : ''}
				</>
			}
			help={
				<>
					<p>
						Not a lens and never will be. Every other proto draws a picture of this
						value; when a picture looks wrong, come here first and check whether the
						value is wrong too.
					</p>
					<p>
						It follows the bench's <strong>shape</strong> switch: `elements` dumps
						`skim`, `cons` dumps `skimCons` re-keyed as ordinary paths (a pair is the
						two-element branch `[car, cdr]`, the empty list the leaf `'()'`). Two
						foldings of the same tokens, two things that can break, one place to look at
						either raw. There is no view picker here because this proto draws no
						picture, and a control that does nothing is worse than no control.
					</p>
					<p>
						<strong>tree</strong> is the whole `SexpSequence` as JSON — a leaf is a
						string, a branch is an array, and there is no node type.{' '}
						<strong>spans</strong> is every path with the source text it covers, indented
						by depth; it is total over the tree, leaves included.{' '}
						<strong>failures</strong> is what `skim` could not read — and note that it
						still returned a tree, which is the leniency every proto is judged on.
					</p>
				</>
			}
		>
			<div className="dump">
				<style>{STYLE}</style>

				<Disclosure summary={<>tree · {count(tree.length, 'form')}</>}>
					<pre>{JSON.stringify(tree, null, 2)}</pre>
				</Disclosure>

				<Disclosure summary={<>spans · {count(rows.length, 'sexp')}</>}>
					{rows.length === 0 ? (
						<p>Empty tree — nothing was built, so nothing has a span.</p>
					) : (
						<table>
							<tbody>
								{rows.map((row) => (
									<tr key={row.path}>
										<td className="path">{row.path}</td>
										<td className="kind">{row.kind}</td>
										<td>{row.text}</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</Disclosure>

				<Disclosure
					summary={<>failures · {skim.failures.length}</>}
					open={skim.failures.length > 0}
				>
					{skim.failures.length === 0 ? (
						<p>none — skim read every character.</p>
					) : (
						<ul>
							{skim.failures.map((failure, index) => (
								<li key={index}>
									<strong>{failure.cause}</strong> at {failure.span.start}–{failure.span.end}{' '}
									(line {failure.span.startPosition.line}, col{' '}
									{failure.span.startPosition.column}):{' '}
									{JSON.stringify(source.slice(failure.span.start, failure.span.end))}
								</li>
							))}
						</ul>
					)}
				</Disclosure>
			</div>
		</Exercise>
	);
};

const STYLE = `
.dump { font: 12px/1.6 ui-monospace, monospace; }
.dump pre { margin: 0; white-space: pre-wrap; word-break: break-word; }
.dump table { border-collapse: collapse; }
.dump td { padding: 0 1rem .05rem 0; vertical-align: baseline; }
.dump td.path { white-space: pre; opacity: .7; }
.dump td.kind { opacity: .85; }
.dump ul { margin: 0; padding-left: 1.1rem; }
.dump p { margin: 0; }
`;

const proto: Proto = {
	id: 'skim-dump--proto-0',
	label: 'skim dump',
	blurb: 'Not a lens — the raw skim() value, so you can see what every other proto is drawing from.',
	view: SkimDump,
};

export default proto;
