#!/usr/bin/env python3
"""Motion edit for a TikTok Shop product video, built only from the REAL product photo.

No AI touches the product: the seller's photo is cut out once and moved as a layer,
so every frame matches the real product. Motion comes from parallax (scene and product
move at different speeds), a slight 3D tilt, handheld drift, a light sweep, optional
particles, pop-in captions, whip cuts and SFX.

Usage:  python3 motion.py config.json
Config (JSON):
{
  "out": "/home/claude/out.mp4",
  "product": "/path/product_on_white.png",      # real seller photo on a plain background, or an RGBA cutout
  "fps": 30, "font": "/usr/share/fonts/opentype/inter/Inter-Bold.otf",
  "disclosure": "#ad · I earn a commission if you buy",
  "beats": [
    {"type": "scene", "bg": "/path/scene.jpg", "sec": 2.4, "x": 0.58, "base": 0.72, "width": 0.46,
     "particles": "snow", "caption": ["dead truck battery at 5am? 🥶"], "accent": true},
    {"type": "photo", "src": "/path/listing_photo.png", "crop": [0,150,1320,1040], "sec": 1.6,
     "caption": ["4000A peak ⚡", "starts all gas + up to 8.0L diesel"]},
    {"type": "scene", "bg": "/path/room.jpg", "sec": 2.7, "x": 0.5, "base": 0.86, "width": 0.44,
     "sweep": true, "caption": ["4-in-1 for under $45 🎄"], "cta": "tap the link below 👇"}
  ]
}
"""
import json, subprocess, sys, wave
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
RED = (230, 30, 50)


def load_cutout(path):
    im = Image.open(path)
    if im.mode == "RGBA" and np.array(im)[:, :, 3].min() < 250:
        rgba = np.array(im)
    else:  # GrabCut on a plain background, then fill interior holes (screens, LEDs)
        bgr = cv2.cvtColor(np.array(im.convert("RGB")), cv2.COLOR_RGB2BGR)
        h, w = bgr.shape[:2]
        m = np.zeros((h, w), np.uint8); a = np.zeros((1, 65)); b = np.zeros((1, 65))
        cv2.grabCut(bgr, m, (int(w * .03), int(h * .03), int(w * .94), int(h * .94)), a, b, 6, cv2.GC_INIT_WITH_RECT)
        m = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        m = np.where(lab == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
        cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        m = np.zeros_like(m); cv2.drawContours(m, cnts, -1, 255, -1)
        rgba = np.dstack([cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB), cv2.GaussianBlur(m, (3, 3), 0)])
    ys, xs = np.where(rgba[:, :, 3] > 0)
    return Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1])


def cover(img, w=W, h=H, pad=1.12):
    s = max(w / img.width, h / img.height) * pad   # extra margin so parallax never shows an edge
    img = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS)
    return np.array(img.convert("RGB"))


def wrap(lines, n=24):
    out = []
    for line in lines:
        cur = ""
        for w in line.split():
            if cur and len(cur) + 1 + len(w) > n: out.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        if cur: out.append(cur)
    return out


def text_img(lines, size, font, fill=(255, 255, 255), fg=(0, 0, 0), n=24):
    lines = wrap(lines, n)
    f = ImageFont.truetype(font, size); ef = ImageFont.truetype(EMOJI, 109)
    rows = []
    for line in lines:
        parts, w = [], 0
        for ch in line:
            if ord(ch) >= 0x1F000 or 0x2600 <= ord(ch) <= 0x27BF:
                e = Image.new("RGBA", (136, 128)); ImageDraw.Draw(e).text((0, 0), ch, font=ef, embedded_color=True)
                e = e.crop(e.getbbox()).resize((int(size * 1.05),) * 2, Image.LANCZOS); parts.append(e); w += e.width + 6
            else:
                if parts and isinstance(parts[-1], str): parts[-1] += ch
                else: parts.append(ch)
                w += 0
        asc, desc = f.getmetrics(); lh = asc + desc
        width = sum(int(f.getlength(p)) if isinstance(p, str) else p.width + 6 for p in parts)
        r = Image.new("RGBA", (width + 4, lh)); d = ImageDraw.Draw(r); x = 0
        for p in parts:
            if isinstance(p, str): d.text((x, 0), p, font=f, fill=fg + (255,)); x += int(f.getlength(p))
            else: r.alpha_composite(p, (x + 3, int(lh / 2 - p.height / 2))); x += p.width + 6
        rows.append(r)
    px, py = int(size * .42), int(size * .18)
    tw = max(r.width for r in rows) + 2 * px; th = sum(r.height + 2 * py for r in rows)
    out = Image.new("RGBA", (tw, th)); d = ImageDraw.Draw(out); y = 0
    for r in rows:
        bw, bh = r.width + 2 * px, r.height + 2 * py; x = (tw - bw) // 2
        d.rounded_rectangle((x, y, x + bw, y + bh + 2), radius=int(size * .32), fill=fill + (255,))
        out.alpha_composite(r, (x + px, y + py)); y += bh
    return out


def ease(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3


def pop(frame, ov, cy, t):
    if t <= 0: return frame
    sc = .55 + .45 * ease(t) + (.08 * np.sin(np.pi * t) if t < 1 else 0)
    o = ov.resize((max(1, int(ov.width * sc)), max(1, int(ov.height * sc))), Image.LANCZOS)
    if t < 1:
        a = np.array(o); a[:, :, 3] = (a[:, :, 3] * min(1, t * 1.5)).astype(np.uint8); o = Image.fromarray(a)
    im = Image.fromarray(frame).convert("RGBA"); im.alpha_composite(o, ((W - o.width) // 2, int(cy - o.height / 2)))
    return np.array(im.convert("RGB"))


def match_product(prod, bg_region):
    """Colour-match the cutout to the scene: gain to scene brightness, slight tint, rim light."""
    arr = np.array(prod).astype(np.float32)
    mean = bg_region.reshape(-1, 3).mean(0)
    gain = float(np.clip(mean.mean() / 95, .62, 1.0))
    arr[:, :, :3] *= gain * (.9 + .1 * mean / max(mean.mean(), 1))
    a = arr[:, :, 3] / 255
    rim = np.clip(a - np.roll(cv2.erode(a, np.ones((7, 7))), 6, axis=1), 0, 1)
    arr[:, :, :3] += (mean / max(mean.mean(), 1) * 200) * .22 * rim[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def tilt(rgba, ang):
    """Small perspective tilt (degrees) so the product feels 3D while staying the same object."""
    h, w = rgba.shape[:2]; d = np.tan(np.radians(ang)) * h * .15
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    dst = np.float32([[0, max(0, d)], [w, max(0, -d)], [w, h - max(0, -d)], [0, h - max(0, d)]])
    return cv2.warpPerspective(rgba, cv2.getPerspectiveTransform(src, dst), (w, h), flags=cv2.INTER_LINEAR)


def render(cfg):
    fps = cfg.get("fps", 30); font = cfg.get("font", "/usr/share/fonts/opentype/inter/Inter-Bold.otf")
    prod0 = load_cutout(cfg["product"])
    disc = text_img([cfg["disclosure"]], 40, font, n=60) if cfg.get("disclosure") else None
    rng = np.random.default_rng(3); frames_total = 0; cuts = []; pops = []
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", cfg["out"] + ".silent.mp4"], stdin=subprocess.PIPE)
    for bi, b in enumerate(cfg["beats"]):
        n = int(b["sec"] * fps); start = frames_total; cuts.append(start)
        caps = [text_img(b["caption"], 60, font)] if b.get("caption") else []
        if b.get("accent") and caps: caps = [text_img(b["caption"], 62, font, fill=RED, fg=(255, 255, 255))]
        cta = text_img([b["cta"]], 60, font, fill=RED, fg=(255, 255, 255)) if b.get("cta") else None
        if b["type"] == "photo":
            src = Image.open(b["src"]).convert("RGB")
            if b.get("crop"): src = src.crop(tuple(b["crop"]))
            bgimg = cover(src, pad=1.0)
            bgimg = cv2.GaussianBlur(bgimg, (0, 0), 40) * .45
            # listing photo fills most of the frame (zoom > 1 crops the sides), then pans across it
            zf = b.get("zoom", 1.4); s = W * zf / src.width
            fg = np.array(src.resize((int(W * zf), int(src.height * s)), Image.LANCZOS))
            bgu = bgimg.astype(np.uint8)[:H, :W]; fgy = min(H - fg.shape[0], max(560, (H - fg.shape[0]) // 2 + 160))
        else:
            big = cover(Image.open(b["bg"]))
            bh, bw = big.shape[:2]
            pw = int(W * b.get("width", .45)); ps = pw / prod0.width
            pimg = prod0.resize((pw, int(prod0.height * ps)), Image.LANCZOS)
            cx0, base_y = int(W * b.get("x", .5)), int(H * b.get("base", .75))
            region = big[(bh - H) // 2 + base_y - pimg.height:(bh - H) // 2 + base_y, (bw - W) // 2 + cx0 - pw // 2:(bw - W) // 2 + cx0 + pw // 2]
            pimg = np.array(match_product(pimg, region))
            snow = [[rng.uniform(0, W), rng.uniform(0, H), rng.uniform(2, 6), rng.uniform(3, 9), rng.uniform(-1.5, 1.5)] for _ in range(140)]
        for k in range(n):
            t = k / max(n - 1, 1)
            if b["type"] == "photo":
                fr = bgu.copy(); ox = int((fg.shape[1] - W) * (.15 + .7 * t)) if b.get("pan", True) else (fg.shape[1] - W) // 2
                fr[fgy:fgy + fg.shape[0]] = fg[:, ox:ox + W]
                M = cv2.getRotationMatrix2D((W / 2, fgy + fg.shape[0] / 2), 0, 1 + .06 * t)
                fr = cv2.warpAffine(fr, M, (W, H), borderMode=cv2.BORDER_REFLECT)
            else:
                # parallax: background drifts slowly, product layer moves more; handheld wobble on both
                wob = np.array([np.sin(k / 9) * 4, np.cos(k / 11) * 3])
                ox = int((bw - W) / 2 - 40 + 80 * t + wob[0]); oy = int((bh - H) / 2 + wob[1])
                fr = np.ascontiguousarray(big[oy:oy + H, ox:ox + W]).copy()
                z = 1 + .06 * t + (.12 * (1 - ease(k / 6)) if bi == 0 else 0)   # slam-in on the first beat
                p = tilt(pimg, -3 + 6 * t)
                p = cv2.resize(p, (int(p.shape[1] * z), int(p.shape[0] * z)))
                px = int(cx0 - p.shape[1] / 2 - 70 * t + wob[0] * 1.6); py = int(base_y - p.shape[0] + wob[1] * 1.6)
                im = Image.fromarray(fr).convert("RGBA")
                sh = Image.new("RGBA", (W, H)); ImageDraw.Draw(sh).ellipse((px - 20, base_y - 34, px + p.shape[1] + 20, base_y + 30), fill=(0, 0, 0, 150))
                im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(20)))
                im.alpha_composite(Image.fromarray(p), (px, py)); fr = np.array(im.convert("RGB"))
                if b.get("sweep"):
                    sx = int(px - 200 + (p.shape[1] + 400) * min(1, max(0, (k - 6) / (n * .5))))
                    ov = np.zeros_like(fr, np.float32); cv2.line(ov, (sx, py), (sx - 220, py + p.shape[0]), (255, 240, 220), 70)
                    mask = np.zeros(fr.shape[:2], np.float32); mask[max(py, 0):py + p.shape[0], max(px, 0):px + p.shape[1]] = 1
                    fr = np.clip(fr + cv2.GaussianBlur(ov, (0, 0), 25) * .35 * mask[..., None], 0, 255).astype(np.uint8)
                if b.get("particles") == "snow":
                    im = Image.fromarray(fr); d = ImageDraw.Draw(im)
                    for s in snow:
                        y = (s[1] + s[3] * k) % H; x = (s[0] + s[4] * k) % W; d.ellipse((x, y, x + s[2], y + s[2]), fill=(255, 255, 255))
                    fr = np.array(im)
            for ci, c in enumerate(caps):
                tt = 1.0 if (bi == 0) else (k - 2 - ci * 8) / 6
                fr = pop(fr, c, 330 + c.height // 2, tt)
            if cta is not None: fr = pop(fr, cta, 330 + sum(c.height for c in caps) + 30 + cta.height // 2, (k - 12) / 6)
            if disc is not None: fr = pop(fr, disc, 205, 1.0)
            if bi and k < 2:
                kk = 60 if k == 0 else 25; fr = cv2.filter2D(fr, -1, np.ones((1, kk), np.float32) / kk)
            ff.stdin.write(np.ascontiguousarray(fr).tobytes())
        if caps and bi: pops.append(start + 2)
        frames_total += n
    ff.stdin.close(); ff.wait()
    # SFX: whoosh on cuts, pop on captions, thump on the opening slam
    SR = 44100; aud = np.zeros(int(SR * frames_total / fps) + SR, np.float32)
    def add(sig, f, g):
        i = int(f / fps * SR); aud[i:i + len(sig)] += sig[:len(aud) - i] * g
    tt = np.arange(int(SR * .28)) / SR; wh = np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, "same") * np.sin(np.pi * tt / tt[-1]) ** 2
    tp = np.arange(int(SR * .09)) / SR; pp = np.sin(2 * np.pi * (900 - 3000 * tp) * tp) * np.exp(-tp * 40)
    tk = np.arange(int(SR * .35)) / SR; th = np.sin(2 * np.pi * (90 - 60 * tk) * tk) * np.exp(-tk * 11)
    for c in cuts[1:]: add(wh, c - 4, .5)
    for p in pops: add(pp, p, .35)
    add(th, 0, .9)
    aud = aud / max(1e-6, np.abs(aud).max()) * .6
    with wave.open(cfg["out"] + ".sfx.wav", "w") as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((aud * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", cfg["out"] + ".silent.mp4", "-i", cfg["out"] + ".sfx.wav", "-c:v", "copy",
                    "-af", "volume=4dB,alimiter=limit=0.6:level=false", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", cfg["out"]], check=True)
    print(cfg["out"])


if __name__ == "__main__":
    render(json.load(open(sys.argv[1])))
