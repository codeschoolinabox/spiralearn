/**
 * What the pre-push hook pins (scripts/README.md § Pre-push hook): the
 * excluded commands the fallback leaves out (`npm ci`, which would rewrite the
 * shared `node_modules` (human ruling 2026-09-29, "Working tree"), and
 * `npm install -g npm@11.20.0`, which would reinstall npm on the pusher's
 * machine and must name ci.yml's step word for word, so ci.yml's step and this
 * entry change together), the time limit over the whole hook (human ruling
 * 2026-09-29, "20 min"), and the start of the run lock's name, which the user's
 * id completes. The workflow and the job the fallback reads are the dry run's
 * own (`lib/ci-act/run-settings.mjs`).
 *
 * @typedef {import('./types.mjs').HookSettings} HookSettings
 */

/** @type {Readonly<HookSettings>} */
const HOOK_SETTINGS = Object.freeze({
	excludedCommands: Object.freeze([
		Object.freeze(['npm', 'ci']),
		Object.freeze(['npm', 'install', '-g', 'npm@11.20.0']),
	]),
	timeLimitMs: 20 * 60 * 1000,
	lockPrefix: 'spiralearn-pre-push-',
});

export default HOOK_SETTINGS;
