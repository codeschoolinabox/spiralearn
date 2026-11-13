import type { ReactElement, ReactNode } from 'react';

type ProbeProperties = {
	readonly title: string;
	readonly render: () => ReactNode;
};

/**
 * One panel of the bench: `render` called, and what it gives rendered, in a
 * root of the panel's own, and what either throws shown in its place.
 *
 * @remarks
 * `render` is a function rather than children so that every call into
 * another module — a skim, a gathering, the courier's moves — runs inside the
 * panel's root, where a throw takes down that panel alone.
 */
export default function Probe(_properties: ProbeProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
