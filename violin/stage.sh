#!/bin/sh
# Rebuild the violin figure and stage the lesson's audio for Remotion.
# Usage (from violin/): sh stage.sh   then render from balena/remotion (see README.md).
set -e
cd "$(dirname "$0")"
node figure/build.mjs
O=../balena/remotion/public/violin
mkdir -p "$O"
for pair in intro:intro_1 pegs:pegs_1 fingerboard:fingerboard_1 strings:strings_1 bridge:bridge_1 fholes:fholes_1 bow:bow_2 vibe:vibe_2; do
  ffmpeg -v error -y -i "assets/audio/${pair#*:}.mp3" -ar 48000 -ac 1 "$O/vo_${pair%%:*}.wav"
done
# one slow down-bow: the 6 s open-A take stretched to 9 s, pitch kept (440 Hz)
ffmpeg -v error -y -i assets/audio/bowsfx_2.mp3 -af "atempo=0.67,afade=t=out:st=8.0:d=1.0" -ar 48000 "$O/bow_note.wav"
echo "staged figure data and audio"
