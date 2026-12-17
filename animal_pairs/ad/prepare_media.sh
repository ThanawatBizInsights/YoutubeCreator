#!/bin/sh
# FFmpeg preparation of every timeline medium into remotion/public/media (not committed; reproducible).
# Usage (from animal_pairs/ad/): sh prepare_media.sh "/path/to/ScreenRecording_12-13-2026 13-50-54_1.mp4"
set -e
SRC=${1:?path to the screen recording}
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/remotion/public/media; A=$HERE/assets/audio
mkdir -p "$M"
# Gameplay: autorotate (892x1280 + 90 deg -> 1280x892), crop the iOS status bar (top 28 px: clock, recording
# indicator, battery; game controls start at y~40), constant 30 fps from the ~54.6 fps VFR capture, no scaling.
ffmpeg -v error -y -i "$SRC" -map 0:v:0 -an -vf "crop=1280:864:0:28,fps=30,setsar=1,format=yuv420p" \
  -c:v libx264 -crf 14 -preset slow -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart "$M/gameplay_30fps.mp4"
ffmpeg -v error -y -i "$SRC" -map 0:a:0 -ac 2 -ar 48000 -c:a pcm_s16le "$M/gameplay_audio.wav"
# Music (ElevenLabs Music take B, 75 s): edits that land the natural ending on each version's last second.
ffmpeg -v error -y -i "$A/music_takes/music_b.mp3" -ar 48000 -ac 2 -c:a pcm_s16le "$A/music_b_master.wav"
ffmpeg -v error -y -i "$A/music_b_master.wav" -filter_complex "[0]atrim=0:23.25,asetpts=PTS-STARTPTS[a];[0]atrim=64.15:75,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=1.5:c1=qsin:c2=qsin,afade=t=in:st=0:d=0.8" -c:a pcm_s16le "$M/music_30s.wav"
ffmpeg -v error -y -i "$A/music_b_master.wav" -filter_complex "[0]atrim=0:11.25,asetpts=PTS-STARTPTS[a];[0]atrim=66.55:75,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=2.0:c1=qsin:c2=qsin,afade=t=in:st=0:d=0.6" -c:a pcm_s16le "$M/music_15s.wav"
ffmpeg -v error -y -ss 7.9 -i "$A/music_b_master.wav" -af "afade=t=in:st=0:d=1.2" -c:a pcm_s16le "$M/music_demo.wav"
# Narration (ElevenLabs, take A of each line); scene 2 split at the pause after "challenge," (1.40 s)
for n in s1_intro_a:vo_1_intro s2_play_a:vo_2_full s3_match_a:vo_3_match s4_brand_a:vo_4_brand s5_cta_a:vo_5_cta; do
  ffmpeg -v error -y -i "$A/vo_takes/${n%%:*}.mp3" -ar 48000 -ac 1 -c:a pcm_s16le "$M/${n##*:}.wav"; done
ffmpeg -v error -y -i "$M/vo_2_full.wav" -af "atrim=0:1.42,afade=t=out:st=1.36:d=0.06" "$M/vo_2a_choose.wav"
ffmpeg -v error -y -i "$M/vo_2_full.wav" -af "atrim=1.40,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.02" "$M/vo_2b_flip.wav"
echo "prepared $M"
