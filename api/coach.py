"""PipeGuard coach endpoint (Vercel Python serverless).

POST /api/coach with the home check fields. When GEMINI_API_KEY is set
server side, calls Gemini (gemini-3.5-flash-lite) through the OpenAI
compatible endpoint and returns {"message", "tips", "source": "live"}.
Without a key, or on any upstream failure, returns an honest labelled
demo answer built from the same rules as the app, source "demo".
The key never leaves the server.
"""
import json
import os
import urllib.request
from http.server import BaseHTTPRequestHandler

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODEL = "gemini-3.5-flash-lite"

LOCATION_LABEL = {
    "exterior": "exterior wall", "crawlspace": "crawlspace",
    "garage": "garage", "interior": "interior wall",
}

TIPS = [
    "Moving water resists freezing. A slow drip is cheap insurance.",
    "Warm room air is free pipe protection. Open cabinets on cold walls.",
    "General guidance only, not a plumber. A burst pipe means shut off the water and call a professional.",
]


def demo_message(data):
    low = data.get("lowTempF", 18)
    hours = data.get("hoursBelow", 8)
    location = LOCATION_LABEL.get(data.get("location"), "exterior wall")
    kind = data.get("kind", "plan")
    home = (data.get("homeName") or "").strip() or "home"
    if kind == "message":
        message = (
            "Hi, quick cold night note for %s. The low tonight is about %sF with "
            "roughly %s hours below freezing, and the pipes to watch run in the %s. "
            "Please drip the faucets on cold walls, open the sink cabinets, and keep "
            "the heat steady. The main shutoff valve is the first move if anything "
            "bursts. Thank you." % (home, low, hours, location)
        )
    elif kind == "checklist":
        message = (
            "Tonight checklist for %s: drip faucets on cold walls, open sink "
            "cabinets, keep heat at 55F or higher, wrap exposed %s pipes, disconnect "
            "garden hoses, and know the main shutoff location. Tick items off on "
            "the Plan screen as you do them." % (home, location)
        )
    else:
        message = (
            "For a low of %sF and about %s hours below freezing, protect the %s "
            "pipes first: drip faucets on cold walls before bed, open sink cabinets, "
            "keep heat steady at 55F or higher, and wrap exposed pipes. Small actions "
            "before the coldest hour prevent the most expensive winter damage. "
            "Estimate only, not a measurement." % (low, hours, location)
        )
    note = (data.get("note") or "").strip()
    if note:
        message += "\n\n" + note
    return {"message": message, "tips": TIPS, "source": "demo"}


def live_message(data, api_key):
    prompt = (
        "You are the PipeGuard coach: plain words, warm, no jargon, no medical or "
        "plumbing claims. General guidance only, not a plumber. Home check JSON: "
        + json.dumps(data)
        + ". Write the requested kind (plan, message, or checklist) in under 160 "
        "words. Mention the window of concern and the first action. If a pipe "
        "bursts, the advice is shut off the main water valve and call a licensed "
        "plumber."
    )
    payload = json.dumps({
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.4,
    }).encode("utf-8")
    request = urllib.request.Request(
        GEMINI_URL,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        result = json.loads(response.read().decode("utf-8"))
    text = result["choices"][0]["message"]["content"].strip()
    if not text:
        raise ValueError("empty coach reply")
    return {"message": text, "tips": TIPS, "source": "live"}


def coach_reply(data):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if api_key:
        try:
            return live_message(data, api_key)
        except Exception:
            pass
    return demo_message(data)


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
            data = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
            if not isinstance(data, dict):
                data = {}
        except Exception:
            data = {}
        body = json.dumps(coach_reply(data)).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass
