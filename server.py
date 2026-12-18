"""
Campus Mobile Signal & Dead-Zone Checker — Local Python Web Server
Serves index.html, style.css, and script.js plus a /api/check JSON endpoint.

How to run:
    python server.py
Then open:
    http://localhost:8080
"""

from http.server import SimpleHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
import json


def evaluate_signal(bars: int, location: str, crowd: str) -> dict:
    bars = max(0, min(4, bars))
    required = 2
    parts = ["Base 2"]

    if location.lower() == "indoor":
        required += 1
        parts.append("Indoor +1")

    if crowd.lower() == "high":
        required += 1
        parts.append("Peak Rush +1")

    if bars == 0:
        status = "dead"
    elif bars < required:
        status = "weak"
    else:
        status = "good"

    return {
        "bars": bars,
        "required": required,
        "status": status,
        "breakdown": " + ".join(parts),
    }


class SignalServerHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/check":
            params = parse_qs(parsed.query)
            try:
                bars = int(params.get("bars", ["2"])[0])
            except ValueError:
                bars = 2
            location = params.get("location", ["indoor"])[0]
            crowd = params.get("crowd", ["low"])[0]

            result = evaluate_signal(bars, location, crowd)
            body = json.dumps(result).encode("utf-8")

            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()


def run(port: int = 8080):
    server = HTTPServer(("0.0.0.0", port), SignalServerHandler)
    print(f"Campus Mobile Signal Checker running at http://localhost:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    run(8080)
