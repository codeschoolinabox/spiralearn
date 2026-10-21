"""The invisible characters both tool hooks look for — their one owner.

README.md beside this file defines invisible character, decoded escape,
surviving form and position; governance-guard.py and governance-advisory.py
import this module inside their fail-open boundaries.
"""


def find_invisible(text):
    """The positions of the invisible characters in `text`."""
    raise NotImplementedError("find_invisible: stated in its slice")
