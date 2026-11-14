import React from 'react';
import type { ReactElement, ReactNode } from 'react';

type DisclosureProperties = {
	readonly id: string;
	readonly summary: string;
	readonly children: ReactNode;
};

/**
 * A region that starts collapsed and opens on request.
 *
 * @remarks
 * Renders one `<details>` with `id`, NOT open on first render, holding a
 * `<summary>` whose text is `summary` and then `children`. Opening and shutting
 * is the element's own — a click on the summary, or the keyboard — so it is
 * keyboard- and screen-reader-correct without a hand-rolled toggle, and the
 * component holds no state: nothing is remembered across a remount (a learner
 * who reopened the help wants it open now, not forever). `summary` is a noun
 * phrase — _controls_, _how to read this_ — never a verb: the triangle carries
 * the action (`./ux/wireframes.md` § The disclosure). It reaches the page as
 * text. Transported from the prototype bench's `Disclosure`, without its
 * `open` and `tone` props.
 *
 * @remarks No property tests: UI component.
 *
 * @remarks No Stryker: UI component.
 */
export default function Disclosure({
	id,
	summary,
	children,
}: DisclosureProperties): ReactElement {
	return (
		<details id={id}>
			<summary>{summary}</summary>
			{children}
		</details>
	);
}
