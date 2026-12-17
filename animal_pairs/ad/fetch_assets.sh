#!/bin/sh
# Stage the approved brand assets into remotion/public/brand (not committed; reproducible).
# Usage (from animal_pairs/ad/): sh fetch_assets.sh /path/to/AnimalPairs-clone
#   The clone must be able to fetch branch christmas-1.0.1 (Christmas art) and main (evergreen art).
set -e
REPO=${1:?path to a clone of ThanawatBizInsights/AnimalPairs}
HERE=$(cd "$(dirname "$0")" && pwd)
P=$HERE/remotion/public/brand
mkdir -p "$P/christmas" "$P/evergreen" "$P/studio" "$P/apple"
TMP=$(mktemp -d)
git -C "$REPO" fetch --depth 1 origin christmas-1.0.1
git -C "$REPO" archive FETCH_HEAD AnimalPairs/Assets.xcassets | tar -x -C "$TMP"
X=$TMP/AnimalPairs/Assets.xcassets
for f in xmas_bg_menu_tall.jpg xmas_bg_menu_wide.jpg xmas_bg_results.jpg xmas_wordmark.png xmas_tree.png xmas_holly_corner.png xmas_card_back.png; do
  cp "$X"/Christmas/*/"$f" "$P/christmas/"; done
cp "$X"/AppIcon-Christmas.appiconset/AppIcon-Christmas.png "$P/christmas/"
for a in momo iris nori sprout mochi sunny maple clover rusty pebble; do
  cp "$X"/Christmas/xmas_home_$a.imageset/*.png "$P/christmas/home_$a.png"
  cp "$X"/Artwork/${a}_santa.imageset/*.png "$P/christmas/card_$a.png"
  cp "$X"/Home/home_$a.imageset/*.png "$P/evergreen/home_$a.png"
  cp "$X"/Artwork/${a}_signature.imageset/*.png "$P/evergreen/card_$a.png"
done
cp "$X"/UI/brand_wordmark.imageset/*.png "$X"/AppIcon.appiconset/AppIcon.png "$P/evergreen/"
cp "$X"/UI/card_back.imageset/*.png "$P/evergreen/card_back.png"
# Studio mark as used in the littlesnowyowl.com header; Apple's official badge (identical file is served by both sites)
curl -sSfL -o "$P/studio/snowy-mark.webp" https://littlesnowyowl.com/brand/snowy-mark.webp
curl -sSfL -o "$P/apple/download-on-the-app-store.svg" https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg
rm -rf "$TMP"
echo "staged brand assets in $P"
