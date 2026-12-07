"""HTML -> PDF with the Python standard library. Output: out/python.pdf"""
import json
import os
import urllib.error
import urllib.request

base = os.environ.get("PDFIO_BASE_URL", "https://api.pdfio.dev")
req = urllib.request.Request(
    f"{base}/v1/pdf",
    data=json.dumps({"html": "<h1>Hello from pdfio</h1>", "format": "A4"}).encode(),
    headers={"Authorization": f"Bearer {os.environ['PDFIO_API_KEY']}", "Content-Type": "application/json"},
    method="POST",
)
try:
    with urllib.request.urlopen(req) as r:
        pdf = r.read()
except urllib.error.HTTPError as e:
    err = json.loads(e.read())["error"]
    raise SystemExit(f"{err['code']}: {err['message']}")

out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(out_dir, exist_ok=True)
with open(os.path.join(out_dir, "python.pdf"), "wb") as f:
    f.write(pdf)
print("wrote out/python.pdf")
