#!/usr/bin/env python3
"""Read-only: confirms CK_BUFFER_API_KEY opens Chef Knife's Buffer and lists its channels. Never prints the key, never posts."""
import json, os, sys, urllib.error, urllib.request

KEY = os.environ.get("CK_BUFFER_API_KEY", "").strip()
if not KEY:
    sys.exit("CK_BUFFER_API_KEY is missing or empty")


def q(query, variables=None):
    r = urllib.request.Request("https://api.buffer.com", json.dumps({"query": query, "variables": variables or {}}).encode(),
                               {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json", "User-Agent": "grodt"})
    try:
        d = json.load(urllib.request.urlopen(r, timeout=30))
    except urllib.error.HTTPError as e:
        sys.exit(f"Buffer refused the key: HTTP {e.code}")
    if d.get("errors"):
        sys.exit("Buffer error: " + d["errors"][0].get("message", "")[:200])
    return d["data"]


orgs = q("{account{organizations{id name}}}")["account"]["organizations"]
found = set()
for o in orgs:
    for c in q("query($i:ChannelsInput!){channels(input:$i){id name service isDisconnected}}", {"i": {"organizationId": o["id"]}})["channels"]:
        print("org", o["id"], "| channel", c["id"], c["service"], c["name"], "| disconnected:", c["isDisconnected"])
        found.add((c["service"], c["name"].strip().lower()))
if ("tiktok", "chef.knife70") not in found:
    sys.exit("Key works, but chef.knife70 is not in this Buffer: it may be another brand's key")
print("OK: this key is Chef Knife's")
