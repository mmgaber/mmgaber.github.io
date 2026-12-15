#!/usr/bin/env bash
set -euo pipefail
ROOT="$PWD"
DIR="$ROOT/.github/share-card"
cp "$ROOT/assets/portrait.webp" "$DIR/portrait.webp"
CHROME="$(command -v google-chrome-stable || command -v google-chrome || command -v chromium || command -v chromium-browser || true)"
if [ -z "$CHROME" ]; then
  sudo apt-get update -qq
  sudo apt-get install -y -qq chromium-browser
  CHROME="$(command -v chromium-browser || command -v chromium)"
fi
"$CHROME" --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --disable-lcd-text --window-size=1200,630 \
  --virtual-time-budget=10000 --screenshot="$DIR/card.png" "file://$DIR/card.html"
test -s "$DIR/card.png"
if command -v convert >/dev/null 2>&1; then
  convert "$DIR/card.png" -strip -quality 86 -sampling-factor 2x2 -interlace Plane "$ROOT/assets/og-image.jpg"
elif command -v magick >/dev/null 2>&1; then
  magick "$DIR/card.png" -strip -quality 86 -sampling-factor 2x2 -interlace Plane "$ROOT/assets/og-image.jpg"
else
  python3 -m pip install --quiet pillow
  python3 -c "from PIL import Image; Image.open('$DIR/card.png').convert('RGB').save('$ROOT/assets/og-image.jpg', 'JPEG', quality=86, optimize=True, progressive=True, subsampling=2)"
fi
ls -l "$ROOT/assets/og-image.jpg"
