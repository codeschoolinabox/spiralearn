import React, { type ReactElement, useState } from 'react';

import type DrawingMode from '../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../lib/shapes/types/shape.js';
import type WeightMetric from '../../lib/shapes/types/weight-metric.js';
import type Feedback from '../components/drawings/shell/types/feedback.js';
import type AnnotationChannel from '../components/drawings/types/annotation-channel.js';
import type Annotation from '../components/drawings/types/annotation.js';
import type Drawing from '../components/drawings/types/drawing.js';
import type Mark from '../components/drawings/types/mark.js';

import type HarnessEvent from './types/harness-event.js';
import type HarnessState from './types/harness-state.js';

type HarnessControlsProperties = {
	readonly state: HarnessState;
	readonly drawings: ReadonlyArray<Drawing>;
	readonly dispatch: (event: HarnessEvent) => void;
};

/**
 * The harness's controls: the shape, the mode, the drawing, the lens's needs,
 * a synthetic tree, the display settings, the harness's own feedback message,
 * the paths it hands down, and clear and reset.
 *
 * @remarks
 * Every control is a labelled form control. A radio, checkbox or select of
 * `shape`, `mode`, `drawing`, `needs`, `synthetic tree` and `display`
 * dispatches one event on each change, built from `state` and its new value;
 * a text box, the tone select and the annotation adder's fields hold a local
 * draft and dispatch nothing until their button is pressed. Each bullet's
 * controls sit in a `<fieldset>` whose `<legend>` is the bullet's bold name
 * (`shape`, `mode`, `drawing`, `needs`, `synthetic tree`, `display`,
 * `feedback`, `paths`); `clear` and `reset` are buttons after them:
 *
 * - **shape** — radios `elements`, `cons` → `shape`; **mode** — radios `full`,
 *   `skeleton` → `mode`; **drawing** — a select over `drawings`, each option
 *   its `label`, valued by its `id` → `drawing`.
 * - **needs** — a checkbox per shape and per channel (`blank`, `mark`,
 *   `ghost`), and the checkboxes `source shown` and `shape-only skeleton` →
 *   `needs`, the whole `LensNeeds` with that one part changed (lists keep the
 *   order `elements`, `cons` and `blank`, `mark`, `ghost`).
 * - **synthetic tree** — a checkbox → `synthetic`.
 * - **display** — a checkbox `expand abbreviations` and a select `weight`
 *   (`sexps`, `leaves`, `chars`) → `display`, both fields.
 * - **feedback** — a select of tones and a text box; the button `say`
 *   dispatches `feedback` with that tone, the text and a null `detail`,
 *   `unsay` dispatches it with null.
 * - **paths** — `focus`, `selected` and `hovered` printed, each value (`none`
 *   where null) the whole text of its own element; then a text box — the
 *   first text box of the group — and `set focus`, which dispatches `focus`
 *   with the text; then an annotation adder: a target kind (`at` a path, or
 *   `before` a parent path and an index), and `as` — `blank` offered only for
 *   `at`; a chosen `blank` becomes `target` when the kind switches to
 *   `before` — and `add`, which dispatches `annotate`. A button that would
 *   dispatch a path is disabled while its text does not match
 *   `^\$(\.\d+)*$`, and `add` while a `before` index is not a whole number
 *   of 0 or more.
 * - **clear** dispatches `clear`; **reset** dispatches `reset`.
 *
 * It calls into no other module: `drawings` is the fixed bench list.
 */
export default function HarnessControls({
	state,
	drawings,
	dispatch,
}: HarnessControlsProperties): ReactElement {
	const [tone, setTone] = useState<Feedback['tone']>('neutral');
	const [message, setMessage] = useState('');
	const [focusText, setFocusText] = useState('');
	const [kind, setKind] = useState<'at' | 'before'>('at');
	const [blank, setBlank] = useState(false);
	const [mark, setMark] = useState<Mark>('target');
	const [pathText, setPathText] = useState('');
	const [indexText, setIndexText] = useState('0');
	const {
		needs,
		handed,
		shape: stateShape,
		mode: stateMode,
		drawingId,
		synthetic,
		expandAbbreviations,
		weightMetric,
	} = state;
	const addDisabled =
		!PATH_PATTERN.test(pathText) ||
		(kind === 'before' && !INDEX_PATTERN.test(indexText));

	function changeAs(value: string): void {
		setBlank(value === 'blank');
		setMark(MARKS.find((each) => each === value) ?? mark);
	}

	function changeKind(value: string): void {
		const next = value === 'before' ? 'before' : 'at';
		setKind(next);
		if (next === 'before' && blank) {
			setBlank(false);
			setMark('target');
		}
	}

	return (
		<div>
			<fieldset>
				<legend>shape</legend>
				{SHAPES.map((shape) => (
					<label key={shape}>
						<input
							type="radio"
							name="harness-shape"
							checked={stateShape === shape}
							onChange={() => dispatch({ kind: 'shape', shape })}
						/>
						{shape}
					</label>
				))}
			</fieldset>
			<fieldset>
				<legend>mode</legend>
				{MODES.map((mode) => (
					<label key={mode}>
						<input
							type="radio"
							name="harness-mode"
							checked={stateMode === mode}
							onChange={() => dispatch({ kind: 'mode', mode })}
						/>
						{mode}
					</label>
				))}
			</fieldset>
			<fieldset>
				<legend>drawing</legend>
				<select
					aria-label="drawing"
					value={drawingId}
					onChange={(event) =>
						dispatch({ kind: 'drawing', drawingId: event.target.value })
					}
				>
					{drawings.map((drawing) => (
						<option key={drawing.id} value={drawing.id}>
							{drawing.label}
						</option>
					))}
				</select>
			</fieldset>
			<fieldset>
				<legend>needs</legend>
				{SHAPES.map((shape) => (
					<label key={shape}>
						<input
							type="checkbox"
							checked={needs.shapes.includes(shape)}
							onChange={(event) =>
								dispatch({
									kind: 'needs',
									needs: {
										...needs,
										shapes: toggled(
											SHAPES,
											needs.shapes,
											shape,
											event.target.checked,
										),
									},
								})
							}
						/>
						{shape}
					</label>
				))}
				{CHANNELS.map((channel) => (
					<label key={channel}>
						<input
							type="checkbox"
							checked={needs.channels.includes(channel)}
							onChange={(event) =>
								dispatch({
									kind: 'needs',
									needs: {
										...needs,
										channels: toggled(
											CHANNELS,
											needs.channels,
											channel,
											event.target.checked,
										),
									},
								})
							}
						/>
						{channel}
					</label>
				))}
				<label>
					<input
						type="checkbox"
						checked={needs.sourceShown}
						onChange={(event) =>
							dispatch({
								kind: 'needs',
								needs: { ...needs, sourceShown: event.target.checked },
							})
						}
					/>
					source shown
				</label>
				<label>
					<input
						type="checkbox"
						checked={needs.shapeOnlySkeleton}
						onChange={(event) =>
							dispatch({
								kind: 'needs',
								needs: { ...needs, shapeOnlySkeleton: event.target.checked },
							})
						}
					/>
					shape-only skeleton
				</label>
			</fieldset>
			<fieldset>
				<legend>synthetic tree</legend>
				<label>
					<input
						type="checkbox"
						checked={synthetic}
						onChange={(event) =>
							dispatch({ kind: 'synthetic', synthetic: event.target.checked })
						}
					/>
					synthetic tree
				</label>
			</fieldset>
			<fieldset>
				<legend>display</legend>
				<label>
					<input
						type="checkbox"
						checked={expandAbbreviations}
						onChange={(event) =>
							dispatch({
								kind: 'display',
								expandAbbreviations: event.target.checked,
								weightMetric,
							})
						}
					/>
					expand abbreviations
				</label>
				<select
					aria-label="weight"
					value={weightMetric}
					onChange={(event) =>
						dispatch({
							kind: 'display',
							expandAbbreviations,
							weightMetric:
								METRICS.find((metric) => metric === event.target.value) ??
								weightMetric,
						})
					}
				>
					{METRICS.map((metric) => (
						<option key={metric} value={metric}>
							{metric}
						</option>
					))}
				</select>
			</fieldset>
			<fieldset>
				<legend>feedback</legend>
				<select
					aria-label="tone"
					value={tone}
					onChange={(event) =>
						setTone(TONES.find((each) => each === event.target.value) ?? tone)
					}
				>
					{TONES.map((each) => (
						<option key={each} value={each}>
							{each}
						</option>
					))}
				</select>
				<input
					type="text"
					aria-label="message"
					value={message}
					onChange={(event) => setMessage(event.target.value)}
				/>
				<button
					type="button"
					onClick={() =>
						dispatch({
							kind: 'feedback',
							feedback: { tone, message, detail: null },
						})
					}
				>
					say
				</button>
				<button
					type="button"
					onClick={() => dispatch({ kind: 'feedback', feedback: null })}
				>
					unsay
				</button>
			</fieldset>
			<fieldset>
				<legend>paths</legend>
				<div>
					focus: <span>{handed.focus ?? 'none'}</span>
				</div>
				<div>
					selected: <span>{handed.selected ?? 'none'}</span>
				</div>
				<div>
					hovered: <span>{handed.hovered ?? 'none'}</span>
				</div>
				<input
					type="text"
					aria-label="focus path"
					value={focusText}
					onChange={(event) => setFocusText(event.target.value)}
				/>
				<button
					type="button"
					disabled={!PATH_PATTERN.test(focusText)}
					onClick={() => dispatch({ kind: 'focus', path: focusText })}
				>
					set focus
				</button>
				<div>
					<select
						aria-label="target kind"
						value={kind}
						onChange={(event) => changeKind(event.target.value)}
					>
						<option value="at">at</option>
						<option value="before">before</option>
					</select>
					<input
						type="text"
						aria-label={kind === 'at' ? 'path' : 'parent path'}
						value={pathText}
						onChange={(event) => setPathText(event.target.value)}
					/>
					{kind === 'before' ? (
						<input
							type="text"
							aria-label="index"
							value={indexText}
							onChange={(event) => setIndexText(event.target.value)}
						/>
					) : null}
					<select
						aria-label="as"
						value={blank ? 'blank' : mark}
						onChange={(event) => changeAs(event.target.value)}
					>
						{kind === 'at' ? <option value="blank">blank</option> : null}
						{MARKS.map((option) => (
							<option key={option} value={option}>
								{option}
							</option>
						))}
					</select>
					<button
						type="button"
						disabled={addDisabled}
						onClick={() =>
							dispatch({
								kind: 'annotate',
								annotation: buildAnnotation(
									kind,
									blank,
									mark,
									pathText,
									indexText,
								),
							})
						}
					>
						add
					</button>
				</div>
			</fieldset>
			<button type="button" onClick={() => dispatch({ kind: 'clear' })}>
				clear
			</button>
			<button type="button" onClick={() => dispatch({ kind: 'reset' })}>
				reset
			</button>
		</div>
	);
}

const SHAPES: ReadonlyArray<Shape> = ['elements', 'cons'];
const MODES: ReadonlyArray<DrawingMode> = ['full', 'skeleton'];
const CHANNELS: ReadonlyArray<AnnotationChannel> = ['blank', 'mark', 'ghost'];
const METRICS: ReadonlyArray<WeightMetric> = ['sexps', 'leaves', 'chars'];
const TONES: ReadonlyArray<Feedback['tone']> = [
	'right',
	'wrong',
	'neutral',
	'progress',
];
const MARKS: ReadonlyArray<Mark> = ['target', 'right', 'wrong', 'dim'];
const PATH_PATTERN = /^\$(\.\d+)*$/;
const INDEX_PATTERN = /^\d+$/;

function toggled<T>(
	all: ReadonlyArray<T>,
	current: ReadonlyArray<T>,
	item: T,
	on: boolean,
): ReadonlyArray<T> {
	return all.filter((each) => (each === item ? on : current.includes(each)));
}

function buildAnnotation(
	kind: 'at' | 'before',
	blank: boolean,
	mark: Mark,
	path: string,
	index: string,
): Annotation {
	if (kind === 'before') {
		return {
			as: mark,
			target: { kind: 'before', parent: path, index: Number(index) },
		};
	}
	if (blank) return { as: 'blank', target: { kind: 'at', path } };
	return { as: mark, target: { kind: 'at', path } };
}
