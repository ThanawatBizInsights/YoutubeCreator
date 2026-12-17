#!/bin/sh
# Loudness-finish a Remotion render without touching the picture: two-pass EBU R128 loudnorm to
# -14 LUFS integrated, true peak <= -1.2 dBTP (social target: -14 LUFS, never above -1 dBTP).
# Usage: sh finalize.sh in.mp4 out.mp4
set -e
IN=$1; OUT=$2
J=$(ffmpeg -hide_banner -nostats -i "$IN" -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$IN")
ffmpeg -v error -y -i "$IN" -map 0:v:0 -map 0:a:0 -t "$D" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 256k -movflags +faststart -map_metadata -1 "$OUT"
echo "finalised $OUT (input $(g input_i) LUFS, $(g input_tp) dBTP)"
