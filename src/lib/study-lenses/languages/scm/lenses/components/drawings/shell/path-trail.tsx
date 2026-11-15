import React from 'react';
import type { ReactElement } from 'react';

import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

import namePathSteps from './name-path-steps.js';

type PathTrailProperties = {
	readonly tree: SexpSequence;
	readonly path: SexpPath | null;
	readonly onFocus: (path: SexpPath | null) => void;
};

/**
 * Show the focus as named, clickable steps back out to the whole program.
 *
 * @remarks
 * `tree` is the elements tree and `path` the lens's focus, an elements path or
 * null. The steps are `namePathSteps(tree, path)`, outermost first; this view
 * decides nothing about them.
 *
 * Renders one `<nav class="path-trail" aria-label="trail">` holding one `<ol>`
 * whose first `<li>` is the root crumb and then one `<li>` per step, in the
 * steps' order. Each crumb is a `<button type="button">`:
 *
 * - the root crumb's text is `whole source`; a click calls `onFocus(null)` —
 *   it is how a learner leaves a focus (`./ux/wireframes.md` § The path
 *   trail: "The root crumb is a control too");
 * - a step's crumb's text is the step's `label` — `head` for a head step,
 *   never an index; a click calls `onFocus(step.path)`.
 *
 * Every `<li>` after the first starts with a `<span aria-hidden="true">`
 * holding `›`, before its button, so the trail's text is
 * `whole source›form 1›head` — its spacing and layout are styling — and a
 * screen reader hears only the crumbs. The last crumb — the deepest step, or
 * the root crumb where there are no steps — carries `aria-current="location"`,
 * and no other crumb does. A click on the current crumb still calls
 * `onFocus`, as any other: the focus is the lens's, reported, never kept here,
 * and the trail shows `path` until the lens hands a new one.
 *
 * It tolerates every kind of nothing (`./README.md` § The path trail says what
 * each step _is_): `path` null, `'$'`, a path not of the minted form, and a
 * path that names no node in `tree` all give the root crumb alone, never a
 * throw. Whether the trail is shown at all — only under a focus, heading the
 * stage — is the exercise's choice, not this view's. Labels reach the page as
 * text.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function PathTrail({
	tree,
	path,
	onFocus,
}: PathTrailProperties): ReactElement {
	const steps = namePathSteps(tree, path);
	const lastIndex = steps.length - 1;

	return (
		<nav className="path-trail" aria-label="trail">
			<ol>
				<li>
					<button
						type="button"
						aria-current={lastIndex < 0 ? 'location' : undefined}
						onClick={() => onFocus(null)}
					>
						whole source
					</button>
				</li>
				{steps.map((step, index) => (
					<li key={step.path}>
						<span aria-hidden="true">›</span>
						<button
							type="button"
							aria-current={index === lastIndex ? 'location' : undefined}
							onClick={() => onFocus(step.path)}
						>
							{step.label}
						</button>
					</li>
				))}
			</ol>
		</nav>
	);
}
