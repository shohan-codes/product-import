#!/usr/bin/env bash
set -euo pipefail

SPEC_URL="$1"

pnpm exec tsx scripts/generate-openapi-examples.ts \
  "$SPEC_URL" \
  "./src/modules/examples.ts" \
  "./api.schemas"


{
  echo "/** Auto-generated module barrel. */"
  echo "export * from '../fetcher'"
  echo "export * from '../import-transport'"
  for path in ./src/modules/*.ts; do
    file="$(basename "$path")"
    if [ "$file" = "index.ts" ]; then
      continue
    fi
    printf '%s\n' "${file%.ts}"
  done | sort | while read -r module; do
    echo "export * from './${module}'"
  done
} > ./src/modules/index.ts

pnpm exec prettier --write "./src/modules/**/*.ts"
pnpm exec tsc --noEmit -p tsconfig.json
