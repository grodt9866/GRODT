"""make.py SCRIPT.txt OUT.mp4 [--frames t1,t2,...]  -> GRODT 3D narrated explainer
Script header: 'scene: NAME' (scenes/NAME.js), 'voice:', 'speed:'; then '---' and one narration line per row.
In a line, *word* = yellow keyword, {shown text|spoken text} = what the captions show vs what the voice says.
"""
import sys, os, re, json, hashlib, wave, subprocess, threading, functools, http.server, socket, base64, io, time
import numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('GRODT_KIT', '/tmp/kt')          # GRODT render kit (engine + voice model) for the narration voice
CACHE = os.path.join(HERE, 'cache'); os.makedirs(CACHE, exist_ok=True)
SR = 48000; FPS = 30


def parse(path):
    head, body = open(path).read().split('\n---\n', 1); meta = {}
    for l in head.splitlines():
        if ':' in l: k, v = l.split(':', 1); meta[k.strip()] = v.strip()
    lines = []
    for raw in [l.strip() for l in body.splitlines() if l.strip() and not l.strip().startswith('//')]:
        gm = re.search(r'\s*~([\d.]+)$', raw); gap = float(gm.group(1)) if gm else 0; raw = raw[:gm.start()] if gm else raw
        toks, spoken, hi = [], [], False                 # toks: (display word, n spoken words)
        for m in re.finditer(r'\{([^|{}]*)\|([^{}]*)\}|(\S+)', raw):
            if m.group(3) is not None: shown, say = m.group(3), m.group(3).replace('*', '')
            else: shown, say = m.group(1), m.group(2)
            sw = say.split(); dw = shown.split()
            for j, d in enumerate(dw):
                starts = d.startswith('*'); hi = hi or starts; ends = d.endswith('*') and not (d == '*' and not starts)
                toks.append({'d': d.replace('*', ''), 'hi': hi, 'g': len(spoken), 'n': len(sw), 'j': j, 'm': len(dw)})
                if ends: hi = False
            spoken += sw
        say = ' '.join(spoken)
        lines.append({'toks': toks, 'say': say, 'spoken': spoken, 'gap': gap})
    return meta, lines


def serve(d):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=d)); threading.Thread(target=srv.serve_forever, daemon=True).start(); return port


def voice_lines(p, lines, voice, speed):
    todo = [l for l in lines if not os.path.exists(cpath(l, voice, speed))]
    if todo and voice.startswith('chatterbox'):
        jobs = os.path.join(HERE, 'cb_jobs.json'); json.dump([{'text': l['say'], 'path': cpath(l, voice, speed)} for l in todo], open(jobs, 'w'))
        py = os.environ.get('CB_PYTHON', os.path.expanduser('~/cbenv/bin/python'))
        subprocess.run([py, os.path.join(HERE, 'cb_synth.py'), jobs], check=True); todo = []
    if todo and voice.startswith('speko:'):
        # premium voice via the Speko connector: the assistant synthesizes each listed line and saves it at its path
        json.dump([{'text': l['say'], 'path': cpath(l, voice, speed)} for l in todo], open(os.path.join(HERE, 'needed.json'), 'w'), indent=1)
        print('NEED_SPEKO_LINES', len(todo), '-> needed.json'); sys.exit(3)
    if todo:
        port = serve(os.path.join(KIT, 'grodt')); b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort()); pg.route('**/mp4-muxer.js', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(600); pg.evaluate("u=>window.__crew.loadModelFrom(u)", '/model.onnx')
        for l in todo:
            r = pg.evaluate("j=>window.__crew.synth(j)", {'text': l['say'].replace('drywall', 'dry wall'), 'voice': voice, 'speed': speed, 'pitch': 1})
            w = wave.open(cpath(l, voice, speed), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r['sr']); w.writeframes(np.array(r['pcm'], np.int16).tobytes()); w.close()
            print('voiced:', l['say'][:50], flush=True)
        b.close()
    for l in lines:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', cpath(l, voice, speed), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
        l['audio'] = np.frombuffer(raw, np.float32).copy()


def cpath(l, voice, speed): return os.path.join(CACHE, hashlib.sha1(f"{l['say']}|{voice}|{speed}".encode()).hexdigest()[:16] + '.wav')


def time_words(l, t0):
    a = l['audio']; fr = a[:len(a) // 480 * 480].reshape(-1, 480); db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    on = np.where(db > db.max() - 38)[0]; vs, ve = (on[0] * .01, on[-1] * .01 + .01) if len(on) else (0, len(a) / SR)
    sp = l['spoken']; wt = []
    for w in sp: wt.append(len(re.sub(r'[^\w]', '', w)) + 1.5 + (6 if re.search(r'[.?!:]$', w) else 3 if w.endswith(',') else 0))
    tot = sum(wt); starts = []; acc = 0
    for x in wt: starts.append(vs + (ve - vs) * acc / tot); acc += x
    ends = starts[1:] + [ve]; out = []
    for k in l['toks']:
        g0, n = k['g'], max(1, k['n']); s = starts[min(g0, len(starts) - 1)]; e = ends[min(g0 + n - 1, len(ends) - 1)]
        tt = s + (e - s) * k['j'] / max(1, k['m'])
        d = k['d']; out.append({'d': ('*' + d + '*') if k['hi'] else d, 't': round(t0 + tt, 3), 'hi': k['hi']})
    return out, t0 + vs, t0 + ve


def main():
    a = sys.argv[1:]; src, outp = a[0], a[1]; frames = [float(x) for x in a[a.index('--frames') + 1].split(',')] if '--frames' in a else None
    meta, lines = parse(src); voice = meta.get('voice', 'am_fenrir*.55+am_michael*.45'); speed = float(meta.get('speed', .95))
    with sync_playwright() as p:
        voice_lines(p, lines, voice, speed)
        # timeline: first word at 0.0, short gaps (longer after questions)
        t = 0.0; T = []
        for i, l in enumerate(lines):
            lead = next((k for k, v in enumerate(np.abs(l['audio']) > .02) if v), 0) / SR
            start = t - lead if i == 0 else t
            words, s, e = time_words(l, start); T.append({'t0': round(s, 3), 't1': round(e, 3), 'words': words, 'at': start})
            t = start + len(l['audio']) / SR - .12 + (.34 if l['say'].endswith('?') else .18) + l['gap']
        total = T[-1]['t1'] + 1.6
        port = serve(HERE); b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 540, 'height': 960}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{port}/index.html' + ('?f=h' if meta.get('format') == 'h' else '')); pg.wait_for_function('typeof window.setup==="function"')
        sfx = pg.evaluate("a=>window.setup(a[0],a[1])", [meta['scene'], {'lines': T, 'total': total}])
        print('timeline: %.1fs, %d lines | errors: %s' % (total, len(T), errs or 'none'), flush=True)
        if frames:
            from PIL import Image
            ims = [Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f"window.shot({x})").split(',')[1]))).convert('RGB') for x in frames]
            tw, th = (768, 432) if meta.get('format') == 'h' else (432, 768); cols = min(3 if meta.get('format') == 'h' else 5, len(ims)); rows = -(-len(ims) // cols); sh = Image.new('RGB', (tw * cols, th * rows), 'white')
            for i, im in enumerate(ims): sh.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
            sh.save(outp, quality=85); print('sheet', outp, '| lines:', json.dumps([[round(x['t0'], 2), round(x['t1'], 2)] for x in T])); b.close(); return
        n = int(total * FPS); vtmp = outp + '.v.mp4'
        reuse = '--reuse-video' in a and os.path.exists(vtmp)
        b.close()
    if not reuse:
        P = 2; cuts = [round(n * k / P) for k in range(P + 1)]; segs = [f'{outp}.seg{k}.mp4' for k in range(P)]; t0 = time.time()
        def seg(k):
            with sync_playwright() as p2:
                bb = p2.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
                q = bb.new_page(viewport={'width': 540, 'height': 960}); q.goto(f'http://127.0.0.1:{port}/index.html' + ('?f=h' if meta.get('format') == 'h' else '')); q.wait_for_function('typeof window.setup==="function"')
                q.evaluate("a=>window.setup(a[0],a[1])", [meta['scene'], {'lines': T, 'total': total}])
                ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', segs[k] + '.tmp.mp4'], stdin=subprocess.PIPE)
                for i in range(cuts[k], cuts[k + 1]):
                    ff.stdin.write(base64.b64decode(q.evaluate(f"window.shot({i / FPS})").split(',')[1]))
                    if k == 0 and (i - cuts[k]) % 300 == 0: print('frames %d/%d %.0fs' % ((i - cuts[k]) * P, n, time.time() - t0), flush=True)
                ff.stdin.close(); ff.wait(); os.replace(segs[k] + '.tmp.mp4', segs[k]); bb.close()
        th = [threading.Thread(target=seg, args=(k,)) for k in range(P)]; [x.start() for x in th]; [x.join() for x in th]
        lst = outp + '.list.txt'; open(lst, 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in segs))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', vtmp], check=True)
        for x in segs + [lst]: os.remove(x)
        print('video rendered in %.0fs' % (time.time() - t0), flush=True)
    # ---- audio: narration + sfx + soft music bed (ducked under the voice)
    N = int(total * SR) + SR; voice_tr = np.zeros(N, np.float32)
    for l, x in zip(lines, T):
        s = int(round(x['at'] * SR)); au = l['audio'][max(0, -s):]; s = max(0, s); e = min(N, s + len(au)); voice_tr[s:e] += au[:e - s]
    voice_tr *= .9 / max(1e-6, np.abs(voice_tr).max())
    fx = np.zeros(N, np.float32); rng = np.random.default_rng(3)
    def put(t, sig, g):
        s = int(t * SR); e = min(N, s + len(sig)); fx[s:e] += sig[:e - s] * g
    tt = np.arange(int(.25 * SR)) / SR
    POP = np.sin(2 * np.pi * (520 + 900 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 28)
    TICK = np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 90)
    nz = rng.standard_normal(int(.6 * SR)); env = np.sin(np.linspace(0, np.pi, len(nz))) ** 2
    WH = np.convolve(nz, np.ones(40) / 40, 'same') * env
    THUD = np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 22) + .3 * rng.standard_normal(len(tt)) * np.exp(-tt * 60)
    for e in sfx: put(e['t'], {'pop': POP, 'tick': TICK, 'whoosh': WH, 'thud': THUD}[e['name']], e.get('g', .35))
    music = bed(N)
    venv = np.convolve(np.abs(voice_tr), np.ones(2400) / 2400, 'same'); duck = 1 - .55 * np.clip(venv / (venv.max() * .25 + 1e-9), 0, 1)
    mix = voice_tr + fx * .55 + music * duck * .16
    mix = np.clip(mix / max(1e-6, np.abs(mix).max()) * .95, -1, 1)
    aw = outp + '.a.wav'; w = wave.open(aw, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
    tmp = outp + '.tmp.mp4'
    pre = 'acompressor=threshold=0.1:ratio=3:attack=4:release=60:makeup=2,alimiter=limit=0.7:level=false,'
    meas = subprocess.run(['ffmpeg', '-i', aw, '-af', pre + 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
    ln = pre + f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vtmp, '-i', aw, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', ln,
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, outp); os.remove(aw)
    json.dump(T, open(outp + '.timing.json', 'w')); print('done', outp, '%.1f MB' % (os.path.getsize(outp) / 1e6))


def bed(N):  # gentle original pad + light pulse, 92 bpm: Cmaj7 Am7 Fmaj7 G6
    t = np.arange(N) / SR; beat = 60 / 92; bar = beat * 4
    chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 64]]
    out = np.zeros(N, np.float32); f = lambda m: 440 * 2 ** ((m - 69) / 12)
    for bi in range(int(N / SR / bar) + 1):
        s = int(bi * bar * SR); e = min(N, int((bi + 1) * bar * SR) + int(.3 * SR)); tt = np.arange(e - s) / SR
        env = np.minimum(1, tt / .35) * np.exp(-tt * .35)
        for m in chords[bi % 4]:
            out[s:e] += (np.sin(2 * np.pi * f(m) * tt) + .25 * np.sin(2 * np.pi * f(m) * 2 * tt)) * env * .18
        root = f(chords[bi % 4][0] - 24)
        for k in range(4):
            ks = s + int(k * beat * SR); ke = min(N, ks + int(beat * SR)); kt = np.arange(ke - ks) / SR
            out[ks:ke] += np.sin(2 * np.pi * root * kt) * np.exp(-kt * 5) * .35
            hs = ks + int(beat / 2 * SR); he = min(N, hs + 2000)
            if hs < N: out[hs:he] += np.random.default_rng(bi * 4 + k).standard_normal(he - hs) * np.exp(-np.arange(he - hs) / 300) * .05
    return out / max(1e-6, np.abs(out).max())


if __name__ == '__main__':
    main()
