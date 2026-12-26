#!/bin/sh
# Browser tests. Usage: sh tools/play/run.sh [width] [height]
# About two minutes: every screen and card, the game with the real server, and one stage of each kind of company.
# With FULL=1 it also plays four whole companies through every button: a win, a dead drug, going broke and Theranope. About 7 minutes.
# Pictures go to $OUT (/tmp/biovibe-shots). Many at once: python3 tools/play/sheet.py '/tmp/biovibe-shots/*.png' /tmp/all.png 8 195 400
cd "$(dirname "$0")" && w="${1:-390}" h="${2:-800}" bad=0
wait_all() { for p in $pids; do wait "$p" || bad=1; done; pids=""; }
node states.js "$w" "$h" & pids="$!"; node online.js "$w" "$h" & pids="$pids $!"; node office.js "$w" "$h" & pids="$pids $!"; wait_all
node hiring.js "$w" "$h" & pids="$!"; node late.js "$w" "$h" & pids="$pids $!"; wait_all; node helpers.js "$w" "$h" & pids="$!"; node news.js "$w" "$h" & pids="$pids $!"; wait_all; node back.js "$w" "$h" & pids="$!"; node big.js "$w" "$h" & pids="$pids $!"; node raise.js "$w" "$h" & pids="$pids $!"; node naming.js "$w" "$h" & pids="$pids $!"; wait_all; node equity.js "$w" "$h" & pids="$!"; wait_all
node park.js "$w" "$h" & pids="$!"; node visit.js "$w" "$h" & pids="$pids $!"; node tools.js "$w" "$h" & pids="$pids $!"; wait_all
for n in 2 4 6 8; do FROM=$n PICS=0 SECS=100 node play.js win "$w" "$h" & pids="$pids $!"; done; wait_all
if [ -n "$FULL" ]; then for k in win dead broke theranope; do PICS=0 SECS=900 node play.js $k "$w" "$h" & pids="$pids $!"; done; wait_all; fi
[ $bad = 0 ] && echo "Browser tests passed at ${w}x${h}" || echo "Browser tests FAILED at ${w}x${h}"; exit $bad
