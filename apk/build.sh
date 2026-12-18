#!/usr/bin/env bash
# リポジトリ直下の index.html 等を www/ にコピーし、Androidプロジェクトを作ってAPKをビルドする
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/apk"

rm -rf www && mkdir www
cp "$ROOT"/index.html "$ROOT"/manifest.webmanifest "$ROOT"/icon-*.png www/
cp native-shim.js www/
# index.html の末尾に補助スクリプトを差し込む（元ファイルは変更しない）
sed -i 's#</body>#<script src="native-shim.js"></script></body>#' www/index.html
grep -q native-shim www/index.html || { echo "index.html に </body> が見つかりません"; exit 1; }

npm install
rm -rf android
npx cap add android
npx cap sync android

# アイコン差し替え（ImageMagick）
RES=android/app/src/main/res
declare -A LEG=([mdpi]=48 [hdpi]=72 [xhdpi]=96 [xxhdpi]=144 [xxxhdpi]=192)
declare -A FG=([mdpi]=108 [hdpi]=162 [xhdpi]=216 [xxhdpi]=324 [xxxhdpi]=432)
for d in "${!LEG[@]}"; do
  convert "$ROOT/icon-512.png" -resize ${LEG[$d]}x${LEG[$d]} "$RES/mipmap-$d/ic_launcher.png"
  convert "$ROOT/icon-512.png" -resize ${LEG[$d]}x${LEG[$d]} "$RES/mipmap-$d/ic_launcher_round.png"
  convert "$ROOT/icon-maskable-512.png" -resize ${FG[$d]}x${FG[$d]} "$RES/mipmap-$d/ic_launcher_foreground.png"
done
sed -i 's/#FFFFFF/#16181b/' "$RES/values/ic_launcher_background.xml"

cd android
chmod +x gradlew
./gradlew --no-daemon assembleRelease
