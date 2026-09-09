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

# CENSUS - reports; never a floor.
# Field layout after the id delimiter is consumed: 0 member, 1 disposition,
# 2 policy, 3 rationale, 4 evidence, 5 discharged-by, 6 the trailing empty.
my $open  = grep { my @c = cells($rec->{$_}); ($c[5] // '') =~ /\x{2b1c}/ } @$ord;
my $undec = grep { my @c = cells($rec->{$_}); ($c[1] // '') =~ /\x{2b1c}|undecided|\(proposed\)/ } @$ord;
printf "GATE-CENSUS ids=%d rows=%d c4=%d promoted=%d walked=%d (cross-check; the banner list is canonical) open=%d unadjudicated-disposition=%d\n",
  scalar(@all), scalar(@$ord), scalar(@$c4ord), scalar(@promoted),
  scalar(keys %marked), $open, $undec;
exit $bad;
