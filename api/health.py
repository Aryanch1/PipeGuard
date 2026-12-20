"""PipeGuard health endpoint (Vercel Python serverless).

GET /api/health -> {"status": "ok", "app": "PipeGuard", "coach": "live"|"demo"}
The coach is live only when GEMINI_API_KEY is set server side.
"""
import json
import os
from http.server import BaseHTTPRequestHandler


def health_payload():
    return {
        "status": "ok",
        "app": "PipeGuard",
        "coach": "live" if os.environ.get("GEMINI_API_KEY") else "demo",
    }


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps(health_payload()).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass
