#!/bin/sh
# Join the game modules into one self-contained page: ../web/index.html (order matters)
set -e
cd "$(dirname "$0")/src"
ORDER="head.html 01-util.js 01b-geo.js 02-data.js 03-state.js 04-map.js 05-art.js 06-camp-ui.js 06b-qol.js 07-actions.js 08-battles.js 08b-naval.js 09-turns.js 09b-depth.js 10-ai.js 11-battle.js 12-battle-view.js 12c-battle-qol.js 12d-visuals.js 12a-sound.js 12b-custom.js 13-boot.js 13a-tech.js tail.html"
# refuse to build if a module is missing from the list, or a listed module is missing from src/
for f in *; do case " $ORDER " in *" $f "*) ;; *) echo "build.sh: $f is not in ORDER" >&2; exit 1;; esac; done
for f in $ORDER; do [ -f "$f" ] || { echo "build.sh: missing $f" >&2; exit 1; }; done
cat $ORDER > ../../web/index.html
echo "Built web/index.html"
