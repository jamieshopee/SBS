#!/bin/zsh

set -u
readonly OM_DIR="${0:A:h}"
readonly SBS_ROOT="${OM_DIR:h:h:h}"
readonly HOST="127.0.0.1"
readonly PORT="4179"
readonly URL="http://${HOST}:${PORT}/Apple/OM/launch/viewer.html?layout=03-pixnet-sidesticker-672x560"
readonly PYTHON="/usr/bin/python3"
readonly CURL="/usr/bin/curl"
readonly LSOF="/usr/sbin/lsof"
readonly OPEN="/usr/bin/open"
server_pid=""
stop_server() { [[ -n "${server_pid}" ]] && kill -0 "${server_pid}" 2>/dev/null && kill "${server_pid}" 2>/dev/null || true; }
pause_exit() { echo; read -r "?按 Enter 關閉視窗…"; }
trap stop_server EXIT INT TERM HUP

if "${CURL}" --silent --fail --max-time 1 "${URL}" >/dev/null 2>&1; then
  "${OPEN}" -a "Google Chrome" "${URL}" || pause_exit
  exit 0
fi
if "${LSOF}" -nP -iTCP:"${PORT}" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port ${PORT} 已被其他程式占用，未啟動 OM Viewer。"; pause_exit; exit 1
fi
cd "${SBS_ROOT}" || { echo "無法切換到 SBS 根目錄。"; pause_exit; exit 1; }
"${PYTHON}" - "${PORT}" "${HOST}" <<'PYTHON' &
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import sys
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.split("?", 1)[0].lower().endswith((".js", ".css")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()
ThreadingHTTPServer((sys.argv[2], int(sys.argv[1])), Handler).serve_forever()
PYTHON
server_pid=$!
for _ in {1..50}; do curl --silent --fail --max-time 1 "${URL}" >/dev/null 2>&1 && break; sleep 0.1; done
if ! "${CURL}" --silent --fail --max-time 1 "${URL}" >/dev/null 2>&1; then echo "無法啟動 OM Viewer Server。"; pause_exit; exit 1; fi
"${OPEN}" -a "Google Chrome" "${URL}" || { echo "Viewer 已啟動，但無法自動開啟 Chrome：${URL}"; pause_exit; }
echo "Apple OM 03 Viewer 已啟動：${URL}"
wait "${server_pid}"
