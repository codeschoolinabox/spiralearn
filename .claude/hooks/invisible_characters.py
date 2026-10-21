"""The invisible characters both tool hooks look for — their one owner.

README.md beside this file defines invisible character, decoded escape,
surviving form and position; governance-guard.py and governance-advisory.py
import this module inside their fail-open boundaries.
"""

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
    raise NotImplementedError("find_invisible: implemented after its slice")


def surviving_forms(code_point):
    r"""One line naming `code_point` and the forms that survive the tool layer.

    The line reads `U+XXXX NAME — bash $'<bytes>', perl \x{XXXX} (with -CS),
    JS/TS String.fromCodePoint(0xXXXX), Python chr(0xXXXX); in prose, U+XXXX`,
    where XXXX is the code point in at least four upper-case hex digits, NAME
    is `unicodedata.name`, or `UNNAMED` where it has none, and <bytes> is the
    code point's UTF-8 encoding written as `\xhh` per byte, in lower-case
    hex. Pure.
    """
    raise NotImplementedError("surviving_forms: implemented after its slice")
