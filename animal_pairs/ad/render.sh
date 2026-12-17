#!/bin/sh
# Render every deliverable, loudness-finish it (-14 LUFS, <= -1.2 dBTP) and write thumbnails.
# Usage (from animal_pairs/ad/): sh render.sh [christmas|evergreen]
set -e
THEME=${1:-christmas}
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$HERE/../../exports/animal-pairs-$THEME; RAW=$OUT/_raw; mkdir -p "$RAW"
SUFFIX=""; [ "$THEME" = evergreen ] && SUFFIX="-Evergreen"
cd "$HERE/remotion"
for pair in Reel-30:animal-pairs-reel-30s Feed-30:animal-pairs-feed-30s Landscape-30:animal-pairs-landscape-30s Short-15:animal-pairs-short-15s Gameplay-Demo:animal-pairs-gameplay-demo; do
  id=${pair%%:*}; name=${pair##*:}
  NODE_USE_ENV_PROXY=1 npx remotion render "$id$SUFFIX" "$RAW/$name.mp4" --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=256k --concurrency=4
  sh "$HERE/finalize.sh" "$RAW/$name.mp4" "$OUT/$name.mp4"
done
NODE_USE_ENV_PROXY=1 npx remotion still "Reel-30$SUFFIX" "$OUT/thumbnail-reel.jpg" --frame=860 --props="{\"outputId\":\"Reel-30\",\"theme\":\"$THEME\",\"captions\":false}" --image-format=jpeg --jpeg-quality=92
NODE_USE_ENV_PROXY=1 npx remotion still "Feed-30$SUFFIX" "$OUT/thumbnail-feed.jpg" --frame=860 --props="{\"outputId\":\"Feed-30\",\"theme\":\"$THEME\",\"captions\":false}" --image-format=jpeg --jpeg-quality=92
