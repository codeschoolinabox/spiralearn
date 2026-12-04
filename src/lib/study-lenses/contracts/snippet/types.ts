/**
 * The snippet kind's contract: a program as written, the two ids every
 * snippet carries, and the id of a language. README.md carries the domain
 * model and the glossary.
 *
 * This file imports nothing. A language's own snippet fields live in that
 * language's folder under `embodiments/`, as an intersection with
 * {@link Snippet}.
 */

/**
 * A file extension, without its dot: `txt`, `md`, `scm`, `js`, `py`, `hy`. It
 * names a notation — one way a program is written — of each language whose
 * modules declare it. A string, because the set
 * is open: an embodiment module declares the extensions it reads, and no
 * contract lists them.
 */
export type FileExtension = string;

/**
 * The id of a language, named in full: a programming language — `python`,
 * `scheme` — or a markup language — `markdown`. A string, because the set of
 * languages is open: a language joins by adding its directory, and no contract
 * lists them.
 */
export type LanguageId = string;

/**
 * The id of a human language: a BCP 47 tag — `en`, `fr`, `ar`, `pt-BR`.
 * English, `en`, is canonical and always supported.
 *
 * @remarks
 * The tag form is provisional: the ids must equal the keys of the translation
 * indexes the orchestrator fetches, and those keys decide the final form.
 */
export type HumanLanguageId = string;

/**
 * A program as written: what every language's snippet has.
 *
 * @remarks
 * `source` is the stored form — the code as its author wrote it, in the human
 * language `hl` names, never pre-translated. `extension` names the notation
 * the program is written in and `hl` the human language its keywords and
 * builtins are written in; both are required, since nothing downstream
 * guesses either. Which language the program is in follows from an
 * embodiment module that builds it. `title` is the name the
 * snippet goes by in a list of snippets.
 *
 * A level is not a field: the level a learner holds a program to belongs to
 * the session, never to the program.
 *
 * A language that defines fields of its own declares its snippet type as an
 * intersection — `Snippet & { readonly sourceType: 'script' | 'module' }` —
 * in its folder under `embodiments/` (`embodiments/<language>/types/`); a
 * language that needs none uses this type as it is.
 * Either way a language's snippet is assignable here, so whatever handles a
 * snippet without knowing its language takes this type.
 */
export type Snippet = {
	readonly source: string;
	readonly extension: FileExtension;
	readonly hl: HumanLanguageId;
	readonly title?: string;
};
