#!/usr/bin/env bash
# Save one park bookmark from stdin, in the format Pi's extensions/park.ts reads.
# Usage: save.sh <<'PARK'
#        text to park
#        PARK
# Writes <uuid>.open.json atomically to the park directory and prints its path.
set -euo pipefail

# Match the extension: use XDG_DATA_HOME only when it is absolute.
case "${XDG_DATA_HOME:-}" in
	/*) directory="$XDG_DATA_HOME/pi/park" ;;
	*) directory="$HOME/.local/share/pi/park" ;;
esac
mkdir -p -m 700 "$directory"

# A heredoc adds one trailing newline; jq drops it so the text matches what was parked.
text_json=$(jq -Rs 'rtrimstr("\n")')
if [ "$text_json" = '""' ]; then
	echo "save.sh: nothing to park" >&2
	exit 1
fi

name="$directory/$(uuidgen | tr '[:upper:]' '[:lower:]')"
trap 'rm -f "$name.tmp"' EXIT

# The extension sorts on createdAt as text, so keep JavaScript's toISOString shape.
(
	umask 077
	jq -n \
		--argjson text "$text_json" \
		--arg createdAt "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" \
		--arg cwd "$PWD" \
		--arg sessionId "${CLAUDE_CODE_SESSION_ID:-unknown}" \
		'{text: $text, createdAt: $createdAt, cwd: $cwd, sessionId: $sessionId}' >"$name.tmp"
)
mv "$name.tmp" "$name.open.json"
echo "$name.open.json"
