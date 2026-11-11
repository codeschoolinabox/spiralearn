"""The invisible characters both tool hooks look for — their one owner.

README.md beside this file defines invisible character, decoded escape,
surviving form and position; governance-guard.py and governance-advisory.py
import this module inside their fail-open boundaries.
"""

import unicodedata

ZERO_WIDTH_JOINER = 0x200D
VARIATION_SELECTOR_16 = 0xFE0F
EMOJI_CATEGORIES = {"So", "Sm", "Sk"}

# S4b-R256: the bidi controls, the zero-width characters, the separators.
INVISIBLE_CODE_POINTS = frozenset(
    {
        0x061C,
        0x200E,
        0x200F,
        0x202A,
        0x202B,
        0x202C,
        0x202D,
        0x202E,
        0x2066,
        0x2067,
        0x2068,
        0x2069,
        0x200B,
        0x200C,
        0x200D,
        0x2060,
        0xFEFF,
        0x2028,
        0x2029,
    }
)


def find_invisible(text):
    """The positions of the invisible characters in `text`, in text order.

    Returns a list of (line, column, code_point) tuples. `line` counts from 1
    and advances only at a line feed (0x0A) — never at U+2028, U+2029 or a
    carriage return. `column` counts from 1, in code points, from the
    character after the last line feed. A code point is invisible when it is
    in INVISIBLE_CODE_POINTS, except a U+200D inside an emoji ZWJ sequence
    (S4b-R260): the code point just before it and the one just after it each
    have Unicode general category So, Sm or Sk, or are U+FE0F. A U+200D first
    or last in `text`, or beside any other code point, is invisible. Pure;
    returns [] for a text holding none.
    """
    positions = []
    line, column = 1, 0
    for index, character in enumerate(text):
        if character == "\n":
            line, column = line + 1, 0
            continue
        column += 1
        code_point = ord(character)
        if code_point not in INVISIBLE_CODE_POINTS:
            continue
        if code_point == ZERO_WIDTH_JOINER and inside_emoji(text, index):
            continue
        positions.append((line, column, code_point))
    return positions


def inside_emoji(text, index):
    """Whether the U+200D at `index` has an emoji-like neighbour each side."""
    if index == 0 or index == len(text) - 1:
        return False
    return is_emoji_like(text[index - 1]) and is_emoji_like(text[index + 1])


def is_emoji_like(character):
    return (
        ord(character) == VARIATION_SELECTOR_16
        or unicodedata.category(character) in EMOJI_CATEGORIES
    )


def surviving_forms(code_point):
    r"""One line naming `code_point` and the forms that survive the tool layer.

    The line reads `U+XXXX NAME — bash $'<bytes>', perl \x{XXXX} (with -CS),
    JS/TS String.fromCodePoint(0xXXXX), Python chr(0xXXXX); in prose, U+XXXX`,
    where XXXX is the code point in at least four upper-case hex digits, NAME
    is `unicodedata.name`, or `UNNAMED` where it has none, and <bytes> is the
    code point's UTF-8 encoding written as `\xhh` per byte, in lower-case
    hex. Pure.
    """
    hexed = f"{code_point:04X}"
    name = unicodedata.name(chr(code_point), "UNNAMED")
    backslash = chr(0x5C)
    escaped = "".join(
        f"{backslash}x{byte:02x}" for byte in chr(code_point).encode("utf-8")
    )
    return (
        f"U+{hexed} {name} — bash $'{escaped}', perl {backslash}x{{{hexed}}} "
        f"(with -CS), JS/TS String.fromCodePoint(0x{hexed}), Python "
        f"chr(0x{hexed}); in prose, U+{hexed}"
    )
