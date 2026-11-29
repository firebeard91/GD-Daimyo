#!/bin/sh
# Concatenate the game modules into one self-contained page: ../web/index.html
set -e
cd "$(dirname "$0")/src"
cat head.html 01-util.js 01b-geo.js 02-data.js 03-state.js 04-map.js 05-art.js 06-camp-ui.js 07-actions.js 08-battles.js 09-turns.js 10-ai.js 11-battle.js 12-battle-view.js 12a-sound.js 12b-custom.js 13-boot.js tail.html > ../../web/index.html
echo "Built web/index.html"
