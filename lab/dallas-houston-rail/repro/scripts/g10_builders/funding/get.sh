#!/bin/bash
# usage: get.sh name url
cd $TMPDIR/g10/dl 2>/dev/null || { mkdir -p $TMPDIR/g10/dl; cd $TMPDIR/g10/dl; }
code=$(curl -sL --max-time 60 -A "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0" -H "Accept-Language: en-US" -o "$1" "$2" -w "%{http_code}")
ct=$(file -b "$1" | cut -c1-30)
echo "$code $(stat -c %s "$1") $1 [$ct]"
case "$ct" in PDF*) pdftotext -layout "$1" "$1.txt" 2>/dev/null;; *) python3 -I $TMPDIR/g10/bin/h2t.py "$1" > "$1.txt";; esac
