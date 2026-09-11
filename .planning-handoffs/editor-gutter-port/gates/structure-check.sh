#!/usr/bin/env bash
# B - structure-check <doc.md> [row-id-prefix]
#
# `_TEMPLATE.md § The structural-integrity check`, adapted to this campaign with
# exactly FOUR changes, each named in LEDGER.md § Gate order:
#   1. rowline() drops the backticks -- this ledger writes ids bare.
#   2. the banner arm anchors on `**PASS 1 - SEEDED` (not the blockquote form)
#      AND on `**PASS 2 - IN PROGRESS`.
#   3. the istemplate/hasreal branch is deleted -- this ledger is not cut from
#      the template and carries no `<lens>-NNN` specimens.
#   4. lslice is unchanged.
#
# ⚠ Its live-rows figure is NOT the row census. It is BLIND to a table broken by
# a blank line: over the ledger as committed at 2a9d9ea7 it REPORTED
# live-rows=28 buried-rows=0, exit 0, while four rows did not render. It is
# equally blind to an unescaped pipe inside a cell, which dropped a 60-row table
# to zero rendered rows with this check still green. A (render-check) owns the
# census and runs FIRST.
#
# Run from the repository root, on EVERY campaign document. The row and slice
# arms are LEDGER-ONLY and switch themselves off elsewhere.
set -u
LC_ALL=C; export LC_ALL
awk -v lens="${2:-}" '
  function scan_comment(   s, i) {
    s = $0
    while (1) {
      if (!incomment) { i = index(s, "<!--"); if (!i) return
                        incomment=1; cline=NR; s = substr(s, i+4) }
      else            { i = index(s, "-->");  if (!i) return
                        incomment=0;          s = substr(s, i+3) }
    }
  }
  function fence_line(   t, ch, k, info) {
    t = $0; sub(/^[ \t]{0,3}/, "", t); ch = substr(t,1,1)
    if (ch != "`" && ch != "~") return 0
    k = 0; while (substr(t, k+1, 1) == ch) k++
    if (k < 3) return 0
    info = substr(t, k+1)
    if (!open) {
      if (ch == "`" && index(info, "`") > 0) return 0
      open=1; ochar=ch; olen=k; oline=NR; return 1
    }
    if (ch == ochar && k >= olen && info ~ /^[ \t]*$/) { open=0; return 1 }
    return 0
  }
  { buried = (open || incomment)
    if (!incomment) { if (fence_line()) next }
    if (!open) scan_comment() }

  /^## Rows[ \t]*$/             { isledger=1; if (buried) bslice++; else lslice++ }
  /^## Close conditions[ \t]*$/ {             if (buried) bslice++; else lslice++ }
  /^\*\*PASS 1 — SEEDED/        { if (buried) bbanner++ }
  /^\*\*PASS 2 — (IN PROGRESS|CLOSED)/   { if (buried) bbanner++ }

  # CHANGE 1 -- bare ids. LITERAL PREFIX, never an interpolated regex: a prefix
  # of `.*` must not satisfy the STRUCT-ZERO-ROWS floor.
  function rowline(   p) {
    if (lens == "") return 0
    p = "| " lens "-"
    if (index($0, p) != 1) return 0
    return substr($0, length(p) + 1, 3) ~ /^[0-9][0-9][0-9]$/ }
  rowline() { if (buried) { brow++; if (!frow) frow = NR } else lrow++ }

  END {
    bad = 0
    if (open) {
      printf "FAIL STRUCT-FENCE-UNCLOSED: %d-%s fence opened at line %d is never closed\n",
             olen, (ochar=="`" ? "backtick" : "tilde"), oline; bad=1 }
    if (incomment) {
      printf "FAIL STRUCT-COMMENT-UNCLOSED: HTML comment opened at line %d is never closed\n",
             cline; bad=1 }

    if (!isledger) {
      printf "STRUCT-CENSUS doc=not-a-ledger unclosed-fence=%d unclosed-comment=%d -- row and slice arms N/A\n",
             (open?1:0), (incomment?1:0)
      exit bad }

    if (bslice)  { printf "FAIL STRUCT-BURIED-SLICE-HEADING: %d of `## Rows` / `## Close conditions` are buried\n", bslice; bad=1 }
    if (bbanner) { printf "FAIL STRUCT-BURIED-BANNER: a pass banner is buried\n"; bad=1 }
    if (brow)    { printf "FAIL STRUCT-BURIED-ROWS: %d `%s-NNN` row lines are buried, first at line %d\n", brow, lens, frow; bad=1 }
    if (lslice != 2) { printf "FAIL STRUCT-SLICE-BROKEN: %d live `## Rows`/`## Close conditions` headings, expected 2\n", lslice+0; bad=1 }

    if (lens == "") { printf "FAIL STRUCT-NO-PREFIX: this document is a ledger; pass its row-id prefix\n"; bad=1 }
    else if (lrow == 0) { printf "FAIL STRUCT-ZERO-ROWS: no live `%s-NNN` rows -- wrong prefix, or every row is buried\n", lens; bad=1 }

    printf "STRUCT-CENSUS lens=%s live-rows=%d buried-rows=%d buried-slice=%d buried-banner=%d unclosed-fence=%d unclosed-comment=%d -- live-rows is NOT the census; see A\n",
           lens, lrow+0, brow+0, bslice+0, bbanner+0, (open?1:0), (incomment?1:0)
    exit bad
  }' "$1"
