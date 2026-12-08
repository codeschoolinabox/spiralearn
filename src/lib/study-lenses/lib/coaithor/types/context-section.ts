import type JsonValue from './json-value.js';

/**
 * One titled section of the caller's context: what the model should know that
 * the seed and the prompt do not say — the programming language's name, a level
 * the model may not know, the theme of a lesson.
 *
 * @remarks
 * coaithor renders each section under its title, in the order given, and never
 * reads inside it: a string is rendered as it is, any other value as JSON.
 */
type ContextSection = {
	readonly title: string;
	readonly content: string | JsonValue;
};

export default ContextSection;
