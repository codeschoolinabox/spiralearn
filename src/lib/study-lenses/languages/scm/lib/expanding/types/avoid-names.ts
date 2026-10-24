/**
 * Names a fresh name must not take: every leaf the input wrote.
 *
 * @remarks
 * A frozen null-prototype record, never a `Set`, so a leaf spelling an
 * `Object.prototype` member is a miss and the value freezes for real.
 */
type AvoidNames = Readonly<Record<string, true | undefined>>;

export default AvoidNames;
