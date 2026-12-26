#!/bin/sh
# Сборка финальных роликов: видео + звук (громкость −14 LUFS, пик −1 dBTP) + постер.  sh tools/mux.sh
cd "$(dirname "$0")/.." || exit 1
PY="$LOCALAPPDATA/Programs/ALTRON/runtime/python.exe"
mk() {  # $1 номер ролика, $2 видео, $3 выход, $4 время постера
  [ -f out/tmp/a$1.wav ] || "$PY" tools/music.py $1 out/tmp/a$1.wav
  ffmpeg -y -loglevel error -i "$2" -i out/tmp/a$1.wav -map 0:v -map 1:a -c:v copy \
    -af "loudnorm=I=-14:TP=-1:LRA=11" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$3"
  ffmpeg -y -loglevel error -ss "$4" -i "$2" -frames:v 1 -q:v 2 "${3%.mp4}_poster.jpg"
  echo "ok $3"
}
mk 1 out/tmp/f1_16x9.mp4 "out/ULTRON_1_Nastoyashchee_16x9.mp4" 38.6
mk 1 out/tmp/f1_9x16.mp4 "out/ULTRON_1_Nastoyashchee_9x16.mp4" 25.6
mk 2 out/tmp/f2_16x9.mp4 "out/ULTRON_2_AgentRoom_16x9.mp4" 8.9
mk 2 out/tmp/f2_9x16.mp4 "out/ULTRON_2_AgentRoom_9x16.mp4" 9.0
mk 3 out/tmp/f3_16x9.mp4 "out/ULTRON_3_OdinKlyuch_16x9.mp4" 6.4
mk 3 out/tmp/f3_9x16.mp4 "out/ULTRON_3_OdinKlyuch_9x16.mp4" 6.2
mk 4 out/tmp/f4_16x9.mp4 "out/ULTRON_4_Zhesty_16x9.mp4" 9.5
mk 4 out/tmp/f4_9x16.mp4 "out/ULTRON_4_Zhesty_9x16.mp4" 9.0
