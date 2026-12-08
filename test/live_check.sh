#!/usr/bin/env bash
# Cek routing pada deployment SEBENARNYA (jalankan dari komputer Anda): bash test/live_check.sh https://my-town-alpha.vercel.app
# Harapan (server.js / Node host): URL tanpa izin => 403 + err.html; / => 200; aset hilang => 404. Skrip hanya MELAPORKAN, tidak mengubah apa pun.
BASE="${1:-http://localhost:3000}"; UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
printf "%-32s %-6s %-10s %s\n" "URL" "KODE" "err.html?" "CATATAN"
chk(){ local u="$1" want="$2"; local out code body; body=$(mktemp); code=$(curl -s -o "$body" -w "%{http_code}" -A "$UA" "$BASE$u"); local err="tidak"; grep -q "PELANGGARAN" "$body" && err="YA"; local note=""
  [ "$code" = "$want" ] && note="sesuai" || note="TIDAK sesuai (harap $want)"; [ "$u" != "/" ] && [ "$code" = "200" ] && grep -qi "<canvas\|three.min.js" "$body" && note="$note · HALAMAN GAME TERLAYANI TANPA IZIN"
  printf "%-32s %-6s %-10s %s\n" "$u" "$code" "$err" "$note"; rm -f "$body"; }
chk / 200
for u in /index /index2 /index3 /index4 /index2.html /index3.html /index4.html /Index4.html /index2/ /INDEX3 "/index2?x=1" "/index3#a" /nope /foo/bar /w/abc /w/ /err /err.html /server.js /.mytown-secret /logs/violations.log /api/diag; do
  case "$u" in
    /index) w=302;;
    /err|/err.html) w=200;;
    /server.js|/.mytown-secret|/logs/violations.log) w=404;;
    /api/diag) case "$BASE" in *localhost*|*127.0.0.1*) w=200;; *) w=404;; esac;;  # hanya lokal / ber-token
    *) w=403;;
  esac
  chk "$u" "$w"
done
echo; echo "Header halaman utama:"; curl -sI -A "$UA" "$BASE/" | grep -i "content-security-policy\|x-content-type-options\|strict-transport\|x-frame-options\|set-cookie" | sed 's/mt_s=[^;]*/mt_s=<disembunyikan>/'
