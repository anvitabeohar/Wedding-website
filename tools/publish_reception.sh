#!/usr/bin/env bash
# Publish the reception-only invitation next to the main site on GitHub Pages, at /reception/.
# Copies index.html from the claude/design-reception branch into reception/ (with paths pointing one
# folder up). It shares v2's artwork, fonts and music, so run tools/publish_v2.sh first if
# those changed. Run it on main, then commit and push.
#   tools/publish_reception.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin claude/design-reception
SRC=origin/claude/design-reception
mkdir -p reception
git show "$SRC:index.html" | sed \
  -e 's#href="styles/#href="../styles/#g' \
  -e 's#src="assets/#src="../assets/#g' \
  -e 's#href="assets/#href="../assets/#g' \
  -e 's#url("assets/#url("../assets/#g' > reception/index.html
mkdir -p assets/v2 && git show "$SRC:assets/v2/og-reception.jpg" > assets/v2/og-reception.jpg   # its link preview
echo "reception copied from $(git rev-parse --short "$SRC"). Commit and push main to publish."
