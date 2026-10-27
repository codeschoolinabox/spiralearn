/**
 * Why a form passed through unexpanded.
 *
 * @remarks
 * `unknown-keyword` — headed by a keyword this module does not expand.
 * `malformed` — a known form whose shape does not match its rule (`(let x)`),
 * a `.` where no dotted tail may stand, or an unquote outside any quasiquote.
 */
type FlagReason = 'unknown-keyword' | 'malformed';

export default FlagReason;
