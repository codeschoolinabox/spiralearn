/**
 * The merge steps (scripts/README.md § Merge check): the `validate` job's
 * `run:` steps in ci.yml's order, less the npm upgrade and `npm ci` — the
 * pre-push hook's excluded commands; every one blocking, as ci.yml lets no
 * step fail. A test pins this list against the `validate` job.
 *
 * @typedef {import('../pre-push/types.mjs').FallbackStep} FallbackStep
 */

/** @type {readonly Readonly<FallbackStep>[]} */
const MERGE_STEPS = Object.freeze([
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'typecheck']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'format:check']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'test:unit']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'lint']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'check:governance']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'test:hooks']),
		blocking: true,
	}),
	Object.freeze({
		command: Object.freeze(['npm', 'run', 'build']),
		blocking: true,
	}),
]);

export default MERGE_STEPS;
