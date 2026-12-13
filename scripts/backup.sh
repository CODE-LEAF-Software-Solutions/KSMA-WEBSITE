#!/usr/bin/env bash
# Full backup of the KSMA database. Run weekly (and before every roster import or bulk change).
#   bash scripts/backup.sh
# Output: backups/ksma-YYYY-MM-DD.sql  (contains members' personal data: store it somewhere private/encrypted)
set -euo pipefail
mkdir -p backups
FILE="backups/ksma-$(date +%F).sql"
npx wrangler d1 export ksma-members --remote --output "$FILE"
echo "Saved $FILE ($(wc -c < "$FILE") bytes)"
