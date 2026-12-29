# Team-colored bar chart for Benchwarmer stat carousels (Kai, Dec 16, 2026: "make the bar chart the color of their team").
# Each bar = the player's team main color, outlined in the team accent, so fans know who it is before reading the name.
# Colors only: no logos, no badges.
#
#   from teambars import chart
#   svg = chart([{"rank": 1, "name": "Jahmyr Gibbs", "team": "DET", "value": 352.9}, ...], state=...)
#   bar keys: rank, name, team (abbr in teams.json), value, show ("full" | "dim" | "hidden"), note (text right of value)
#   python3 teambars.py bars.json > chart.svg   (bars.json = list of bars)
import json, os, sys

TEAMS = {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'teams.json'))).items() if not k.startswith('_')}


def _lum(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    f = lambda c: c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b)


def _esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def chart(bars, width=940, row=118, gap=22, label_w=92, value_w=176, scale_hi=None):
    """scale_hi: optional fixed top of scale; bars are then drawn from zero (w = span * value / scale_hi), same scale on every slide."""
    """Horizontal bars, longest = highest value. Returns an <svg> string (viewBox width x height)."""
    vals = [b['value'] for b in bars]
    hi, lo = max(vals), min(vals)
    span = width - label_w - value_w
    base = span * .74  # shortest bar still fits a name
    h = len(bars) * (row + gap) - gap
    out = [f'<svg viewBox="0 0 {width} {h}" xmlns="http://www.w3.org/2000/svg">']
    for i, b in enumerate(bars):
        y = i * (row + gap)
        w = span * b['value'] / scale_hi if scale_hi else base + (span - base) * ((b['value'] - lo) / (hi - lo) if hi > lo else 1)
        show = b.get('show', 'full')
        if 'rank' in b:
            out.append(f'<text x="{label_w - 14}" y="{y + row / 2 + 20}" text-anchor="end" font-family="Anton" font-size="58" '
                       f'fill="{"#F4F4F4" if show != "hidden" else "#687684"}">#{b["rank"]}</text>')
        if show == 'hidden':
            out.append(f'<rect x="{label_w + 3}" y="{y + 3}" width="{span * .62}" height="{row - 6}" rx="12" fill="none" '
                       f'stroke="#687684" stroke-width="4" stroke-dasharray="14 10"/>'
                       f'<text x="{label_w + span * .31}" y="{y + row / 2 + 22}" text-anchor="middle" font-family="Anton" font-size="64" fill="#687684">?</text>')
            continue
        t = TEAMS[b['team']]
        op = '1' if show == 'full' else '.5'
        ink = '#111820' if _lum(t['p']) > .35 else '#FFFFFF'
        out.append(f'<g opacity="{op}"><rect x="{label_w + 3}" y="{y + 3}" width="{w - 6}" height="{row - 6}" rx="12" fill="{t["p"]}" '
                   f'stroke="{t["a"]}" stroke-width="6"/>'
                   f'<rect x="{label_w + w - 30}" y="{y + 3}" width="24" height="{row - 6}" fill="{t["a"]}"/>'
                   f'<text x="{label_w + 30}" y="{y + row / 2 + 19}" font-family="Anton" font-size="{min(56, (w - 60) / (.45 * len(b["name"]))):.0f}" '
                   f'fill="{ink}">{_esc(b["name"].upper())}</text>'
                   f'<text x="{label_w + w + 18}" y="{y + row / 2 + 22}" font-family="Anton" font-size="64" fill="#F4F4F4">{_esc(b["value"])}</text>')
        if b.get('note'):
            out.append(f'<text x="{label_w + w + 18}" y="{y + row - 4}" font-family="Anton" font-size="30" fill="#FF762E">{_esc(b["note"])}</text>')
        out.append('</g>')
    out.append('</svg>')
    return ''.join(out)


if __name__ == '__main__':
    print(chart(json.load(open(sys.argv[1]))))
