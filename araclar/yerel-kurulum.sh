#!/usr/bin/env bash
# Kurt Yolu yerel kurulum: bağımlılıklar, iOS/Android projeleri, ikonlar.
# Kullanım (proje kökünde):  bash araclar/yerel-kurulum.sh
set -e
npm install --no-audit --no-fund
npm run build
[ -d android ] || npx cap add android
[ -d ios ] || npx cap add ios
python3 araclar/yerel-yamalar.py
npx cap sync
