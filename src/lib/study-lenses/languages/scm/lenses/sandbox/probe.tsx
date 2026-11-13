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
 *
 * The rules:
 *
 * - The panel is a `<section>` labelled by an `<h2>` holding `title`, always
 *   shown.
 * - On mount, a layout effect makes an element inside the section and a React
 *   root on it (`createRoot(element, { onUncaughtError })`); on every render
 *   of the panel, a second layout effect renders into that root a child that
 *   calls `render()` and returns what it gives.
 * - A throw from `render()` or from the tree it gives reaches
 *   `onUncaughtError`, and the panel shows that error's `message` (or
 *   `String(error)` for a thrown non-error) in a `<p role="alert">` inside the
 *   section. Nothing else on the page is touched.
 * - The message stays until a later render of the child succeeds, which clears
 *   it. The same message thrown again on every render sets the same state and
 *   so starts no render loop.
 * - On unmount the root is unmounted and its element removed in a microtask
 *   (React refuses a synchronous unmount of a root during another's render);
 *   under `<StrictMode>`'s mount–unmount–mount the panel ends with one root.
 *
 * Measured (spike S2, jsdom, React 19.2.4): this shape shows a child's throw,
 * leaves a sibling panel standing, recovers on a later good render, and logs
 * nothing. Spike S3: inside `act`, React rethrows the child root's error as an
 * `AggregateError` instead of calling `onUncaughtError` — so a test that
 * renders a probe sets `IS_REACT_ACT_ENVIRONMENT` to false (after importing
 * Testing Library, which sets it true), renders with `createRoot` directly, not
 * Testing Library's `render`, and waits a tick before it asserts.
 */
export default function Probe(_properties: ProbeProperties): ReactElement {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
