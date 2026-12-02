#!/usr/bin/env bash
# Human vs Bot demo launcher for Git Bash (Windows), macOS and Linux.
# Usage:  ./run.sh          (picks a free port from 8000 upward)
#         ./run.sh 8080     (use a specific port)
cd "$(dirname "$0")" || exit 1
[ -f src/index.html ] && [ -f server.py ] || { echo "ERROR: run this from the project folder (src/ and server.py must be next to run.sh)"; exit 1; }

# 1. Find a working Python (skips the Windows Store 'python' stub, which fails --version)
PY=""
for c in python3 python py; do
  if command -v "$c" >/dev/null 2>&1 && "$c" --version >/dev/null 2>&1; then PY="$c"; break; fi
done

# Open a URL or file in the default browser without starting an interactive shell
open_url() {
  case "$OSTYPE" in
    msys*|cygwin*|win32*) explorer.exe "$1" >/dev/null 2>&1 ;;   # Git Bash on Windows
    darwin*)              open "$1" >/dev/null 2>&1 ;;           # macOS
    *)                    xdg-open "$1" >/dev/null 2>&1 ;;       # Linux
  esac
  return 0
}

if [ -z "$PY" ]; then
  echo "Python not found. Opening the demo straight from the file instead (it works the same)."
  F="$(pwd)/src/index.html"; command -v cygpath >/dev/null 2>&1 && F="$(cygpath -w "$F")"
  open_url "$F"
  exit 0
fi

# 2. Pick a free port
PORT="$1"
if [ -z "$PORT" ]; then
  PORT=$("$PY" - <<'PYEOF'
import socket
for p in range(8000, 8021):
    s = socket.socket()
    try:
        s.bind(("127.0.0.1", p)); s.close(); print(p); break
    except OSError:
        s.close()
PYEOF
)
fi
[ -z "$PORT" ] && { echo "No free port between 8000 and 8020. Try: ./run.sh 9000"; exit 1; }

URL="http://localhost:$PORT"
echo "----------------------------------------------"
echo " Human vs Bot demo is running"
echo " Open: $URL"
echo " Stop: press Ctrl+C in this window"
echo "----------------------------------------------"
( sleep 1; open_url "$URL" ) &
"$PY" server.py "$PORT"
