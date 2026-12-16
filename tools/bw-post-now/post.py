"""One-off: post a finished Benchwarmer video to Benchwarmer's YouTube now via its Buffer account (Kai, Dec 16, 2026: "Just post it now")."""
import json, os, sys, time, urllib.request

KEY = os.environ["BW_BUFFER_API_KEY"]
URL = "https://mcp.buffer.com/mcp"
sid = None
n = 0

def rpc(method, params=None, notify=False):
    global sid, n
    n += 1
    body = {"jsonrpc": "2.0", "method": method}
    if not notify:
        body["id"] = n
    if params is not None:
        body["params"] = params
    h = {"Authorization": "Bearer " + KEY, "Content-Type": "application/json",
         "Accept": "application/json, text/event-stream"}
    if sid:
        h["Mcp-Session-Id"] = sid
    r = urllib.request.urlopen(urllib.request.Request(URL, json.dumps(body).encode(), h), timeout=300)
    sid = r.headers.get("Mcp-Session-Id") or sid
    raw = r.read().decode()
    if notify:
        return None
    if raw.lstrip().startswith("{"):
        msg = json.loads(raw)
    else:
        msg = [json.loads(l[5:]) for l in raw.splitlines() if l.startswith("data:")][-1]
    if "error" in msg:
        sys.exit("RPC error: " + json.dumps(msg["error"]))
    return msg["result"]

def tool(name, args):
    res = rpc("tools/call", {"name": name, "arguments": args})
    text = "".join(c.get("text", "") for c in res.get("content", []))
    print(f"--- {name}: {text[:1500]}")
    if res.get("isError"):
        sys.exit(f"{name} failed")
    try:
        return json.JSONDecoder().raw_decode(text)[0]
    except Exception:
        return text

rpc("initialize", {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "bw-post-now", "version": "1"}})
rpc("notifications/initialized", notify=True)

acct = tool("get_account", {})
org = acct["organizations"][0]["organizationId"]
chans = tool("list_channels", {"organizationId": org})
yt = [c for c in chans if c["service"] == "youtube"]
if len(yt) != 1:
    sys.exit("expected one YouTube channel, got %d" % len(yt))
yt = yt[0]["id"]

title = os.environ["TITLE"]
# Guard against a double post: stop if this title is already scheduled, sending or sent today.
posts = tool("list_posts", {"organizationId": org, "channelIds": [yt], "first": 20,
                            "createdAt": {"start": "2026-12-16T00:00:00-07:00"},
                            "status": ["scheduled", "sending", "sent"]})
if title.split(":")[0] in json.dumps(posts):
    sys.exit("A Purdy post already exists on Benchwarmer's YouTube today; not posting again.")

asset = tool("upload_asset", {"organizationId": org, "url": os.environ["VIDEO_URL"], "name": "purdy-long.mp4"})
aid = asset["id"]
for _ in range(60):
    if asset.get("status") == "ready":
        break
    time.sleep(10)
    asset = tool("list_assets", {"organizationId": org, "ids": [aid]})
    asset = asset[0] if isinstance(asset, list) else asset.get("assets", [asset])[0]
if asset.get("status") != "ready":
    sys.exit("asset never became ready: " + json.dumps(asset)[:500])

post = tool("create_post", {
    "organizationId": org, "channelId": yt, "schedulingType": "automatic", "mode": "shareNow",
    "text": os.environ["DESCRIPTION"],
    "assets": [{"video": {"id": aid}}],
    "metadata": {"youtube": {"type": "regularVideo", "title": title, "categoryId": "17",
                             "privacy": "public", "madeForKids": False, "isAiGenerated": True}},
})
print("POSTED:", json.dumps(post)[:800])
