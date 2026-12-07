#!/bin/sh
# FFmpeg preparation for the Watercolor Brush edit (the original stays untouched in source/iris/).
# Usage (from the repository root): sh iris/prepare_watercolor.sh
set -e
SRC=source/iris/GH010462.mp4
P=balena/remotion/public/iris
PY=${PYTHON:-python3}
mkdir -p "$P"
# picture: source 31.0-59.6 s, rotated upright, gentle exposure curve (shadows up ~25 %, window whites to 0.955 = paper, not pure white)
CURVE="curves=all='0/0 0.06/0.075 0.15/0.19 0.30/0.355 0.50/0.54 0.75/0.765 0.92/0.90 1/0.955'"
ffmpeg -v error -y -ss 31.0 -i "$SRC" -t 28.6 -map 0:v:0 -an -vf "$CURVE" -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$P/iris_wc_mezz.mp4"
# audio: source 31.80-57.32 s. Light cleanup: 50 Hz high-pass + afftdn (nr 6 dB). afftdn delays the signal by exactly
# 1200 samples (25.000 ms at 48 kHz), so we decode 0.5 s early and trim 0.5 s + 1200 samples (= 25200) to keep sync.
TMP=$(mktemp -d)
ffmpeg -v error -y -ss 31.3 -i "$SRC" -t 26.2 -vn -ac 2 -ar 48000 \
  -af "highpass=f=50:poles=2,afftdn=nr=6:nf=-48:tn=1,atrim=start_sample=25200,asetpts=PTS-STARTPTS,atrim=end=25.52,afade=t=in:st=0:d=0.12,afade=t=out:st=25.15:d=0.37:curve=qsin" \
  -c:a pcm_s24le "$TMP/pre.wav"
J=$(ffmpeg -hide_banner -nostats -i "$TMP/pre.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i "$TMP/pre.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a pcm_s24le "$P/iris_wc_audio.wav"
rm -rf "$TMP"
# paper (the style's paper recipe, portrait)
$PY iris/watercolor/paper.py "$P/paper.jpg"
echo "prepared $P"
