import re, html, json, sys, os
raw = sys.argv[1]; out = sys.argv[2]
def clean(s):
    s = re.sub(r'<sup>(.*?)</sup>', lambda m: '[^' + re.sub('<[^>]+>','',m.group(1)).strip() + ']', s, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s).replace('\xa0', ' ')
    return re.sub(r'\s+', ' ', s).strip()
def blocks(h):
    # split into paragraphs / list items keeping order
    h = re.sub(r'<div class="updatedate">.*?</div>', '', h, flags=re.S)
    parts = re.split(r'</?(?:p|li|ul|br\s*/?)[^>]*>', h)
    return [c for c in (clean(p) for p in parts) if c]
res = {}
for f in sorted(os.listdir(os.path.join(raw, 'dest'))):
    slug = f[:-5]
    s = open(os.path.join(raw, 'dest', f), encoding='utf-8', errors='replace').read()
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    name = html.unescape(m.group(1).split(' - Traveler view')[0].strip()) if m else slug
    tm = re.search(r'id="dest-vm-a".*?<tbody>(.*?)</tbody>', s, re.S)
    rows = re.findall(r'<td class="clinician-disease">(.*?)</td>\s*<td class="clinician-recomendations">(.*?)</td>', tm.group(1), re.S) if tm else []
    vac = []
    for d, r in rows:
        upd = re.search(r'class="updatedate"><em>(.*?)</em>', r)
        vac.append({'disease': clean(d), 'blocks': blocks(r), 'updated': upd.group(1).replace('Updated ','') if upd else None})
    notices = len(re.findall(r'/travel/notices/level', s))
    res[slug] = {'slug': slug, 'name': name, 'rows': vac, 'noticeLinks': notices}
json.dump(res, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(res), sum(1 for v in res.values() if not v['rows']))
