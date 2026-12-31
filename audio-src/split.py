# Knipt de ElevenLabs-batches op in losse clips, met woord-tijdstempels + stiltedetectie.
import json, re, subprocess, sys, os
L = json.load(open('lines.json'))
lines, batches = L['lines'], L['batches']
OUT = '../public/audio'
os.makedirs(OUT, exist_ok=True)
import os.path
only = [int(x) for x in sys.argv[1:]]
manifest = json.load(open(f'{OUT}/manifest.json'))['clips'] if only and os.path.exists(f'{OUT}/manifest.json') else {}
report = []

def silences(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'silencedetect=noise=-38dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True)
    st, out = None, []
    for ln in r.stderr.splitlines():
        m = re.search(r'silence_start: ([\d.]+)', ln)
        if m: st = float(m.group(1))
        m = re.search(r'silence_end: ([\d.]+)', ln)
        if m and st is not None: out.append((st, float(m.group(1)))); st = None
    return out

def dur(path):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout)

for b, keys in enumerate(batches):
    if only and b not in only: continue
    src = f'raw/b{b}.mp3'
    segs = json.load(open(f'seg{b}.json'))['segs']
    assert len(segs) == len(keys), (b, len(segs), len(keys))
    sil = silences(src)
    total = dur(src)
    cuts = [0.0]
    for i in range(len(segs) - 1):
        e, s = segs[i][1], segs[i + 1][0]
        lo, hi = e - 0.3, s + 0.3
        cand = [x for x in sil if (x[0] + x[1]) / 2 >= lo and (x[0] + x[1]) / 2 <= hi]
        if cand:
            best = max(cand, key=lambda x: x[1] - x[0])
            c = (best[0] + best[1]) / 2; how = f'stilte {best[1]-best[0]:.2f}s'
        else:
            c = (e + s) / 2; how = 'midden (geen stilte!)'
        cuts.append(c)
        report.append(f'b{b} {keys[i]:>14} | {keys[i+1]:<14} knip {c:6.2f}  ({how})')
    cuts.append(total)
    for i, k in enumerate(keys):
        a, z = cuts[i], cuts[i + 1]
        out = f'{OUT}/{k}.mp3'
        af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,'
              'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
              'afade=t=in:d=0.01,apad=pad_dur=0.12')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{z:.3f}', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', '-b:a', '80k', out], check=True)
        manifest[k] = f'{k}.mp3'
        report.append(f'   {k}: {dur(out):.2f}s  "{lines[k][:50]}"')
json.dump({'voice': 'Hugo (ElevenLabs)', 'clips': manifest}, open(f'{OUT}/manifest.json', 'w'), indent=1)
print('\n'.join(report))
print(len(manifest), 'clips')
