"""Publish only the default Firestore release; reject unknown live rules."""
import json
import os
import pathlib
import subprocess
import urllib.error
import urllib.request

PROJECT = "cinemabattle-6ecc7"
BASE = "https://firebaserules.googleapis.com/v1/"
RELEASE = f"projects/{PROJECT}/releases/cloud.firestore"
PATH = "firebase/firestore.rules"

def api(method, path, data=None):
    headers = {"Authorization": "Bearer " + os.environ["FIREBASE_ACCESS_TOKEN"],
               "Content-Type": "application/json"}
    request = urllib.request.Request(BASE + path, headers=headers, method=method,
                                     data=None if data is None else json.dumps(data).encode())
    try:
        with urllib.request.urlopen(request, timeout=45) as response:
            return json.load(response)
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")
        raise SystemExit(f"Firebase API {method} failed ({e.code}): {detail}") from None

def norm(text):
    return text.replace("\r\n", "\n").strip()

def git(*args):
    return subprocess.check_output(["git", *args], text=True)

desired = pathlib.Path(PATH).read_text(encoding="utf-8")
for collection in ("cinemaRooms", "ordeneRooms"):
    if f"match /{collection}/" not in desired:
        raise SystemExit(f"Required collection missing: {collection}")

release = api("GET", RELEASE)
active = api("GET", release["rulesetName"])
files = active["source"]["files"]
if len(files) != 1:
    raise SystemExit("Live rules contain multiple files. Import them before deploying.")
live = norm(files[0]["content"])
if live == norm(desired):
    print("No changes: current production rules already match.")
    raise SystemExit(0)

known = {norm(pathlib.Path("firebase/baseline-cinemabattle.rules").read_text(encoding="utf-8"))}
for commit in git("log", "--format=%H", "--", PATH).splitlines():
    try:
        known.add(norm(git("show", f"{commit}:{PATH}")))
    except subprocess.CalledProcessError:
        pass
if live not in known:
    raise SystemExit("STOP: live rules differ from all known versions. Import/review the current rules; no production changes were made.")

new = api("POST", f"projects/{PROJECT}/rulesets",
          {"source": {"files": [{"name": "firestore.rules", "content": desired}]}})
if api("GET", RELEASE)["rulesetName"] != release["rulesetName"]:
    raise SystemExit("Production changed during deploy. Retry after review.")
result = api("PATCH", RELEASE, {"release": {"name": RELEASE, "rulesetName": new["name"]},
                                "updateMask": "rulesetName"})
if result["rulesetName"] != new["name"]:
    raise SystemExit("Unexpected release response; check Firebase console.")
print("Published Firestore rules:", result["rulesetName"])
