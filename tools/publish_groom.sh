#!/usr/bin/env bash
# Publish the groom's version next to the main site on GitHub Pages, at /groom/.
# Copies index.html from the claude/design-groom branch into groom/ (with paths pointing one
# folder up). It shares v2's artwork, fonts and music, so run tools/publish_v2.sh first if
# those changed. Run it on main, then commit and push.
#   tools/publish_groom.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin claude/design-groom
SRC=origin/claude/design-groom
mkdir -p groom
git show "$SRC:index.html" | sed \
  -e 's#href="styles/#href="../styles/#g' \
  -e 's#src="assets/#src="../assets/#g' \
  -e 's#href="assets/#href="../assets/#g' \
  -e 's#url("assets/#url("../assets/#g' > groom/index.html
mkdir -p assets/v2 && git show "$SRC:assets/v2/og-groom.jpg" > assets/v2/og-groom.jpg   # its link preview
git checkout "$SRC" -- assets/groom   # artwork only the groom version uses
echo "groom copied from $(git rev-parse --short "$SRC"). Commit and push main to publish."
