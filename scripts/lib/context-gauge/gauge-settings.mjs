/**
 * What the context gauge pins (scripts/README.md § Context gauge): the bound,
 * the size at which the notice prints (the handoff skill hands off at no size),
 * and the tail's size — 2 MiB,
 * about twice the longest gap measured between a transcript's qualifying
 * lines.
 *
 * It runs on the hook's `node` — v20.11.0, measured on 2026-11-04 — so it
 * uses no API newer than Node 20.11.
 *
 * @typedef {import('./types.mjs').GaugeSettings} GaugeSettings
 */

/** @type {Readonly<GaugeSettings>} */
const GAUGE_SETTINGS = Object.freeze({
	bound: 600_000,
	tailBytes: 2 * 1024 * 1024,
});

export default GAUGE_SETTINGS;
