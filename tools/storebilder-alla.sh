#!/bin/bash
# Alla språks butiksbilder, fyra språk åt gången: bash tools/storebilder-alla.sh   → loggen tools/out/bilder.log
cd "$(dirname "$0")/.."; printf '%s\n' en sv de fr es it pt nl da nb fi pl tr id ms | xargs -P 4 -I{} node tools/storebilder.cjs {} > tools/out/bilder.log 2>&1; echo "klart $(grep -c '✓' tools/out/bilder.log)/15" >> tools/out/bilder.log
