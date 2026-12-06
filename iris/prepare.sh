#!/bin/sh
# FFmpeg preparation for the Iris reel (the original stays untouched in source/iris/).
# Usage (from the repository root): sh iris/prepare.sh
set -e
SRC=source/iris/GH010462.mp4
P=balena/remotion/public/iris
mkdir -p "$P"
# picture: source 31.0-59.0 s, GoPro rotation applied (1520x2704), near-lossless, original 50 fps, no audio
ffmpeg -v error -y -ss 31.0 -i "$SRC" -t 28.0 -map 0:v:0 -an -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$P/iris_mezz.mp4"
# audio: source 31.80-57.32 s (phrase start -> last note decayed, before the talking at 57.4 s)
# gentle cleanup only: 50 Hz high-pass for floor rumble, 0.12 s fade-in, 0.37 s fade-out, two-pass loudness to -16 LUFS / -1.5 dBTP
TMP=$(mktemp -d)
ffmpeg -v error -y -ss 31.8 -i "$SRC" -t 25.52 -vn -ac 2 -ar 48000 \
  -af "highpass=f=50:poles=2,afade=t=in:st=0:d=0.12,afade=t=out:st=25.15:d=0.37:curve=qsin" -c:a pcm_s24le "$TMP/pre.wav"
J=$(ffmpeg -hide_banner -nostats -i "$TMP/pre.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i "$TMP/pre.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a pcm_s24le "$P/iris_audio.wav"
rm -rf "$TMP"
echo "prepared $P"
