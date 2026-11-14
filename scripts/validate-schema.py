"""
Validates the JSON-LD on key routes against validator.schema.org by
POSTing each fetched page's real HTML (so speakable CSS selectors and
in-page markup resolve). Writes qa/schema-validator.json.
Usage: python scripts/validate-schema.py  (BASE_URL env optional)
"""
import json, os, sys, urllib.request, urllib.parse

BASE = os.environ.get("BASE_URL", "http://localhost:3110").rstrip("/")
ROUTES = [
    "/",
    "/treatments/skin-care/",
    "/treatments/laser-hair-reduction/",
    "/treatments/pigmentation-melasma/",
    "/treatments/anti-wrinkle-injections/",
    "/dr-divya-sahai/",
    "/contact/",
    "/faq/",
    "/journal/",
    "/journal/why-hair-falls-and-what-can-help/",
    "/journal/what-causes-pigmentation/",
    "/privacy-policy/",
]

sys.stdout.reconfigure(encoding="utf-8")
import time

def validate(html):
    data = urllib.parse.urlencode({"html": html}).encode()
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                "https://validator.schema.org/validate",
                data=data,
                headers={
                    "Content-Type": "application/x-www-form-urlencoded",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
            )
            return urllib.request.urlopen(req, timeout=90).read().decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code in (405, 429, 503) and attempt < 3:
                time.sleep(8 * (attempt + 1))
                continue
            return None

out = {}
for path in ROUTES:
    html = urllib.request.urlopen(f"{BASE}{path}", timeout=30).read().decode("utf-8")
    raw = validate(html)
    if raw is None:
        out[path] = {"objects": None, "errors": None, "warnings": None, "rateLimited": True}
        print(f"{path} -> RATE LIMITED")
        time.sleep(4)
        continue
    raw = raw.lstrip(")]}'\n")
    time.sleep(4)
    try:
        d = json.loads(raw)
    except Exception:
        d = {"numObjects": None, "totalNumErrors": None, "totalNumWarnings": None, "raw": raw[:300]}

    warnings = set()
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "errors" and v:
                    for e in v:
                        if e.get("errorType") == "UNKNOWN_FIELD":
                            warnings.add(f"UNKNOWN_FIELD: {' '.join(map(str, e.get('args', [])))}")
                else:
                    walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(d)

    out[path] = {
        "objects": d.get("numObjects"),
        "errors": d.get("totalNumErrors"),
        "warnings": d.get("totalNumWarnings"),
        "warningDetails": sorted(warnings),
    }
    print(f"{path} -> objects:{out[path]['objects']} errors:{out[path]['errors']} warnings:{out[path]['warnings']}")

with open("qa/schema-validator.json", "w", encoding="utf-8") as f:
    json.dump(out, f, indent=2, ensure_ascii=False)
print("\nwrote qa/schema-validator.json")
