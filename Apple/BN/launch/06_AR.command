#!/bin/zsh

# SBS Apple 曝光資源 — 06_AR Manual Verification launcher

set -u

readonly SBS_LAUNCH_DIR="${0:A:h}"
readonly SBS_ROOT="${SBS_LAUNCH_DIR:h:h:h}"
readonly SBS_HOST="127.0.0.1"
readonly SBS_PORT="4178"
readonly SBS_BASE_URL="http://${SBS_HOST}:${SBS_PORT}"
readonly SBS_VIEWER_PATH="/Apple/BN/launch/viewer.html?layout=06-ar"
readonly SBS_VIEWER_URL="${SBS_BASE_URL}${SBS_VIEWER_PATH}"
readonly SBS_VIEWER_MARKER='data-spx-lottery-show-online-bn-viewer="true"'
readonly SBS_PYTHON="/usr/bin/python3"
readonly SBS_CURL="/usr/bin/curl"
readonly SBS_LSOF="/usr/sbin/lsof"
readonly SBS_GREP="/usr/bin/grep"
readonly SBS_OPEN="/usr/bin/open"

sbs_server_pid=""

stop_sbs_server() {
  if [[ -n "${sbs_server_pid}" ]] && kill -0 "${sbs_server_pid}" 2>/dev/null; then
    kill "${sbs_server_pid}" 2>/dev/null
    wait "${sbs_server_pid}" 2>/dev/null
  fi
}

viewer_is_ready() {
  "${SBS_CURL}" --silent --fail --max-time 1 "${SBS_VIEWER_URL}" 2>/dev/null |
    "${SBS_GREP}" --fixed-strings --quiet "${SBS_VIEWER_MARKER}"
}

trap stop_sbs_server EXIT INT TERM HUP

if viewer_is_ready; then
  "${SBS_OPEN}" -a "Google Chrome" "${SBS_VIEWER_URL}"
  exit $?
fi

if "${SBS_LSOF}" -nP -iTCP:"${SBS_PORT}" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port ${SBS_PORT} 已被其他程式占用，無法啟動 06_AR Viewer。"
  exit 1
fi

cd "${SBS_ROOT}" || exit 1
"${SBS_PYTHON}" - "${SBS_PORT}" "${SBS_HOST}" <<'PYTHON' &
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys

class NoCacheHTTPRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        request_path = self.path.split("?", 1)[0].lower()
        if request_path.endswith((".js", ".css")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

ThreadingHTTPServer((sys.argv[2], int(sys.argv[1])), NoCacheHTTPRequestHandler).serve_forever()
PYTHON
sbs_server_pid=$!

for _ in {1..50}; do
  if viewer_is_ready; then
    "${SBS_OPEN}" -a "Google Chrome" "${SBS_VIEWER_URL}"
    wait "${sbs_server_pid}"
    exit 0
  fi
  sleep 0.1
done

echo "無法啟動 06_AR SBS Viewer。"
exit 1
