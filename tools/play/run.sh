#!/bin/sh
# Browser tests for app/. Usage: sh tools/play/run.sh [width] [height] [technology 0-6]
# Pictures go to /tmp/biovibe-shots. View many at once: python3 tools/play/sheet.py '/tmp/biovibe-shots/w_*.png' /tmp/biovibe-shots/all.png 8
cd "$(dirname "$0")" && mkdir -p /tmp/biovibe-shots
python3 -m http.server 8123 --bind 127.0.0.1 --directory ../../app >/dev/null 2>&1 & srv=$!
sleep 1
for part in 1 2 3 4; do timeout 150 node play.js "${1:-390}" "${2:-800}" shot "${3:-0}" $part & pids="$pids $!"; done
wait $pids
timeout 100 node edges.js & a=$!; timeout 110 node cards.js & b=$!; timeout 80 node roadmap.js & c=$!
wait $a $b $c
kill $srv
