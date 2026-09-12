#!/bin/bash
# One-time fetch of the public-domain RWS tarot card scans from Wikimedia
# Commons (Category:The Pictorial Key to the Tarot — A.E. Waite's own 1911
# book, illustrated by Pamela Colman Smith). PD in the US: published before
# 1931. Not meant to be re-run as part of the site build.
#
# Skips files that already exist and look like valid JPEGs, and paces
# requests to avoid Wikimedia's rate limiting (which silently returns a
# small HTML error page instead of the image on a 429).
set -e

BASE="https://commons.wikimedia.org/wiki/Special:FilePath"
UA="Mozilla/5.0 SatyanSiteBot/1.0"
OUT="public/images/tarot"

is_valid_jpeg() {
  [ -s "$1" ] && head -c 3 "$1" | grep -q $'\xff\xd8\xff'
}

fetch() {
  local dest="$1"
  local url="$2"

  if is_valid_jpeg "$dest"; then
    return 0
  fi

  for attempt in 1 2 3 4; do
    curl -sL -A "$UA" -o "$dest" "$url"
    if is_valid_jpeg "$dest"; then
      return 0
    fi
    sleep 4
  done

  echo "FAILED: $dest"
}

MAJORS=(
  "00_The_Fool:00-fool"
  "01_The_Magician:01-magician"
  "02_The_High_Priestess:02-high-priestess"
  "03_The_Empress:03-empress"
  "04_The_Emperor:04-emperor"
  "05_The_Hierophant:05-hierophant"
  "06_The_Lovers:06-lovers"
  "07_The_Chariot:07-chariot"
  "08_Strength:08-strength"
  "09_The_Hermit:09-hermit"
  "10_Wheel_of_Fortune:10-wheel-of-fortune"
  "11_Justice:11-justice"
  "12_The_Hanged_Man:12-hanged-man"
  "13_Death:13-death"
  "14_Temperance:14-temperance"
  "15_The_Devil:15-devil"
  "16_The_Tower:16-tower"
  "17_The_Star:17-star"
  "18_The_Moon:18-moon"
  "19_The_Sun:19-sun"
  "20_Judgement:20-judgement"
  "21_The_World:21-world"
)

for entry in "${MAJORS[@]}"; do
  src="${entry%%:*}"
  dst="${entry##*:}"
  echo "Major: $dst"
  fetch "$OUT/major/$dst.jpg" "$BASE/Pictorial_Key_to_the_Tarot_${src}.jpg"
  sleep 1.5
done

for suit in Wands Cups Swords Pentacles; do
  suitlower=$(echo "$suit" | tr '[:upper:]' '[:lower:]')
  for i in $(seq -w 1 14); do
    echo "Minor: $suitlower-$i"
    fetch "$OUT/minor/${suitlower}-${i}.jpg" "$BASE/Pictorial_Key_to_the_Tarot_${suit}_${i}.jpg"
    sleep 1.5
  done
done

echo "Done."
