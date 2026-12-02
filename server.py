"""Local server for the Human vs Bot demo.

Serves the web app from ./src and writes every robot log line to a file in ./logs,
one JSON object per line, with the same field names UiPath Robot uses
(message, level, logType, timeStamp, fileName, processName, robotName, machineName, jobId).

Usage:  python server.py [port]
Only the Python standard library is used. It listens on 127.0.0.1 only.
"""
import datetime
import json
import os
import socket
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
LOGS = os.path.join(ROOT, "logs")
MACHINE = socket.gethostname()
LEVELS = {"Trace", "Info", "Warn", "Error", "Fatal"}


def log_path():
    os.makedirs(LOGS, exist_ok=True)
    return os.path.join(LOGS, f"robot_{datetime.date.today():%Y-%m-%d}.log")


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/api/log":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            if length > 20000:
                raise ValueError("log entry too large")
            data = json.loads(self.rfile.read(length) or b"{}")
            level = data.get("level", "Info")
            entry = {
                "message": str(data.get("message", ""))[:2000],
                "level": level if level in LEVELS else "Info",
                "logType": "User",
                "timeStamp": datetime.datetime.now().astimezone().isoformat(timespec="milliseconds"),
                "fileName": str(data.get("fileName", "Main"))[:100],
                "processName": "HumanVsBot_Demo",
                "robotName": str(data.get("robotName", "Browser"))[:100],
                "machineName": MACHINE,
                "jobId": str(data.get("jobId", ""))[:64],
            }
            with open(log_path(), "a", encoding="utf-8") as f:
                f.write(json.dumps(entry, ensure_ascii=False) + "\n")
            body = json.dumps({"ok": True, "file": os.path.relpath(log_path(), ROOT)}).encode()
            self.send_response(200)
        except Exception as exc:  # bad JSON or too large
            body = json.dumps({"ok": False, "error": str(exc)}).encode()
            self.send_response(400)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        # keep the terminal quiet except for errors
        if args and str(args[1]).startswith(("4", "5")):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=SRC))
    print(f" Logs are written to: {os.path.relpath(log_path(), ROOT)}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n Stopped.")


if __name__ == "__main__":
    main()
