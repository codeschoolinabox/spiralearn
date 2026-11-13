import type { ReactElement, ReactNode } from 'react';

type DisclosureProperties = {
	readonly id: string;
	readonly summary: string;
	readonly children: ReactNode;
};

/**
 * A region that starts collapsed and opens on request.
 */
export default function Disclosure(
	_properties: DisclosureProperties,
): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
