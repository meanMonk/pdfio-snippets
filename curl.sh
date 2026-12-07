#!/bin/sh
# HTML -> PDF with curl. Output: out/curl.pdf
BASE="${PDFIO_BASE_URL:-https://api.pdfio.dev}"
mkdir -p "$(dirname "$0")/out"
curl -sS --fail-with-body -X POST "$BASE/v1/pdf" \
  -H "Authorization: Bearer $PDFIO_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"html":"<h1>Hello from pdfio</h1>","format":"A4"}' \
  -o "$(dirname "$0")/out/curl.pdf"
echo "wrote out/curl.pdf"
