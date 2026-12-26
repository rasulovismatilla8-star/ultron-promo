#!/bin/sh
# Дорендерить все ролики (готовые кадры пропускаются) и собрать финальные MP4 со звуком.
cd "$(dirname "$0")/.." || exit 1
run() { for k in 1 2 3 4 5 6; do node tools/render.mjs $1 $2 $3 30 out/tmp/f$1_$4.mp4 >> out/tmp/r$1_$4.log 2>&1 && return 0; sleep 5; done; }
run 1 1920 1080 16x9 & run 1 1080 1920 9x16 & run 4 1920 1080 16x9 & run 4 1080 1920 9x16 & wait
run 2 1920 1080 16x9 & run 2 1080 1920 9x16 & run 3 1920 1080 16x9 & run 3 1080 1920 9x16 & wait
sh tools/mux.sh > out/tmp/mux.log 2>&1
echo finished > out/tmp/DONE
