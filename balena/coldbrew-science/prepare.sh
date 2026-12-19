#!/bin/sh
# Stage everything the Remotion composition needs into remotion/public/coldbrew-science/.
# Run from balena/:  sh coldbrew-science/prepare.sh
# - builds the 0.25x motion-interpolated masters once (minterpolate, ~10 min each; cached in source/)
# - copies thumbnails, the five picked Thanawat narration takes and the approved music master
# No API calls: narration comes from vo_takes/ (also registered in cache/voice/).
set -e
D=coldbrew-science
P=remotion/public/coldbrew-science
mkdir -p "$P"

master() { # $1 source clip, $2 output master
  [ -f "$2" ] && return 0
  # 24 fps -> motion-compensated 120 fps, retimed x4 -> 30 fps: every output frame is a real interpolated frame
  ffmpeg -v error -y -i "$1" -an \
    -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=4*PTS,fps=30" \
    -c:v libx264 -crf 14 -preset medium -pix_fmt yuv420p "$2"
}
master $D/source/part1_wetting_dissolution.mp4 $D/source/p1_x025.mp4 &
master $D/source/part2_diffusion.mp4 $D/source/p2_x025.mp4 &
wait

cp $D/source/p1_x025.mp4 $D/source/p2_x025.mp4 "$P/"
cp $D/source/thumb_open.webp $D/source/thumb_end.webp "$P/"
cp $D/vo_takes/open_b.mp3 "$P/vo_open.mp3"
cp $D/vo_takes/p1_b.mp3 "$P/vo_part1.mp3"
cp $D/vo_takes/p2_a.mp3 "$P/vo_part2.mp3"
cp $D/vo_takes/slow_a.mp3 "$P/vo_slowing.mp3"
cp $D/vo_takes/end_a.mp3 "$P/vo_ending.mp3"
cp assets/music/balena_series_music_master.mp3 "$P/music.mp3"
ls -la "$P"
