#!/usr/bin/env bash
# Publish design v2 next to the main site on GitHub Pages.
# Copies index.html from the claude/design-v2 branch into v2/ (with paths pointing one
# folder up) and v2's own assets into assets/v2/. Run it on main, then commit and push.
#   tools/publish_v2.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin claude/design-v2
SRC=origin/claude/design-v2
mkdir -p v2 assets/v2
git show "$SRC:index.html" | sed \
  -e 's#href="styles/#href="../styles/#g' \
  -e 's#src="assets/#src="../assets/#g' \
  -e 's#href="assets/#href="../assets/#g' \
  -e 's#url("assets/#url("../assets/#g' > v2/index.html
for f in favicon.svg og.jpg ekshu-anvita.ics; do git show "$SRC:assets/v2/$f" > "assets/v2/$f"; done
# artwork only v2 uses
git checkout "$SRC" -- assets/art/stock assets/art/cards assets/art/wardrobe assets/fonts assets/audio
echo "v2 copied from $(git rev-parse --short "$SRC"). Commit and push main to publish."
