import { describe, expect, it } from 'vitest';

import scan from '../scan.js';

describe('scan', () => {
	describe('zero — nothing to tokenize', () => {
		it('empty source → no tokens', () => {
			expect(scan('').tokens).toEqual([]);
		});

		it('empty source → no failures', () => {
			expect(scan('').failures).toEqual([]);
		});

		it('whitespace only → no tokens', () => {
			expect(scan('  \n\t ').tokens).toEqual([]);
		});

		it('line comment only → no tokens', () => {
			expect(scan('; a note').tokens).toEqual([]);
		});

		it('block comment only → no tokens', () => {
			expect(scan('#| a note |#').tokens).toEqual([]);
		});
	});

	describe('one — a single token of each kind', () => {
		it.each([
			['foo', 'symbol'],
			['42', 'integer'],
			['4.2', 'decimal'],
			['"hi"', 'string'],
			['#t', 'boolean'],
			['(', 'open'],
			[')', 'close'],
			['[', 'open'],
			[']', 'close'],
			['.', 'dot'],
			["'", 'abbreviation'],
			['#;', 'datum-comment'],
		])('%s → one token of kind %s', (source, kind) => {
			expect(scan(source).tokens[0]?.kind).toBe(kind);
		});

		it.each([
			['foo'],
			['42'],
			['4.2'],
			['"hi"'],
			['#t'],
			['('],
			[')'],
			['['],
			[']'],
			['.'],
			["'"],
			['#;'],
		])('%s → exactly one token, never two', (source) => {
			expect(scan(source).tokens).toHaveLength(1);
		});

		it.each([
			['foo'],
			['42'],
			['4.2'],
			['"hi"'],
			['#t'],
			['('],
			[')'],
			['['],
			[']'],
			['.'],
			["'"],
			['#;'],
		])('%s → no failures', (source) => {
			expect(scan(source).failures).toEqual([]);
		});
	});

	describe('many — several tokens in one source', () => {
		it('three atoms → three tokens', () => {
			expect(scan('a b c').tokens).toHaveLength(3);
		});

		it('a parenthesised form → five tokens', () => {
			expect(scan('(+ 1 2)').tokens).toHaveLength(5);
		});

		it('two forms → both are tokenized', () => {
			expect(scan('(a) (b)').tokens).toHaveLength(6);
		});

		it('every token keeps its kind across the repetition', () => {
			expect(scan('(a) (b)').tokens.map((token) => token.kind)).toEqual([
				'open',
				'symbol',
				'close',
				'open',
				'symbol',
				'close',
			]);
		});

		it('trailing whitespace adds no phantom token', () => {
			expect(scan('a ').tokens).toHaveLength(1);
		});

		it('tokens arrive in source order', () => {
			expect(scan('a b').tokens.map((token) => token.lexeme)).toEqual([
				'a',
				'b',
			]);
		});
	});

	describe('spans — every token carries where it was', () => {
		it('a lone symbol starts at zero', () => {
			expect(scan('foo').tokens[0]?.span.start).toBe(0);
		});

		it('a lone symbol ends past its last character', () => {
			expect(scan('foo').tokens[0]?.span.end).toBe(3);
		});

		it('a second token starts after the whitespace', () => {
			expect(scan('a bb').tokens[1]?.span.start).toBe(2);
		});

		// An offset is a UTF-16 CODE UNIT, so an astral character occupies two
		// of them [read: README.md § Ubiquitous language — Offset]. The only
		// thing holding that promise up is that this file indexes the raw
		// string; `Array.from` or `for…of` would iterate CODE POINTS and
		// quietly halve these numbers. Nothing downstream would notice —
		// building reads no characters — so the guard has to live here.
		it('an astral character occupies two offsets', () => {
			expect(scan('a\u{1F600}b c').tokens[0]?.span.end).toBe(4);
		});

		it('a token after an astral character starts past both its units', () => {
			expect(scan('a\u{1F600}b c').tokens[1]?.span.start).toBe(5);
		});

		it('a span is half-open', () => {
			expect(scan('a bb').tokens[1]?.span.end).toBe(4);
		});

		it('line is one-based on the first line', () => {
			expect(scan('foo').tokens[0]?.span.startPosition.line).toBe(1);
		});

		it('column is zero-based at the start of a line', () => {
			expect(scan('foo').tokens[0]?.span.startPosition.column).toBe(0);
		});

		it('a column past the start of a line is measured', () => {
			expect(scan('a bb').tokens[1]?.span.startPosition.column).toBe(2);
		});

		it('a token after a newline is on line two', () => {
			expect(scan('a\nb').tokens[1]?.span.startPosition.line).toBe(2);
		});

		it('a CRLF pair ends one line, not two', () => {
			expect(scan('a\r\nb').tokens[1]?.span.startPosition.line).toBe(2);
		});

		it('a lone carriage return does not end a line', () => {
			expect(scan('a\rb').tokens[1]?.span.startPosition.line).toBe(1);
		});

		it('a token after a newline is at column zero', () => {
			expect(scan('a\nb').tokens[1]?.span.startPosition.column).toBe(0);
		});

		it('the end position is carried as well as the start', () => {
			expect(scan('a\nbb').tokens[1]?.span.endPosition.column).toBe(2);
		});

		it('a multi-line string spans to its closing line', () => {
			expect(scan('"a\nb"').tokens[0]?.span.endPosition.line).toBe(2);
		});

		it('a newline inside a comment is counted', () => {
			expect(scan('; note\nfoo').tokens[0]?.span.startPosition.line).toBe(2);
		});

		it('a token after a multi-line token continues the count', () => {
			expect(scan('"a\nb" c').tokens[1]?.span.startPosition.line).toBe(2);
		});
	});

	describe('lexemes — what a factory will receive', () => {
		it('a symbol lexeme is its verbatim text', () => {
			expect(scan('set!').tokens[0]?.lexeme).toBe('set!');
		});

		it('an integer lexeme is verbatim, sign included', () => {
			expect(scan('+5').tokens[0]?.lexeme).toBe('+5');
		});

		it('a decimal lexeme is verbatim, exponent included', () => {
			expect(scan('1.5e-3').tokens[0]?.lexeme).toBe('1.5e-3');
		});

		it('a boolean lexeme is verbatim', () => {
			expect(scan('#f').tokens[0]?.lexeme).toBe('#f');
		});

		it('a string lexeme is decoded, without its quotes', () => {
			expect(scan('"hi"').tokens[0]?.lexeme).toBe('hi');
		});

		it('a string lexeme has its escapes resolved', () => {
			expect(scan(String.raw`"a\nb"`).tokens[0]?.lexeme).toBe('a\nb');
		});

		it('an escaped quote does not end the string', () => {
			expect(scan(String.raw`"a\"b"`).tokens[0]?.lexeme).toBe('a"b');
		});

		it('an open delimiter carries which bracket it was', () => {
			expect(scan('[').tokens[0]?.lexeme).toBe('[');
		});

		it('an abbreviation carries which prefix it was', () => {
			expect(scan(',@').tokens[0]?.lexeme).toBe(',@');
		});
	});

	describe('boundaries — where a token ends', () => {
		it.each([
			['a(', 2],
			['a)', 2],
			['a[', 2],
			['a]', 2],
			['a"b"', 2],
			['a;b', 1],
			['a|', 1],
			['a b', 2],
		])(
			'%s → %i token(s), because the second character terminates',
			(source, count) => {
				expect(scan(source).tokens).toHaveLength(count);
			},
		);

		it('a bar at a token start is one failure', () => {
			expect(scan('a|').failures).toHaveLength(1);
		});

		it('a bar at a token start names its cause', () => {
			expect(scan('a|').failures[0]?.cause).toBe('unreadable-token');
		});

		it('the scan resumes after a refused bar', () => {
			expect(scan('a|b').tokens.map((token) => token.lexeme)).toEqual([
				'a',
				'b',
			]);
		});

		it('a close delimiter after a symbol is a close', () => {
			expect(scan('a)').tokens[1]?.kind).toBe('close');
		});

		it('a string after a symbol is a string', () => {
			expect(scan('a"b"').tokens[1]?.kind).toBe('string');
		});

		it.each([['a\fb'], ['a\vb']])(
			'%j is two tokens — a form feed and a vertical tab are atmosphere',
			(source) => {
				expect(scan(source).tokens).toHaveLength(2);
			},
		);

		it('a hash does not terminate a symbol either', () => {
			expect(scan('a#b').tokens).toHaveLength(1);
		});

		it('a#b is one symbol', () => {
			expect(scan('a#b').tokens[0]?.lexeme).toBe('a#b');
		});

		it('an apostrophe does not terminate a symbol', () => {
			expect(scan("a'b").tokens).toHaveLength(1);
		});

		it("a'b is one symbol", () => {
			expect(scan("a'b").tokens[0]?.lexeme).toBe("a'b");
		});

		it('a leading apostrophe is its own abbreviation token', () => {
			expect(scan("'a").tokens).toHaveLength(2);
		});
	});

	describe('boundaries — the four abbreviations', () => {
		it.each([["'"], ['`'], [','], [',@']])(
			'%j is an abbreviation',
			(source) => {
				expect(scan(source).tokens[0]?.kind).toBe('abbreviation');
			},
		);

		it.each([["'"], ['`'], [','], [',@']])(
			'%j is exactly one token',
			(source) => {
				expect(scan(source).tokens).toHaveLength(1);
			},
		);

		it.each([["'a"], ['`a'], [',a'], [',@a']])(
			'%j is a prefix and an operand',
			(source) => {
				expect(scan(source).tokens).toHaveLength(2);
			},
		);

		it.each([
			["'a", "'"],
			['`a', '`'],
			[',a', ','],
			[',@a', ',@'],
		])('%j takes %j as its prefix', (source, lexeme) => {
			expect(scan(source).tokens[0]?.lexeme).toBe(lexeme);
		});

		it('an unquote-splice is two characters wide', () => {
			expect(scan(',@a').tokens[1]?.span.start).toBe(2);
		});

		it('a bare unquote is one character wide', () => {
			expect(scan(',a').tokens[1]?.span.start).toBe(1);
		});

		it('a space between the comma and the at-sign takes only the comma', () => {
			expect(scan(', @a').tokens[0]?.lexeme).toBe(',');
		});

		it('an at-sign away from a comma is an ordinary symbol character', () => {
			expect(scan('@a').tokens[0]?.kind).toBe('symbol');
		});

		it.each([['a`b'], ['a,b'], ['a,@b']])(
			'%j is one symbol — a prefix mid-word does not terminate',
			(source) => {
				expect(scan(source).tokens).toHaveLength(1);
			},
		);

		it.each([["'"], ['`'], [','], [',@'], ['`(a ,b ,@c)']])(
			'%j scans without a failure',
			(source) => {
				expect(scan(source).failures).toEqual([]);
			},
		);

		it('a quasiquoted list scans to its full token count', () => {
			expect(scan('`(a ,b ,@c)').tokens).toHaveLength(8);
		});
	});

	describe('boundaries — numbers and symbols that look alike', () => {
		it.each([
			['+5', 'integer'],
			['-7', 'integer'],
			['.5', 'decimal'],
			['5.', 'decimal'],
			['-.5', 'decimal'],
			['+.5', 'decimal'],
			['1e5', 'decimal'],
			['1e-5', 'decimal'],
			['.5e2', 'decimal'],
			['1.5e-3', 'decimal'],
			['...', 'symbol'],
			['+', 'symbol'],
			['-', 'symbol'],
			['->list', 'symbol'],
			['list2', 'symbol'],
		])('%s → %s', (source, kind) => {
			expect(scan(source).tokens[0]?.kind).toBe(kind);
		});

		it('a bare dot is a dot, not a symbol', () => {
			expect(scan('.').tokens[0]?.kind).toBe('dot');
		});

		it('symbols are case-sensitive', () => {
			expect(scan('Foo').tokens[0]?.lexeme).toBe('Foo');
		});
	});

	describe('boundaries — hash dispatch', () => {
		it.each([['#t'], ['#f']])('%s is a boolean token', (source) => {
			expect(scan(source).tokens[0]?.kind).toBe('boolean');
		});

		it('#; is a datum-comment marker', () => {
			expect(scan('#;').tokens[0]?.kind).toBe('datum-comment');
		});

		it.each([['#x1F'], [String.raw`#\a`], ['#true'], ['#e1'], ['#z']])(
			'%s is one unreadable token',
			(source) => {
				expect(scan(source).failures).toHaveLength(1);
			},
		);

		it('an unreadable hash token runs to the next terminator', () => {
			expect(scan('#x1F').failures[0]?.span.end).toBe(4);
		});

		it('a bare hash at the end of the source is one failure', () => {
			expect(scan('#').failures).toHaveLength(1);
		});

		it('a bare hash at the end of the source spans one character', () => {
			expect(scan('#').failures[0]?.span.end).toBe(1);
		});

		it('a bare hash at the end of the source yields no token', () => {
			expect(scan('#').tokens).toEqual([]);
		});

		it('a hash run stops at a terminator partway through', () => {
			expect(scan('#ab(').failures[0]?.span.end).toBe(3);
		});

		it('#( leaves the paren as its own token, because ( terminates', () => {
			expect(scan('#(1)').tokens[0]?.kind).toBe('open');
		});
	});

	describe('comments — consumed, leaving nothing', () => {
		it('a line comment ends at its newline', () => {
			expect(scan('; note\nfoo').tokens).toHaveLength(1);
		});

		it('a form after a line comment is tokenized', () => {
			expect(scan('; note\nfoo').tokens[0]?.lexeme).toBe('foo');
		});

		it('a line comment produces no failure', () => {
			expect(scan('; note\nfoo').failures).toEqual([]);
		});

		it('a block comment leaves nothing behind', () => {
			expect(scan('#| a (b "c |# foo').tokens).toHaveLength(1);
		});

		it('a block comment does not lex its own prose as code', () => {
			expect(scan('#| a (b "c |# foo').failures).toEqual([]);
		});

		it('block comments nest', () => {
			expect(scan('#| a #| b |# c |# foo').tokens).toHaveLength(1);
		});

		it('block comments nest more than two deep', () => {
			expect(scan('#| a #| b #| c |# d |# e |# foo').tokens).toHaveLength(1);
		});

		it('a token after a block comment keeps its true offset', () => {
			expect(scan('#|x|# a').tokens[0]?.span.start).toBe(6);
		});

		it('a comment inside a list disturbs nothing around it', () => {
			expect(scan('(a ; note\n b)').tokens).toHaveLength(4);
		});

		it('a datum comment marker survives scanning', () => {
			expect(scan('#;a').tokens).toHaveLength(2);
		});
	});

	describe('exceptions — strings', () => {
		it('an empty string literal is one token', () => {
			expect(scan('""').tokens).toHaveLength(1);
		});

		it('an empty string literal has an empty lexeme', () => {
			expect(scan('""').tokens[0]?.lexeme).toBe('');
		});

		it('a bare quote at the end of the source is one failure', () => {
			expect(scan('"').failures).toHaveLength(1);
		});

		it('an unterminated string is one failure', () => {
			expect(scan('"foo').failures).toHaveLength(1);
		});

		it('an unterminated string names its cause', () => {
			expect(scan('"foo').failures[0]?.cause).toBe('unterminated-string');
		});

		it('an unterminated string spans to the end of the source', () => {
			expect(scan('"foo').failures[0]?.span.end).toBe(4);
		});

		it('an unterminated string spans from its opening quote', () => {
			expect(scan('"foo').failures[0]?.span.start).toBe(0);
		});

		it('a bad escape inside an unterminated string is also reported', () => {
			expect(scan(String.raw`"a\qb`).failures).toHaveLength(2);
		});

		it('both failures arrive in source order', () => {
			expect(
				scan(String.raw`"a\qb`).failures.map((failure) => failure.cause),
			).toEqual(['unterminated-string', 'invalid-escape']);
		});

		it('an open delimiter inside an unterminated string is string content', () => {
			expect(scan('"foo (bar').tokens).toHaveLength(0);
		});

		it('an unterminated string produces no structural failure', () => {
			expect(scan('"foo (bar').failures).toHaveLength(1);
		});

		it.each([
			[String.raw`"a\ab"`],
			[String.raw`"a\bb"`],
			[String.raw`"a\tb"`],
			[String.raw`"a\nb"`],
			[String.raw`"a\rb"`],
			[String.raw`"a\"b"`],
			[String.raw`"a\\b"`],
		])('%s decodes without complaint', (source) => {
			expect(scan(source).failures).toEqual([]);
		});

		it.each([
			[String.raw`"a\ab"`, 'a\u0007b'],
			[String.raw`"a\bb"`, 'a\u0008b'],
			[String.raw`"a\tb"`, 'a\tb'],
			[String.raw`"a\nb"`, 'a\nb'],
			[String.raw`"a\rb"`, 'a\rb'],
			[String.raw`"a\"b"`, 'a"b'],
			[String.raw`"a\\b"`, String.raw`a\b`],
		])('%s decodes to the character it names', (source, decoded) => {
			expect(scan(source).tokens[0]?.lexeme).toBe(decoded);
		});

		it('an escaped backslash does not swallow the closing quote', () => {
			expect(scan(String.raw`"a\\"`).tokens[0]?.lexeme).toBe('a\\');
		});

		it('comment syntax inside a string is content, not syntax', () => {
			expect(scan('"#| not |#" a').tokens).toHaveLength(2);
		});

		it('comment syntax inside a string produces no failure', () => {
			expect(scan('"#| not |#" a').failures).toEqual([]);
		});

		it('an unrecognised escape names its cause', () => {
			expect(scan(String.raw`"a\qb"`).failures[0]?.cause).toBe(
				'invalid-escape',
			);
		});

		it('an unrecognised escape is exactly one failure', () => {
			expect(scan(String.raw`"a\qb"`).failures).toHaveLength(1);
		});

		it('an unrecognised escape points at the escape, not the token', () => {
			expect(scan(String.raw`"a\qb"`).failures[0]?.span.start).toBe(2);
		});

		it('an unrecognised escape spans its two characters', () => {
			expect(scan(String.raw`"a\qb"`).failures[0]?.span.end).toBe(4);
		});

		it('two bad escapes in one string are two failures', () => {
			expect(scan(String.raw`"a\qb\zc"`).failures).toHaveLength(2);
		});

		it('the second bad escape points at itself', () => {
			expect(scan(String.raw`"a\qb\zc"`).failures[1]?.span.start).toBe(5);
		});

		it('the scan resumes after a string that carried a fault', () => {
			expect(scan(String.raw`"a\qb" c`).tokens).toHaveLength(2);
		});

		it('the token after a faulted string is the next real one', () => {
			expect(scan(String.raw`"a\qb" c`).tokens[1]?.lexeme).toBe('c');
		});

		it('an unrecognised escape does not end the string token', () => {
			expect(scan(String.raw`"a\qb"`).tokens).toHaveLength(1);
		});

		it('an unrecognised escape is taken literally', () => {
			expect(scan(String.raw`"a\qb"`).tokens[0]?.lexeme).toBe('aqb');
		});
	});

	describe('exceptions — comments and unreadable tokens', () => {
		it('an unterminated comment after a token spans from the comment', () => {
			expect(scan('foo #| bar').failures[0]?.span.start).toBe(4);
		});

		it('a token before an unterminated comment still survives', () => {
			expect(scan('foo #| bar').tokens[0]?.lexeme).toBe('foo');
		});

		it('an unterminated block comment names its cause', () => {
			expect(scan('#| a note').failures[0]?.cause).toBe(
				'unterminated-block-comment',
			);
		});

		it('an unterminated block comment is exactly one failure', () => {
			expect(scan('#| a note').failures).toHaveLength(1);
		});

		it('an unterminated block comment yields no token', () => {
			expect(scan('#| a note').tokens).toEqual([]);
		});

		it('an unterminated block comment spans from its opener', () => {
			expect(scan('#| a note').failures[0]?.span.start).toBe(0);
		});

		it('an unterminated block comment spans to the end of the source', () => {
			expect(scan('#| a note').failures[0]?.span.end).toBe(9);
		});

		it('an unterminated nested block comment is one failure', () => {
			expect(scan('#| a #| b |#').failures).toHaveLength(1);
		});

		it('two unclosed levels are still one failure', () => {
			expect(scan('#| a #| b').failures).toHaveLength(1);
		});

		it('two unclosed levels name the same cause', () => {
			expect(scan('#| a #| b').failures[0]?.cause).toBe(
				'unterminated-block-comment',
			);
		});

		it.each([['1.2.3'], ['1e'], ['1+'], ['5e+']])(
			'%s is an unreadable token',
			(source) => {
				expect(scan(source).failures[0]?.cause).toBe('unreadable-token');
			},
		);

		it.each([['1.2.3'], ['1e'], ['1+'], ['5e+']])(
			'%s is exactly one failure',
			(source) => {
				expect(scan(source).failures).toHaveLength(1);
			},
		);

		it.each([['1.2.3'], ['1e'], ['1+'], ['5e+']])(
			'%s yields no token',
			(source) => {
				expect(scan(source).tokens).toEqual([]);
			},
		);

		it('the scan resumes after a number-shaped refusal', () => {
			expect(scan('1.2.3 foo').tokens).toHaveLength(1);
		});

		it('the token after a number-shaped refusal is the next real one', () => {
			expect(scan('1.2.3 foo').tokens[0]?.lexeme).toBe('foo');
		});

		it('a trailing bar refuses over exactly one character', () => {
			expect(scan('a|').failures[0]?.span.end).toBe(2);
		});

		it('a bar refuses alone, leaving its neighbours as symbols', () => {
			expect(scan('|foo bar|').tokens).toHaveLength(2);
		});

		it('bar notation refuses rather than lexing as two symbols', () => {
			expect(scan('|foo bar|').failures).toHaveLength(2);
		});

		it('each bar of a bar-notation symbol is unreadable', () => {
			expect(
				scan('|foo bar|').failures.map((failure) => failure.cause),
			).toEqual(['unreadable-token', 'unreadable-token']);
		});

		it('#( refuses the hash alone', () => {
			expect(scan('#(1)').failures[0]?.cause).toBe('unreadable-token');
		});

		it('#( refuses only the hash, spanning one character', () => {
			expect(scan('#(1)').failures[0]?.span.end).toBe(1);
		});
	});

	describe('exceptions — the scan never stops early', () => {
		it('a form after a lexical fault is still tokenized', () => {
			expect(scan('#x1F foo').tokens[0]?.lexeme).toBe('foo');
		});

		it('two unreadable tokens are two failures', () => {
			expect(scan('#x1F #x2F').failures).toHaveLength(2);
		});

		it('the cursor advances past a refusal, so the next span is right', () => {
			expect(
				scan('#x1F #x2F').failures.map((failure) => failure.span.start),
			).toEqual([0, 5]);
		});

		it('scanning reports no structural failure of any kind', () => {
			expect(scan(')))').failures).toEqual([]);
		});

		it('a close swallowed by a string is one failure at this stage', () => {
			expect(scan('(foo "bar)').failures).toHaveLength(1);
		});

		it('the tokens before a swallowing string still surface', () => {
			expect(scan('(foo "bar)').tokens).toHaveLength(2);
		});

		it('an unbalanced source still yields its close tokens', () => {
			expect(scan(')))').tokens).toHaveLength(3);
		});
	});

	describe('interfaces — the call itself', () => {
		it.each([[42], [null], [undefined], [{}], [['a', ' ', 'b']]])(
			'a non-string source (%p) throws a TypeError',
			(source) => {
				expect(() => scan(source as unknown as string)).toThrow(TypeError);
			},
		);

		it('the same source twice gives the same tokens', () => {
			expect(scan('(a b)').tokens).toEqual(scan('(a b)').tokens);
		});
	});

	describe('simple — a realistic snippet', () => {
		it('a definition tokenizes without failures', () => {
			expect(scan('(define (square x) (* x x))').failures).toEqual([]);
		});

		it('a definition yields every delimiter and atom', () => {
			expect(scan('(define (square x) (* x x))').tokens).toHaveLength(12);
		});
	});
});
