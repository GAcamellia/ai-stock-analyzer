import json
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from python.stock_analyzer import VALID_SYMBOL_PATTERN, compare_symbols


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            parsed = urlparse(self.path)
            params = parse_qs(parsed.query)
            left = params.get("left", [""])[0].strip().upper()
            right = params.get("right", [""])[0].strip().upper()

            if not left or not right:
                self._send_json(400, {"error": "Both symbols are required."})
                return

            if not VALID_SYMBOL_PATTERN.fullmatch(left) or not VALID_SYMBOL_PATTERN.fullmatch(right):
                self._send_json(400, {"error": "Invalid symbol format."})
                return

            payload = compare_symbols(left, right)
            self._send_json(200, payload)
        except Exception as error:
            message = str(error) or "Unknown comparison error."
            status = 404 if "No historical data found" in message else 500
            self._send_json(status, {"error": message})

    def log_message(self, format, *args):
        return

    def _send_json(self, status_code: int, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
