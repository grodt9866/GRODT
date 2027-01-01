#!/usr/bin/env python3
"""GUESS THE PLAYER slideshow (Kai, Dec 26, 2026: "slideshows of guess the player and then add in some clues every slide
until eventually you get it. They should be niche and not stat entirely based").
THE DARE (Kai, Jan 1, 2027: the slides "need to have guess the player on the front or something to provoke the watcher to guess in the least
amount of slides possible"): the cover says GUESS THE PLAYER IN THE FEWEST SLIDES, big, and the last slide asks HOW MANY SLIDES DID YOU NEED?
Always 7 slides: cover, 5 clues (hard to easy, every earlier clue stays on screen), the answer. He wears a plain
gray practice uniform with a "?" on every slide until the last, where his team colors, number and name show at once.
NO SLOW REVEAL (Kai, Dec 27, 2026: "the slow reveal doesn't make sense if it's just an animation"): the drawing can't give a
player away, so nothing uncovers bit by bit. The clues and the big prop do the work.
RELEVANT PLAYERS (same message: "pick players that are more relevant"): "active" and "relevant" are required, see below.

SLANDER + "HE" (Kai, Dec 28, 2026: "name the nfl player with some slander too like 'he lost to the bills in the last 5 times he
played them' always use 'he' instead of my or I"): every clue uses he/his/him, at least 3 clues are slander, "I" and "my" are refused.

  python3 guess_player.py data.json slides.json      then build_carousel.py + render.mjs (snap 0 1 2 3 4 5 6)
data.json: see example-guess-player.json
  n        series number (highest n in $AUD/brands/benchwarmer/data/guess-the-player.json + 1)
  name     the answer, "nickname" optional; number = jersey number; line = team, position, years (max 7 words)
  colors   {"j": jersey, "p": pants, "h": helmet, "s": socks, "t": trim, "n": number}   colors only, no logos
  active   true: he is on an NFL roster this season. No retired players (Charles Tillman, #1, was too old and niche)
  relevant {"why": what he did or is in the news for in the last 14 days, max 20 words, "url": the page we opened}
  clues    5 of {"text": max 13 words with he/his/him; "slander": true on at least 3 (true, football only, 2 sources); use *word* for orange; "icon": name in ICONS or "art": own svg drawn in a 200x200 box;
                 "label": max 2 words; "stat": true if it is a number from the field}
  hook     {"text": max 8 words, the strangest true thing about him, "icon"}: the cover. Never repeat it as a clue
  pose     optional per clue and for the answer: carry, low, hug, show, punch, stand (a different one on every slide)
  ask      always "How many slides did you need?" (pays off the cover's dare)
  answer_prop  optional clue number (1-5): the answer slide holds that clue's prop again (Audrey: call back the biggest prop)
  answer_art   optional svg (200x200) for the answer slide's prop, e.g. that prop shifted so the glove grips it
  level    optional cover difficulty: EASY, MEDIUM or HARD, rated honestly (Scout, Dec 27, 2026: every top guess-the-player
           cover shows one; knowledge/similar-pages-2026-12-23.md)
"""
import json, re, sys

OR, WH, INK, BG = '#FF762E', '#F6F4EE', '#0B1016', '#111820'
esc = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
plain = lambda s: s.replace('*', '')
nw = lambda s: len(plain(s).split())

BALL = '<g transform="rotate({r} {x} {y})"><path d="M{a} {y}Q{x} {t} {b} {y}Q{x} {u} {a} {y}Z" fill="#9a5227" stroke="#0B1016" stroke-width="4"/><path d="M{c} {y}H{d}" stroke="#F6F4EE" stroke-width="5"/><path d="M{x} {e}V{f}M{g} {e}V{f}M{h} {e}V{f}" stroke="#F6F4EE" stroke-width="4"/></g>'
def ball(x, y, r, rot=-25): return BALL.format(r=rot, x=x, y=y, a=x-r, b=x+r, t=y-r*1.2, u=y+r*1.2, c=x-r*.42, d=x+r*.42, e=y-r*.18, f=y+r*.18, g=x-r*.24, h=x+r*.24)
# every icon is drawn in a 200x200 box. Hands are round (never fingers). No real logos, seals or badges.
ICONS = {
 'suitcase': '<path d="M72 62V44q0-10 10-10h36q10 0 10 10v18" fill="none" stroke="#F6F4EE" stroke-width="10"/><rect x="30" y="60" width="140" height="104" rx="16" fill="#C9793B"/><rect x="52" y="60" width="12" height="104" fill="#7d4520"/><rect x="136" y="60" width="12" height="104" fill="#7d4520"/><rect x="78" y="84" width="44" height="30" rx="5" fill="#F6F4EE" transform="rotate(-8 100 99)"/><circle cx="100" cy="138" r="11" fill="#5FD08A"/>',
 'school': '<path d="M24 92 100 46l76 46z" fill="#C8483C"/><rect x="36" y="90" width="128" height="74" fill="#E9DFC9"/><rect x="86" y="118" width="28" height="46" fill="#7d4520"/><rect x="50" y="106" width="22" height="22" fill="#4FA3FF"/><rect x="128" y="106" width="22" height="22" fill="#4FA3FF"/><path d="M100 46V18h30l-8 9 8 9h-30" fill="#FF762E" stroke="#F6F4EE" stroke-width="4"/><circle cx="100" cy="78" r="9" fill="#F6F4EE"/>',
 'gumbo': '<path d="M66 60q-14-14 0-28M100 54q-14-14 0-28M134 60q-14-14 0-28" stroke="#F6F4EE" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/><ellipse cx="100" cy="82" rx="68" ry="17" fill="#B5432A"/><circle cx="78" cy="80" r="8" fill="#F0A54A"/><circle cx="116" cy="84" r="8" fill="#5FD08A"/><circle cx="98" cy="76" r="6" fill="#F6F4EE"/><path d="M32 84q0 86 68 86t68-86q-20 20-68 20T32 84z" fill="#59626d"/><path d="M32 96H14M168 96h18" stroke="#59626d" stroke-width="12" stroke-linecap="round"/>',
 'badge': '<path d="M100 20l66 22v54q0 54-66 84Q34 150 34 96V42z" fill="#F0B83C"/><path d="M100 36l50 17v44q0 41-50 65-50-24-50-65V53z" fill="#1B2D4F"/><path d="M100 62l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#F0B83C"/>',
 'punch': ball(136, 78, 44, -30) + '<path d="M16 150l52-34" stroke="#F6F4EE" stroke-width="34" stroke-linecap="round"/><circle cx="84" cy="106" r="33" fill="#E5383B"/><path d="M62 128l-14-22" stroke="#F6F4EE" stroke-width="9"/><path d="M104 48l-6-24M132 26l6-20M88 62l-24-12" stroke="#FFD23F" stroke-width="8" stroke-linecap="round"/>',
 'peanut': '<g transform="rotate(28 100 100)"><path d="M100 18c34 0 46 26 40 50-4 16-6 22 0 36 12 30 2 78-40 78s-52-48-40-78c6-14 4-20 0-36-6-24 6-50 40-50z" fill="#D9A15B" stroke="#8a5a2a" stroke-width="6"/><path d="M84 40v36M100 32v48M116 40v36M82 116v44M100 110v60M118 116v44M72 60h56M68 138h64" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>',
 'trophy': '<path d="M60 30h80v40q0 44-40 50-40-6-40-50z" fill="#F0B83C"/><path d="M60 42H36q0 40 30 44M140 42h24q0 40-30 44" stroke="#F0B83C" stroke-width="10" fill="none"/><rect x="90" y="116" width="20" height="30" fill="#c98f1f"/><rect x="60" y="146" width="80" height="22" rx="5" fill="#59626d"/>',
 'draft': '<rect x="38" y="24" width="124" height="152" rx="10" fill="#F6F4EE"/><path d="M58 54h84M58 82h84M58 110h56" stroke="#8d959c" stroke-width="9" stroke-linecap="round"/><path d="M62 146l14 14 30-34" stroke="#FF762E" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 'music': '<path d="M76 146V44l80-18v100" stroke="#FF762E" stroke-width="13" fill="none"/><ellipse cx="56" cy="148" rx="24" ry="18" fill="#FF762E"/><ellipse cx="136" cy="128" rx="24" ry="18" fill="#FF762E"/>',
 'basketball': '<circle cx="100" cy="100" r="74" fill="#E8792B" stroke="#0B1016" stroke-width="7"/><path d="M26 100h148M100 26v148M48 46q44 54 0 108M152 46q-44 54 0 108" stroke="#0B1016" stroke-width="7" fill="none"/>',
 'baseball': '<circle cx="100" cy="100" r="74" fill="#F6F4EE"/><path d="M50 46q40 54 0 108M150 46q-40 54 0 108" stroke="#E5383B" stroke-width="8" fill="none" stroke-dasharray="13 8"/>',
 'plane': '<path d="M20 112l160-62q14-2 6 12L60 152l-14-6 34-36-46 14z" fill="#4FA3FF"/>',
 'book': '<path d="M100 48Q64 26 22 40v116q42-14 78 8 36-22 78-8V40q-42-14-78 8z" fill="#F6F4EE"/><path d="M100 48v116" stroke="#8d959c" stroke-width="7"/>',
 'cart': '<path d="M20 40h26l20 82h84l20-60H54" stroke="#F6F4EE" stroke-width="11" fill="none" stroke-linejoin="round"/><circle cx="78" cy="150" r="14" fill="#FF762E"/><circle cx="140" cy="150" r="14" fill="#FF762E"/>',
 'tv': '<rect x="24" y="44" width="152" height="106" rx="12" fill="#59626d"/><rect x="38" y="58" width="124" height="78" fill="#4FA3FF"/><path d="M70 172h60M100 150v22" stroke="#59626d" stroke-width="12"/>',
 'star': '<path d="M100 20l24 54 58 6-44 40 13 58-51-30-51 30 13-58-44-40 58-6z" fill="#F0B83C"/>',
}

FIRST = re.compile(r"\b(?:I(?:['’](?:m|ve|d|ll))?|[Mm]y|[Mm]e|[Mm]ine|[Mm]yself|MY|ME|MINE|MYSELF)\b")
HE = re.compile(r"\b(?:he|his|him|himself)\b", re.I)

ASK = 'How many slides did you need?'

def check(d):
    e = []
    for w, t in [('hook', (d.get('hook') or {}).get('text', '')), ('ask', d.get('ask', ''))] + [(f'clue {i}', x.get('text', '') + ' ' + x.get('label', '')) for i, x in enumerate(d.get('clues') or [], 1)]:
        if FIRST.search(plain(t)): e.append(f'{w}: say "he", never "I" or "my" (Kai, Dec 28, 2026)')
    for k in ('n', 'hook', 'name', 'number', 'line', 'colors', 'clues', 'ask'):
        if d.get(k) in (None, '', []): e.append(f'missing "{k}"')
    if not d.get('example'):  # the example file is the old #1, kept only to show the data format
        if d.get('active') is not True: e.append('"active" must be true: a player on a roster this season (Kai, Dec 27, 2026: more relevant players)')
        w = d.get('relevant') or {}
        if not w.get('why') or nw(w['why']) > 20 or not str(w.get('url', '')).startswith('http'): e.append('"relevant" needs "why" (max 20 words, last 14 days) and "url"')
    c = d.get('clues') or []
    if len(c) != 5: e.append(f'needs exactly 5 clues, has {len(c)}')
    if sum(bool(x.get('stat')) for x in c) > 3: e.append('only 3 clues may be a stat (Kai: "niche and not stat entirely based")')
    if sum(bool(x.get('slander')) for x in c) < 3: e.append('at least 3 clues must be slander (Kai, Dec 28, 2026)')
    parts = [p.lower() for p in re.findall(r"[A-Za-z'-]{3,}", d.get('name', '') + ' ' + d.get('nickname', ''))]
    for i, x in enumerate(c, 1):
        if nw(x.get('text', '')) > 13 or not x.get('text'): e.append(f'clue {i}: 1 to 13 words')
        if not HE.search(plain(x.get('text', ''))): e.append(f'clue {i}: must say he, his or him')
        if not x.get('label') or nw(x['label']) > 2: e.append(f'clue {i}: label of 1 or 2 words')
        if x.get('icon') not in ICONS and not x.get('art'): e.append(f'clue {i}: icon must be one of {sorted(ICONS)} or give "art"')
        if any(re.search(rf'\b{re.escape(p)}\b', (x.get('text', '') + ' ' + x.get('label', '')).lower()) for p in parts): e.append(f'clue {i} gives the name away')
    h = d.get('hook') or {}
    if not 1 <= nw(h.get('text', '')) <= 8: e.append('hook: 1 to 8 words')
    if h.get('icon') not in ICONS and not h.get('art'): e.append('hook needs an icon or art')
    if any(re.search(rf'\b{re.escape(p)}\b', h.get('text', '').lower()) for p in parts): e.append('hook gives the name away')
    if d.get('ask') != ASK: e.append(f'ask must be "{ASK}" (it pays off the cover, Kai, Jan 1, 2027)')
    if nw(d.get('line', '')) > 7: e.append('line: max 7 words')
    if set('jphstn') - set(d.get('colors') or {}): e.append('colors needs j, p, h, s, t, n')
    if e: sys.exit('FIX:\n- ' + '\n- '.join(e))

# pose -> ((left elbow, left hand), (right elbow, right hand), (prop x, y, size)) in the 420x800 figure box; round hands only
REST = ((38, 330), (60, 440))
POSES = {'stand': (REST, ((382, 330), (360, 440)), None),
         'carry': (REST, ((392, 340), (408, 470)), (412, 590, 270)),
         'show': (((30, 330), (92, 420)), ((440, 300), (446, 178)), (466, 84, 235)),
         'hug': (((30, 372), (106, 262)), ((390, 372), (314, 262)), (210, 296, 290)),
         'low': (((44, 340), (24, 460)), ((430, 320), (470, 400)), (520, 330, 250)),
         'punch': (((20, 300), (104, 336)), ((410, 236), (490, 222)), (584, 178, 165))}

HEAD = {'stand': 0, 'carry': 7, 'show': 9, 'hug': -9, 'low': 11, 'punch': 6}  # degrees: he looks at the thing he is holding
STEP = {'stand': (0, 0), 'carry': (-14, 26), 'show': (-20, 8), 'hug': (0, 0), 'low': (-24, 14), 'punch': (-34, 44)}  # weight shift: where each foot goes

GRAY = {'j': '#8b98a4', 'p': '#d5dbe0', 'h': '#77838e', 's': '#77838e', 't': '#5d6872', 'n': OR, 'skin': '#4b5661'}  # plain practice gear: no team, no skin tone

def figure(c, num=None, pose='stand', prop=''):
    """player, 420x800 box, feet at y=800, in uniform colors c. No number = "?" on his chest"""
    left, right, spot = POSES[pose]
    def body(j, p, h, s, t, skin, shoe, glove, bar):
        L = lambda pts, w, col: f'<path d="M{" L".join(f"{a} {b}" for a, b in pts)}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        o = ''
        for m, sh in zip((-1, 1), STEP[pose]):
            wide = m * sh / 2; x = lambda v: 210 + m * v
            o += L([(x(48), 470), (x(62 + wide), 610)], 92, p) + L([(x(62 + wide), 610), (x(70 + wide * 2), 742)], 62, s) + L([(x(62 + wide), 600), (x(64 + wide * 1.3), 642)], 76, p)
            o += f'<rect x="{x(76 + wide * 2) - 48}" y="748" width="96" height="48" rx="20" fill="{shoe}"/>'
        def arm(m, el, ha):
            sh = (210 + m * 128, 232); mid = (sh[0] + (el[0] - sh[0]) * .72, sh[1] + (el[1] - sh[1]) * .72)
            return L([sh, mid], 84, j) + L([mid, el, ha], 50, skin) + L([sh, mid], 84, j) + f'<circle cx="{ha[0]}" cy="{ha[1]}" r="35" fill="{glove}"/>'
        a = arm(-1, *left) + arm(1, *right)
        o += '' if pose == 'hug' else a
        o += f'<path d="M62 246Q66 168 150 160H270Q354 168 358 246L322 306 304 478Q210 500 116 478L98 306Z" fill="{j}"/><path d="M116 462Q210 484 304 462V486Q210 508 116 486Z" fill="{t}"/>'
        o += a if pose == 'hug' else ''
        o += f'<g transform="rotate({HEAD[pose]} 210 150)"><rect x="182" y="138" width="56" height="34" fill="{skin}"/><path d="M128 92Q128 4 210 4T292 92Q292 150 262 158H158Q128 150 128 92Z" fill="{h}"/><path d="M200 5h20v52h-20z" fill="{t}"/>'
        o += f'<path d="M150 84q60-22 120 0v40q-10 30-60 30t-60-30z" fill="{INK}"/><path d="M142 112H278M150 138H270M210 104V156" stroke="{bar}" stroke-width="9" fill="none" stroke-linecap="round"/></g>'
        return o
    d = '#05080C'
    dark = body(d, d, d, d, d, d, d, d, '#1b2530')
    lit = body(c['j'], c['p'], c['h'], c['s'], c['t'], c.get('skin', '#6a4430'), '#23282f', WH, '#cfd6dc')
    o = f'<g filter="url(#rim)">{dark}</g>{lit}'
    if num is not None: o += f'<text x="210" y="400" text-anchor="middle" font-family="Anton" font-size="170" fill="{c["n"]}" stroke="{c["t"]}" stroke-width="5" paint-order="stroke">{num}</text>'
    elif pose != 'hug': o += f'<text x="210" y="398" text-anchor="middle" font-family="Anton" font-size="170" fill="{OR}" stroke="{INK}" stroke-width="10" paint-order="stroke">?</text>'
    if prop and spot: o += f'<g transform="translate({spot[0] - spot[2] / 2} {spot[1] - spot[2] / 2}) scale({spot[2] / 200})">{prop}</g>'
    if pose == 'hug': o += ''.join(f'<path d="M{e[0]} {e[1]}L{q[0]} {q[1]}" stroke="#8ea0b0" stroke-width="60" stroke-linecap="round"/><path d="M{e[0]} {e[1]}L{q[0]} {q[1]}" stroke="{c.get("skin", "#6a4430")}" stroke-width="50" stroke-linecap="round"/>' for e, q in (left, right)) + ''.join(f'<circle cx="{x}" cy="{y_}" r="33" fill="{WH}" stroke="#8ea0b0" stroke-width="5"/>' for x, y_ in (left[1], right[1]))  # gloves on the handles
    return o

BURST = '<path d="M20 60l-26-18M10 100h-34M20 140l-26 18" stroke="#FFD23F" stroke-width="11" stroke-linecap="round"/>'
PUNCHED = BURST + ball(100, 100, 74, -30)
def art(c): return c.get('art') or ICONS[c['icon']]
def prop(c, pose): return PUNCHED if pose == 'punch' and c.get('icon') == 'punch' else art(c)

def wrap(t, size, maxw):
    out, cur, w, hot = [], [], 0, False
    for word in t.upper().split():
        on = hot or word.startswith('*'); hot = on and not re.search(r'\*\W*$', word); s = word.replace('*', '')
        ww = len(s) * .455 * size
        if cur and w + ww > maxw: out.append(cur); cur, w = [], 0
        cur.append((s, on)); w += ww + .2 * size
    return out + [cur]

def lines(t, size, maxw):
    """wrap *orange* text for Anton (about .46 em a letter), then even the lines out so no word sits alone at the end"""
    best = wrap(t, size, maxw); n = len(best); m = maxw
    while m > 200:
        m -= 15; w = wrap(t, size, m)
        if len(w) != n: break
        best = w
    return best

def text(t, x, y, size, maxw=900, anchor='start', most=3):
    while len(lines(t, size, maxw)) > most: size -= 4
    return ''.join(f'<text x="{x}" y="{y + i * size * 1.12:.0f}" text-anchor="{anchor}" font-family="Anton" font-size="{size}" fill="{WH}" xml:space="preserve">' +
                   ' '.join(f'<tspan fill="{OR if on else WH}">{esc(s)}</tspan>' for s, on in l) + '</text>' for i, l in enumerate(lines(t, size, maxw)))

def chip(i, c):
    """an earlier clue, small, down the left side"""
    x, y, r = 142, 850 + i * 190, 62
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#1b2530" stroke="#5b6873" stroke-width="5"/><g transform="translate({x - 45} {y - 45}) scale(.45)">{art(c)}</g>'
            f'<text x="{x}" y="{y + r + 40}" text-anchor="middle" font-family="Anton" font-size="34" fill="#c3ccd4">{esc(c["label"].upper())}</text>')

def lockers(floor):
    """a dim locker room behind him: one place for the whole series, so the slides feel like a set, not a template"""
    o = f'<rect y="{floor - 40}" width="1080" height="{1960 - floor}" fill="#0f1820"/>'
    for i in range(7):
        x = -30 + i * 166
        o += f'<rect x="{x}" y="640" width="154" height="{floor - 680}" fill="#22394c" stroke="#14202b" stroke-width="6"/>' + ''.join(f'<rect x="{x + 44}" y="{690 + k * 24}" width="66" height="9" rx="4" fill="#121b24"/>' for k in range(4)) + f'<rect x="{x + 126}" y="{(640 + floor) // 2 - 60}" width="11" height="52" rx="5" fill="#3b4b5a"/>'
    return o + f'<rect y="{floor - 40}" width="1080" height="10" fill="#2b3a47"/>'

def page(inner, fig, fy=700, fs=1.12, cx=560):
    return (f'<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sp" cx="{cx / 1080:.2f}" cy=".58" r=".52"><stop offset="0" stop-color="#4a5d6e"/><stop offset=".55" stop-color="#202d38"/><stop offset="1" stop-color="{BG}"/></radialGradient>'
            f'<filter id="cut" x="-25%" y="-15%" width="150%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 -.27"/></filter><filter id="rim" x="-30%" y="-15%" width="160%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#8ea0b0"/><feComposite operator="in" in2="d"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
            f'<rect width="1080" height="1920" fill="{BG}"/>{lockers(fy + 795 * fs)}<rect width="1080" height="1920" fill="url(#sp)" opacity=".5"/><ellipse cx="{cx}" cy="{fy + 795 * fs:.0f}" rx="{290 * fs:.0f}" ry="{36 * fs:.0f}" fill="#000" opacity=".5"/>'
            f'<g transform="translate({cx - 210 * fs:.0f} {fy}) scale({fs})" filter="url(#cut)">{fig}</g><rect width="1080" height="1920" filter="url(#paper)" opacity=".16"/>{inner}</svg>')

def slides(d):
    c, cl = d['colors'], d['clues']; out = []
    add = lambda svg, txt, vis: out.append({'kind': 'gtp', 'svg': svg, 'text': plain(txt), 'visual': vis})
    top = lambda t: f'<text x="70" y="236" font-family="Anton" font-size="52" fill="{OR}" letter-spacing="2">{t}</text>'
    h = d['hook']
    tag = f'#{d["n"]}' + (f' · {esc(d["level"].upper())}' if d.get('level') else '')
    # THE DARE IS THE COVER (Kai, Jan 1, 2027): "GUESS THE PLAYER / IN THE FEWEST SLIDES" is the biggest thing on slide 1; the hook is the free first hint
    add(page(top(tag) + text('guess the player', 70, 376, 126, 920, most=1) + text('*in the fewest slides*', 70, 506, 104, 920, most=1)
             + text(plain(h['text']), 70, 612, 64, 900, most=2),
             figure(GRAY, pose=h.get('pose', 'show'), prop=art(h)), 740, 1.14, 480),
        f'Guess the player in the fewest slides. #{d["n"]}. {h["text"]}', 'player in plain gray gear holding the hook object, question mark on his chest')
    for i, x in enumerate(cl):
        pips = ''.join(f'<rect x="{610 + j * 62}" y="198" width="50" height="16" rx="8" fill="{OR if j <= i else "#3a4651"}"/>' for j in range(5))
        ps = x.get('pose') or ['carry', 'low', 'hug', 'show', 'show'][i]
        fig = figure(GRAY, pose=ps, prop=prop(x, ps))
        add(page(top(f'CLUE {i + 1} OF 5') + pips + text(x['text'], 70, 380, 124, 850) + ''.join(chip(j, cl[j]) for j in range(i)), fig, 705, 1.06 if ps == 'punch' else 1.17, {'punch': 476, 'low': 470}.get(ps, 550)),
            x['text'], f'player with {x["label"]} prop, plain gray gear, earlier clues small on the left')
    nm = d['name'].upper().split(' ', 1); size = min(180, int(860 / (.47 * max(map(len, nm)))))
    nick = f'<text x="70" y="250" font-family="Anton" font-size="62" fill="{OR}">“{esc(d["nickname"].upper())}”</text>' if d.get('nickname') else top('THE ANSWER')
    y2 = 270 + size * 2.1
    add(page(nick + ''.join(f'<text x="70" y="{270 + size * (1 + 1.1 * k):.0f}" font-family="Anton" font-size="{size}" fill="{WH}">{esc(w)}</text>' for k, w in enumerate(nm))
             + f'<text x="70" y="{y2 + 74:.0f}" font-family="Anton" font-size="46" fill="#c3ccd4">{esc(d["line"].upper())}</text>'
             + text(d['ask'], 70, 1660, 64, 760, most=1) + f'<text x="70" y="1740" font-family="Anton" font-size="58" fill="{OR}">FOLLOW FOR MORE</text>',
             figure(c, d['number'], pose=d.get('pose', 'show'), prop=d.get('answer_art') or art(d['clues'][d['answer_prop'] - 1]) if d.get('answer_art') or d.get('answer_prop') else PUNCHED if d.get('pose') == 'punch' else ball(100, 100, 80)), 790, .98, 440),
        f'{d["name"]}. {d["line"]}. {d["ask"]} Follow for more.', 'full uniform colors, number and name')
    return out

if __name__ == '__main__':
    d = json.load(open(sys.argv[1])); check(d)
    json.dump(slides(d), open(sys.argv[2], 'w'), indent=1, ensure_ascii=False); print('OK 7 slides')
