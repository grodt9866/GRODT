#!/usr/bin/env python3
"""SIMPLE ranking carousel (Kai, Dec 20, 2026: "there's still too much going on each page and it's hard to understand.
Make it more simple"). This is the ONLY way ranking carousels are made. It always builds the same 4 slides:
  1 hook + #1 and #2   2 the top 3   3 the top 5   4 one question + FOLLOW FOR MORE
A slide holds a headline, one line saying what the number is, and bars with a name and ONE number. Nothing else fits, on purpose.

  python3 simple.py data.json slides.json     then build_carousel.py + render.mjs as usual (snap 0 1 2 3)
data.json: {"stat": "Receiving yards in one game, 2026",      what the number is, in plain words (max 7 words)
            "hook": "Chase had *231 yards* in one game",      max 8 words, names #1 (use *word* for orange)
            "ask":  "Will anyone beat *231*?",                max 7 words, same stat
            "players": [{"name": "Ja'Marr Chase", "team": "CIN", "value": 231}, ...]}   exactly 5, highest first
"""
import json, re, sys
from teambars import TEAMS, _esc, _lum

W, LABEL, VALUE = 920, 100, 190


def words(s): return len(re.findall(r"[^\s*]+", s.replace('*', '')))


def check(d):
    e, p = [], d.get('players', [])
    for k, n in (('stat', 7), ('hook', 8), ('ask', 7)):
        if not d.get(k): e.append(f'missing "{k}"')
        elif words(d[k]) > n: e.append(f'"{k}" is {words(d[k])} words, the limit is {n}: {d[k]}')
    if len(p) != 5: e.append(f'needs exactly 5 players, has {len(p)}')
    for x in p:
        if set(x) - {'name', 'team', 'value'}: e.append(f'{x.get("name")}: only name, team and value are allowed (no opponent, week, note or second number)')
        if x.get('team') not in TEAMS: e.append(f'{x.get("name")}: unknown team {x.get("team")}')
        if not isinstance(x.get('value'), (int, float)): e.append(f'{x.get("name")}: value must be one number')
    if not e:
        v = [x['value'] for x in p]
        if v != sorted(v, reverse=True): e.append('players must go from highest to lowest')
        if v[-1] <= 0 or v[-1] < .4 * v[0]: e.append("#5 is under 40% of #1, so the name won't fit its bar: pick another stat")
        last = p[0]['name'].split()[-1].lower()
        if last not in d['hook'].lower(): e.append('the hook must name #1')
    if e: sys.exit('TOO MUCH OR WRONG:\n- ' + '\n- '.join(e))


def near(a, b):
    f = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return sum((x - y) ** 2 for x, y in zip(f(a), f(b))) ** .5 < 70


def fills(players):
    """Team colour per bar (a near-black primary uses the team's second colour); if it nearly matches a bar already used, that team's second colour is used instead."""
    out = []
    for x in players:
        t = TEAMS[x['team']]; c = t['p']
        if _lum(c) < .04 and _lum(t['a']) >= .04: c = t['a']  # near-black primary vanishes on the dark slide: use the team's own second colour
        same_team = next((o for q, o in zip(players, out) if q['team'] == x['team']), None)
        if same_team: c = same_team
        elif any(near(c, o) for o in out) and not any(near(t['a'], o) for o in out): c = t['a']
        out.append(c)
    return out


def ranks(players):
    v = [x['value'] for x in players]
    return [f"{'T' if v.count(a) > 1 else ''}{v.index(a) + 1}" for a in v]


def bars(d, n, row, gap):
    p = d['players']; cols, rk, span = fills(p), ranks(p), W - LABEL - VALUE
    h = n * (row + gap) - gap
    size = min(row * .46, 84)
    o = [f'<svg viewBox="0 0 {W} {h}" xmlns="http://www.w3.org/2000/svg" style="height:auto">']
    for i in range(n):
        x, y = p[i], i * (row + gap); w = span * x['value'] / p[0]['value']; c = cols[i]
        ink = '#111820' if _lum(c) > .3 else '#FFFFFF'
        fs = min(size, (w - 48) / (.47 * len(x['name'])))
        edge = ' stroke="#687684" stroke-width="4"' if _lum(c) < .03 else ''
        mid = y + row / 2
        o.append(f'<text x="{LABEL - 20}" y="{mid + 21}" text-anchor="end" font-family="Anton" font-size="58" fill="#9AA6B2">{rk[i]}</text>'
                 f'<rect x="{LABEL}" y="{y + 2}" width="{w:.1f}" height="{row - 4}" rx="14" fill="{c}"{edge}/>'
                 f'<text x="{LABEL + 26}" y="{mid + fs * .36:.1f}" font-family="Anton" font-size="{fs:.1f}" fill="{ink}">{_esc(x["name"].upper())}</text>'
                 f'<text x="{LABEL + w + 22:.1f}" y="{mid + 31}" font-family="Anton" font-size="86" fill="#F4F4F4">{x["value"]:g}</text>')
    return ''.join(o) + '</svg>'


def slides(d):
    s = [(2, d['hook'], 270, 44), (3, 'The *top 3*', 250, 40), (5, 'The *top 5*', 158, 26)]
    out = [{'kind': 'simple', 'head': h, 'sub': d['stat'], 'svg': bars(d, n, r, g),
            'text': h.replace('*', ''), 'visual': f'{n} team-colour bars, name + one number each'} for n, h, r, g in s]
    out.append({'kind': 'simple ask', 'head': d['ask'], 'sub': 'Follow for more', 'text': d['ask'].replace('*', '') + ' Follow for more.',
                'visual': 'one question, nothing else'})
    return out


if __name__ == '__main__':
    d = json.load(open(sys.argv[1])); check(d)
    json.dump(slides(d), open(sys.argv[2], 'w'), indent=1, ensure_ascii=False); print('OK 4 simple slides')
