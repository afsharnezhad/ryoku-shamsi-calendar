#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/quickshell/shell"
BACKUP_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}/ryoku-shamsi-calendar"
LATEST_FILE="$BACKUP_ROOT/latest-backup"

if [[ ! -f "$LATEST_FILE" ]]; then
    echo "❌ No backup found at $BACKUP_ROOT"
    exit 1
fi

BACKUP_DIR="$(cat "$LATEST_FILE")"
if [[ ! -d "$BACKUP_DIR" ]]; then
    echo "❌ Backup directory missing: $BACKUP_DIR"
    exit 1
fi

echo "♻️  Restoring original Ryoku calendar files from: $BACKUP_DIR"
cp -a "$BACKUP_DIR/." "$TARGET_DIR/"
rm -f "$TARGET_DIR/services/lib/iran_holidays.js"

if command -v ryoku-shell >/dev/null 2>&1; then
    echo "🔄 Reloading Ryoku shell..."
    ryoku-shell reload
fi

echo "✅ Original Ryoku Gregorian calendar restored!"
