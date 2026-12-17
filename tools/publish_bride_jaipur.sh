#!/usr/bin/env bash
# Publish the bride's Jaipur-only invitation (no Mehendi, no Jabalpur reception) next to the main site on GitHub Pages, at /bride-jaipur/.
# Copies index.html from the claude/design-bride-jaipur branch into bride-jaipur/ (with paths pointing one
# folder up). It shares v2's artwork, fonts and music, so run tools/publish_v2.sh first if
# those changed. Run it on main, then commit and push.
#   tools/publish_bride_jaipur.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin claude/design-bride-jaipur
SRC=origin/claude/design-bride-jaipur
mkdir -p bride-jaipur
git show "$SRC:index.html" | sed \
  -e 's#href="styles/#href="../styles/#g' \
  -e 's#src="assets/#src="../assets/#g' \
  -e 's#href="assets/#href="../assets/#g' \
  -e 's#url("assets/#url("../assets/#g' > bride-jaipur/index.html
mkdir -p assets/v2 && git show "$SRC:assets/v2/og-bride-jaipur.jpg" > assets/v2/og-bride-jaipur.jpg   # its link preview
echo "bride-jaipur copied from $(git rev-parse --short "$SRC"). Commit and push main to publish."
