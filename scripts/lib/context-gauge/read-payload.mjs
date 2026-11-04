/**
 * The Read phase's parse (scripts/DOCS.md § Context gauge): the transcript
 * path a UserPromptSubmit payload names, or `null`.
 *
 * - **Input** — the gauge's stdin, whole: the payload the harness writes, one
 *   JSON object. Measured on 2026-11-04, a headless run's payload has seven
 *   keys (`cwd`, `hook_event_name`, `permission_mode`, `prompt`, `prompt_id`,
 *   `session_id`, `transcript_path`) and the VS Code extension's an eighth,
 *   `scratchpad_dir`.
 * - **Output** — the payload's own `transcript_path`, exactly as given, when
 *   it is a non-empty string. Every other key is ignored, whatever it holds.
 * - **`null`** — stdin that does not parse as JSON (empty stdin included); a
 *   value that is not a plain object (`null`, an array, a string, a number, a
 *   boolean); or an object whose own `transcript_path` is missing, is not a
 *   string, or is the empty string.
 * - **Never throws.**
 *
 * It runs on the hook's `node` — v20.11.0, measured on 2026-11-04 — so it
 * uses no API newer than Node 20.11.
 *
 * @param {string} stdin The gauge's stdin, whole.
 * @returns {string | null}
 */
export default function readPayload(stdin) {
	const payload = parseJson(stdin);
	if (!isPlainObject(payload)) return null;

	if (!Object.hasOwn(payload, 'transcript_path')) return null;

	const path = payload.transcript_path;
	return typeof path === 'string' && path !== '' ? path : null;
}

/**
 * @param {string} text
 * @returns {unknown} The parsed value, or `undefined` when `text` is not JSON.
 */
function parseJson(text) {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}
