#!/usr/bin/env perl
# C - pass2-gate <ledger.md> <row-id-prefix>
#
# SHAPE and adjudication census. Runs AFTER A (render-check) and B
# (structure-check). Its census is a REPORT; its FAILs are the floor.
#
# The core is UNWRAP-THEN-SPLIT on the id token: collapse all whitespace in a
# heading-resolved span, then split on `| <prefix>-NNN |`. That is simultaneously
# immune to prettier's cell padding, to prose word-wrapping, and to a table
# broken by a blank line -- the three shapes that have defeated five previous
# counting instruments on this ledger.
use strict; use warnings;
my ($L, $LENS) = @ARGV;
if (!defined $L)    { print "FAIL GATE-NO-DOC: pass a ledger path\n";     exit 1 }
if (!defined $LENS || !length $LENS) { print "FAIL GATE-NO-PREFIX: pass the row-id prefix\n"; exit 1 }
open my $fh, '<:encoding(UTF-8)', $L or die "FAIL GATE-UNREADABLE: $L\n";
my $src = do { local $/; <$fh> };

# FLOOR 1 - the spans must resolve BY HEADING before anything is believed.
my ($rows_raw) = $src =~ /^## Rows[ \t]*$(.*?)^### C4 seed/ms;
my ($c4_raw)   = $src =~ /^### C4 seed.*?$(.*?)^## Not rows/ms;
unless (defined $rows_raw && defined $c4_raw) {
  print "FAIL GATE-NO-SPAN: `## Rows` .. `### C4 seed` .. `## Not rows` did not resolve\n";
  exit 1;
}
my $bad = 0;
sub fail { print @_; $bad = 1 }

# UNWRAP.
my ($rows_s, $c4_s) = ($rows_raw, $c4_raw);
s/\s+/ /g for ($rows_s, $c4_s);

sub records {
  my ($s) = @_; my (%rec, @ord);
  my @p = split /\| ($LENS-\d{3}) \|/, $s; shift @p;
  while (@p) { my $i = shift @p; my $b = shift @p; $rec{$i} = $b; push @ord, $i }
  return (\%rec, \@ord);
}
my ($rec, $ord)     = records($rows_s);
my ($c4rec, $c4ord) = records($c4_s);
my @all = do { my %s; grep { !$s{$_}++ } sort ($src =~ /$LENS-\d{3}/g) };

# FLOOR 2 - the [ n -gt 0 ] floor, on both tables.
fail("FAIL GATE-ZERO-ROWS: no `$LENS-NNN` records under ## Rows -- wrong prefix or broken span\n") unless @$ord;
fail("FAIL GATE-ZERO-C4: no `$LENS-NNN` records under ### C4 seed\n") unless @$c4ord;

# Every id has at least one definitional record.
my %home; $home{$_}++ for (@$ord, @$c4ord);
fail("FAIL GATE-UNHOMED: $_ has no definitional record\n") for grep { !$home{$_} } @all;

# A promoted id lives in both tables and its C4 stub must say so.
my @promoted = grep { exists $c4rec->{$_} } @$ord;
for my $i (@promoted) {
  fail("FAIL GATE-PROMOTION-STUB: $i is promoted but its C4 stub lacks `-> promoted to ## Rows`\n")
    unless $c4rec->{$i} =~ /\x{2192} promoted to \#\# Rows/;
}

# C4-UNPROMOTED - the direction the promotion arm never checked. It asked "if an
# id is in BOTH tables, does the stub say so?" and never "did this C4 id reach
# ## Rows at all?", so four un-promoted rows sat live while the census printed
# `promoted=6 c4=10` and exited 0 for four commits [measured 2026-09-11, AR-5].
for my $i (@$c4ord) {
  next if exists $rec->{$i};
  fail("FAIL GATE-C4-UNPROMOTED: $i has no ## Rows record and no deferral marker\n")
    unless $c4rec->{$i} =~ /DEFERRED|not adjudicated/;
}

# STALE-CENSUS - the ledger's LIVE SELF-DESCRIPTION, checked against the ledger.
# No gate read prose, so a census block asserting `open=21` survived eleven
# commits while every body beneath it printed the climbing figure [AR-5,
# 2026-09-11].
# ⚠ SCOPED TO THE PASS BANNER ON PURPOSE. A ledger that records its own
# corrections necessarily quotes the wrong OLD numbers -- "it returned 30 of 31",
# "rows-table fell to 0" -- and a whole-file scan flags every one of them. The
# arm therefore reads only the banner's census paragraph, which is the one place
# the document asserts what is true NOW. History elsewhere is left alone.
{
  # ⛔ LINE-ANCHORED (/^…/ms). Unanchored, these re-bind onto § Gate order's own
  # prose ABOUT them -- the document quotes both anchor strings -- so a renamed
  # banner resolves to a paragraph with no figures in it and the arm passes
  # VACUOUSLY while ANCHOR-LOST stays quiet, because the anchor did resolve, just
  # onto the wrong subject. Measured 2026-09-11: with the banner renamed, a
  # planted wrong package count exited 0. A quoted anchor is not a lost anchor
  # and the guard cannot tell them apart -- so anchor the pattern instead.
  my ($banner_census) = $src =~ /^(\x{26a0}[^\n]*Walked is not closed.*?)\n\n/ms;
  # ⛔ AN ARM THAT CANNOT LOCATE ITS SUBJECT MUST SAY SO AND FAIL. A prose anchor
  # is exactly what prettier reflows away, and a silently-unanchored arm is
  # indistinguishable from a passing one -- the shape every one of this
  # campaign's nine instrument failures has taken [AR-5, 2026-09-11].
  fail("FAIL GATE-CENSUS-ANCHOR-LOST: the banner census paragraph did not resolve -- this arm is OFF\n")
    unless defined $banner_census;
  if (defined $banner_census) {
    # ⚠ `open` MUST be in this hash. An earlier revision matched `open=NN` in
    # the pattern and omitted the key, so `next unless exists` skipped every
    # hit and the arm was DEAD -- caught by planting a stale figure, which is
    # the direction a one-directional plant never reaches.
    my $open_now = grep { my @c = cells($rec->{$_}); ($c[5] // '') =~ /\x{2b1c}/ } @$ord;
    # `walked` belongs here too: the banner publishes a walked figure, and
    # omitting the key is the same shape as the `open` bug one field over.
    my $walked_now = grep { my @c = cells($rec->{$_}); ($c[1] // '') =~ /walked/ } @$ord;
    my %live = (ids => scalar(@all), rows => scalar(@$ord), c4 => scalar(@$c4ord),
                open => $open_now, walked => $walked_now);
    while ($banner_census =~ /\b(ids|rows|c4|open|walked)=(\d+)/g) {
      my ($k, $v) = ($1, $2);
      next unless exists $live{$k};
      fail("FAIL GATE-STALE-CENSUS: the pass banner says $k=$v, live census says $k=$live{$k}\n")
        if $v != $live{$k};
    }
    my ($claimed_rows) = $banner_census =~ /All (\d+)\s*\n?`## Rows` records/;
    $claimed_rows = $1 if !defined $claimed_rows && $banner_census =~ /All\s+(\d+)\s+.{0,12}Rows/s;
    fail("FAIL GATE-STALE-CENSUS: the pass banner says $claimed_rows rows, live census says " . scalar(@$ord) . "\n")
      if defined $claimed_rows && $claimed_rows != scalar(@$ord);
  }
}

# RAGGED - seven columns is six inner cells plus the trailing empty field.
sub cells { my @c = split /(?<!\\)\|/, $_[0], -1; return @c }
for my $i (@$ord) {
  my @c = cells($rec->{$i});
  fail("FAIL GATE-RAGGED: $i has " . scalar(@c) . " fields, expected 7\n") if @c != 7;
}

# ID SEQUENCE - whole-file, contiguous from 001. The `## Rows` table alone runs
# 001-017 then 028-031, so a position-indexed check over one table cannot work.
my $k = 0;
for my $i (@all) {
  $k++; my ($n) = $i =~ /(\d{3})$/;
  if ($n + 0 != $k) { fail("FAIL GATE-ID-GAP: gap or duplicate at position $k: $i\n"); last }
}

# NEXT FREE ID must agree with max+1.
my ($next) = $src =~ /Next free row id: (\d{3})/;
my ($max)  = @all ? ($all[-1] =~ /(\d{3})$/) : (0);
if (!defined $next)            { fail("FAIL GATE-NEXT-ID: no `Next free row id: NNN` line\n") }
elsif ($next + 0 != $max + 1)  { fail("FAIL GATE-NEXT-ID: banner says $next, max id is $max\n") }

# WALKED-LIST AGREEMENT. Two independently-authored renderings, cross-checked.
# This publishes no authoritative total: the banner list stays canonical and the
# arm REFUSES on disagreement. It is the only thing that catches a row marked
# walked whose banner edit was forgotten.
my ($banner) = $src =~ /WALKED SET.*?:\*\*(.*?)\n\n/s;
my %listed; $listed{$_} = 1 for (defined $banner ? ($banner =~ /$LENS-\d{3}/g) : ());
my %marked;
for my $i (@$ord) { my @c = cells($rec->{$i}); $marked{$i} = 1 if ($c[1] // '') =~ /walked/ }
fail("FAIL GATE-WALK-UNLISTED: $_ is marked walked in its row but is absent from the banner list\n")
  for grep { !$listed{$_} } sort keys %marked;
fail("FAIL GATE-WALK-UNMARKED: $_ is in the banner list but its disposition cell does not say walked\n")
  for grep { !$marked{$_} } sort keys %listed;

# PKG-COUNT - the banner's `pkg/` (N) pairs against the tree. This is the check
# that caught six unread test files by hand; mechanised so the next drift does
# not wait for an audit that happened to run. ⚠ It is a PROXY: a matching count
# certifies the files EXIST, never that they were read end-to-end -- the four
# packages whose counts already matched were shallow-walked too.
# ⚠ SCOPED TO THE `**PASS 2` PARAGRAPH, for the same reason as STALE-CENSUS: the
# paragraph below it deliberately quotes the two counts that WERE wrong.
{
  my ($banner) = $src =~ /^(\*\*PASS 2 \x{2014} (?:IN PROGRESS|CLOSED).*?)\n\n/ms;
  fail("FAIL GATE-PKG-ANCHOR-LOST: the `**PASS 2` paragraph did not resolve -- this arm is OFF\n")
    unless defined $banner;
  if (defined $banner) {
    my $Q = 'src/lib/study-lenses--deprecated-architecture';
    my %pkg = map { $_ => 1 } qw(lib/linting lib/formatting-editor lib/completing
                                 lib/documenting orchestrate/lib/editing
                                 orchestrate/lib/error-interpreting);
    while ($banner =~ /`(lib\/[a-z-]+|orchestrate\/lib\/[a-z-]+)\/`\s*\(\*{0,2}(\d+)\*{0,2}\)/g) {
      my ($name, $claimed) = ($1, $2);
      next unless $pkg{$name};
      my @f = `find $Q/$name -type f 2>/dev/null`;
      my $actual = scalar @f;
      # The `[ "$n" -gt 0 ]` floor SPEC § Every lister carries a floor already
      # requires: "exit 1 when it matches nothing, and refuse when any cited
      # quarry file does not resolve." An earlier form suppressed the check when
      # find returned nothing -- exiting 0 in precisely the case the floor exists
      # for [AR-5, 2026-09-11].
      fail("FAIL GATE-PKG-UNRESOLVED: $name resolves to 0 files in the tree\n") unless $actual;
      fail("FAIL GATE-PKG-COUNT: banner says $name has $claimed files, tree has $actual\n")
        if $actual != $claimed;
    }
  }
}

# CENSUS - reports; never a floor.
# Field layout after the id delimiter is consumed: 0 member, 1 disposition,
# 2 policy, 3 rationale, 4 evidence, 5 discharged-by, 6 the trailing empty.
my $open  = grep { my @c = cells($rec->{$_}); ($c[5] // '') =~ /\x{2b1c}/ } @$ord;
my $undec = grep { my @c = cells($rec->{$_}); ($c[1] // '') =~ /\x{2b1c}|undecided|\(proposed\)/ } @$ord;
printf "GATE-CENSUS ids=%d rows=%d c4=%d promoted=%d walked=%d (cross-check; the banner list is canonical) open=%d unadjudicated-disposition=%d\n",
  scalar(@all), scalar(@$ord), scalar(@$c4ord), scalar(@promoted),
  scalar(keys %marked), $open, $undec;
exit $bad;
