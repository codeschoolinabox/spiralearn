/**
 * What the context gauge pins (scripts/README.md § Context gauge): the bound,
 * from the handoff skill's past-500k rule, and the tail's size — 2 MiB, about
 * twice the longest gap measured between a transcript's qualifying lines.
 *
 * @typedef {import('./types.mjs').GaugeSettings} GaugeSettings
 */

/** @type {Readonly<GaugeSettings>} */
const GAUGE_SETTINGS = Object.freeze({
	bound: 500_000,
	tailBytes: 2 * 1024 * 1024,
});

export default GAUGE_SETTINGS;
