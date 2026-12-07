#!/usr/bin/env bash
# نشر/تحديث موقع جذور العطاء على Hostinger. تشغيله:  bash ~/jothor-src/deploy.sh
set -euo pipefail
DOMAIN=jothoralataa.com
BASE="$HOME/domains/$DOMAIN"
APP="$BASE/laravel"
SRC="$HOME/jothor-src"
REPO=https://github.com/MosabAlqanouu/MosabAlqanouu.github.io.git
BRANCH=jothor-laravel

# Hostinger مسكّر proc_open و symlink بالـ PHP، فبنفتحهم لأوامر الطرفية بس
PHP="php -d disable_functions="
COMPOSER="$PHP /usr/local/bin/composer"
art(){ $PHP artisan "$@"; }

say(){ printf '\n\033[1;33m== %s\033[0m\n' "$*"; }

say "1/7 سحب الكود من GitHub"
if [ -d "$SRC/.git" ]; then
  git -C "$SRC" fetch -q --depth 1 origin "$BRANCH" && git -C "$SRC" reset -q --hard FETCH_HEAD
else
  git clone -q --depth 1 -b "$BRANCH" "$REPO" "$SRC"
fi

FIRST=0
# تثبيت سابق ما كمل
if [ -d "$APP" ] && [ ! -f "$APP/vendor/autoload.php" ]; then rm -rf "$APP"; fi
if [ ! -f "$APP/artisan" ]; then
  FIRST=1
  say "2/7 تثبيت Laravel لأول مرة"
  $COMPOSER create-project laravel/laravel:^12.0 "$APP" --prefer-dist --no-interaction
fi
cd "$APP"
if ! grep -q '"filament/filament"' composer.json; then
  say "2/7 تثبيت Filament"
  $COMPOSER require filament/filament:"^3.3" -W --no-interaction
fi

say "3/7 نسخ ملفات الموقع"
cp -a "$SRC/overlay/." "$APP/"
# رقم نسخة للملفات عشان المتصفح ياخذ التصميم الجديد فوراً بعد كل نشر
VER=$(git -C "$SRC" rev-parse --short HEAD)
sed -i "s/__V__/$VER/g" "$APP/resources/views/home.blade.php"

say "4/7 الإعدادات"
set_env(){ if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi; }
set_env APP_NAME JothorAlataa
set_env APP_ENV production
set_env APP_DEBUG false
set_env APP_URL "https://$DOMAIN"
set_env APP_LOCALE ar
set_env APP_FALLBACK_LOCALE en
set_env LOG_LEVEL warning
grep -q '^ADMIN_EMAILS=' .env || echo "ADMIN_EMAILS=jthorata2025@gmail.com" >> .env
grep -q '^APP_KEY=base64' .env || art key:generate --force
[ -f database/database.sqlite ] || touch database/database.sqlite

say "5/7 قاعدة البيانات"
art migrate --force
mkdir -p storage/app/public/media
[ -e public/storage ] || ln -s "$APP/storage/app/public" public/storage
if [ "$FIRST" = 1 ] || [ "${IMPORT:-0}" = 1 ]; then
  art jothor:import-firebase ${FRESH:+--fresh}
fi

say "6/7 تجهيز الأداء"
art filament:assets
art optimize:clear >/dev/null
art optimize
art filament:optimize || true

say "7/7 ربط الدومين"
if [ ! -L "$BASE/public_html" ]; then
  [ -e "$BASE/public_html" ] && mv "$BASE/public_html" "$BASE/public_html.old.$(date +%s)"
  ln -s "$APP/public" "$BASE/public_html"
fi

say "تم ✅  https://$DOMAIN   |   لوحة التحكم: https://$DOMAIN/admin"
