#!/bin/sh
# Render the card artworks and give them the oil-paint finish (writes assets/img/oil-*.webp).
set -e
PW=${PW:-$(npm root -g)/playwright}
T=$(mktemp -d)
PW=$PW node tools/art/raster.mjs 1600 \
  assets/art/door.svg $T/door.png assets/art/inner.svg $T/inner.png \
  assets/art/card-haldi.svg $T/card-haldi.png assets/art/card-phere.svg $T/card-phere.png \
  assets/art/card-reception.svg $T/card-reception.png \
  assets/img/gond-peacock.webp $T/card-sangeet.png assets/img/gond-deer.webp $T/card-jabalpur.png
PW=$PW node tools/art/raster.mjs 800 assets/art/flap-left.svg $T/flap-left.png assets/art/flap-right.svg $T/flap-right.png
for f in $T/*.png; do n=$(basename $f .png); python3 tools/art/oil.py $f assets/img/oil-$n.webp & done
wait
rm -rf $T
