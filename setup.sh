#!/bin/sh
# Prépare une machine neuve (début de chaque exécution).
set -e
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
npm install --silent --no-audit --no-fund
node -e "require('playwright')" 2>/dev/null || { npm install --silent --no-save playwright && npx playwright install --with-deps chromium; }
python3 -c "import numpy, scipy, soundfile" 2>/dev/null || pip install --quiet --break-system-packages numpy scipy soundfile
