#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$SCRIPT_DIR/files"
TARGET_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/quickshell/shell"
BACKUP_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}/ryoku-shamsi-calendar"
BACKUP_DIR="$BACKUP_ROOT/backup-$(date +%Y%m%d-%H%M%S)"

FILES=(
    "services/lib/calendar.js"
    "services/lib/calendar.test.mjs"
    "services/lib/iran_holidays.js"
    "services/Holidays.qml"
    "subshells/orpheus/qml/cards/TodayCard.qml"
    "modules/desktop/calendar/CalendarWidget.qml"
    "modules/desktop/calendar/CalendarGrid.qml"
    "modules/desktop/calendar/CalendarDay.qml"
    "modules/desktop/calendar/CalendarDetails.qml"
    "modules/bar/framebars/menus/QsCalendarEmbed.qml"
)

if [[ ! -d "$TARGET_DIR" ]]; then
    echo "❌ Ryoku shell directory not found at: $TARGET_DIR"
    exit 1
fi

echo "📅 Installing Ryoku Shamsi Calendar + Iranian Holidays..."
mkdir -p "$BACKUP_DIR"

for rel in "${FILES[@]}"; do
    src="$SRC_DIR/$rel"
    dst="$TARGET_DIR/$rel"
    if [[ -f "$dst" ]]; then
        mkdir -p "$BACKUP_DIR/$(dirname "$rel")"
        cp -a "$dst" "$BACKUP_DIR/$rel"
    fi
    mkdir -p "$(dirname "$dst")"
    cp -f "$src" "$dst"
done

echo "$BACKUP_DIR" > "$BACKUP_ROOT/latest-backup"
echo "💾 Backup saved to: $BACKUP_DIR"

if command -v node >/dev/null 2>&1; then
    echo "🧪 Running calendar unit tests..."
    node "$TARGET_DIR/services/lib/calendar.test.mjs" >/dev/null
    echo "✅ All unit tests passed!"
fi

if command -v ryoku-shell >/dev/null 2>&1; then
    echo "🔄 Reloading Ryoku shell..."
    ryoku-shell reload
    echo "✨ Done! Enjoy your Persian (Shamsi) calendar 🇮🇷"
else
    echo "⚠️  ryoku-shell not found in PATH. Please reload Quickshell manually."
fi
