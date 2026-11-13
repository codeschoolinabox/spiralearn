import type { ReactElement } from 'react';

import type Drawing from '../components/drawings/types/drawing.js';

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
 * Every control is a labelled form control, and every change dispatches one
 * event built from `state` and the control's new value. Each bullet's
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
 * - **paths** — `focus`, `selected` and `hovered` printed as text (`none`
 *   where null); a text box and `set focus`, which dispatches `focus` with the
 *   text; an annotation adder: a target kind (`at` a path, or `before` a
 *   parent path and an index), and `as` — `blank` offered only for `at` — and
 *   `add`, which dispatches `annotate`. A button that would dispatch a path
 *   is disabled while its text does not match `^\$(\.\d+)*$`, and `add`
 *   while a `before` index is not a whole number of 0 or more.
 * - **clear** dispatches `clear`; **reset** dispatches `reset`.
 *
 * It calls into no other module: `drawings` is the fixed bench list.
 */
export default function HarnessControls(
	_properties: HarnessControlsProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
