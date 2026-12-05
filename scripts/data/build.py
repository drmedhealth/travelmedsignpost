"""Turns parsed CDC destination rows into structured, classified data for TravelMedSignpost.
Every classification is pattern-based on CDC's templated wording; anything unrecognised is
recorded in `unclassified` so the app falls back to "See CDC destination page"."""
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding='utf-8'))
VERIFIED = '2026-12-05'
MONTHS = {m: i for i, m in enumerate(['January','February','March','April','May','June','July','August','September','October','November','December'], 1)}
def iso(s):
    if not s: return None
    m = re.match(r'(\w+) (\d+), (\d{4})', s)
    return f'{m.group(3)}-{MONTHS[m.group(1)]:02d}-{int(m.group(2)):02d}' if m else None
def strip_fn(s): return re.sub(r'\s*\[\^[\w*,]+\]', '', s).replace(' ,', ',').strip()
WHO_YF_RISK = ['angola','benin','burkina-faso','burundi','cameroon','central-african-republic','chad','congo','ivory-coast','democratic-republic-of-congo','equatorial-guinea','ethiopia','gabon','the-gambia','ghana','guinea','guinea-bissau','kenya','liberia','mali','mauritania','niger','nigeria','senegal','sierra-leone','south-sudan','sudan','togo','uganda','argentina','bolivia','brazil','colombia','ecuador','french-guiana','guyana','panama','paraguay','peru','suriname','trinidad-and-tobago','venezuela']
DRUGS = [('atovaquone-proguanil', r'atovaquone'), ('chloroquine', r'(?<!hydroxy)chloroquine'), ('doxycycline', r'doxycycline'), ('mefloquine', r'mefloquine'), ('primaquine', r'primaquine'), ('tafenoquine', r'tafenoquine')]
report = {}
res = []
for slug, v in sorted(d.items()):
    if not v['rows']: continue
    name = v['name']; short = re.split(r' \(|, including|, includes', name)[0]
    rows = {r['disease']: r for r in v['rows']}
    unc = []
    vac = {}
    def text(dis): return ' '.join(rows[dis]['blocks']) if dis in rows else None
    t = text('Hepatitis A')
    if t:
        if t.startswith('Recommended for unvaccinated travelers one year old or older'): vac['hepA'] = 'recommended'
        elif t.startswith('Consider hepatitis A vaccination for most travelers'): vac['hepA'] = 'consider-most'
        else: unc.append('Hepatitis A')
    t = text('Hepatitis B')
    if t:
        if 'of all ages' in t: vac['hepB'] = 'all-ages'
        elif 'younger than 60 years' in t: vac['hepB'] = 'under-60'
        else: unc.append('Hepatitis B')
    t = text('Typhoid')
    if t:
        if t.startswith('Recommended for most travelers'): vac['typhoid'] = 'most'
        elif t.startswith('Consider getting a typhoid vaccine if you might'): vac['typhoid'] = 'some'
        elif 'likely at low risk' in t: vac['typhoid'] = 'low-risk-some'
        else: unc.append('Typhoid')
    t = text('Cholera')
    if t:
        if 'no longer active cholera transmission' in t: vac['cholera'] = {'level': 'not-recommended'}
        elif 'Vaccination may be considered' in t:
            m = re.search(r'localized to (.*) in [^.()]*\. Cholera is rare', t)
            vac['cholera'] = {'level': 'consider', 'scope': 'localized' if 'localized' in t else ('presumed' if 'presumed' in t else 'widespread'), 'areas': strip_fn(m.group(1)) if m else None}
        else: unc.append('Cholera')
    t = text('Japanese Encephalitis')
    if t:
        if 'Recommended for travelers who' in t:
            first = rows['Japanese Encephalitis']['blocks'][0]
            vac['je'] = {'level': 'risk-based', 'areaNote': first if not first.startswith('Recommended') else None}
        else: unc.append('Japanese Encephalitis')
    t = text('Rabies')
    if t:
        dogs = 'commonly' if 'are commonly found' in t else 'sometimes' if 'sometimes found' in t else 'not-commonly' if 'not commonly found' in t else None
        pep = 'widely' if 'available throughout most of the country' in t else 'larger-facilities' if 'larger suburban/urban' in t else 'not-readily' if 'not readily available' in t else None
        if dogs is None and pep is None: unc.append('Rabies')
        vac['rabies'] = {'dogs': dogs, 'bats': 'present in bats' in t, 'wildlife': 'terrestrial wildlife' in t, 'pepAccess': pep}
    t = text('Meningococcal disease')
    if t:
        if 'meningitis belt' in t: vac['meningococcal'] = 'belt-dry-season'
        elif 'Hajj or Umrah' in t: vac['meningococcal'] = 'hajj-umrah-required'
        else: unc.append('Meningococcal disease')
    t = text('Polio')
    if t:
        if 'single lifetime booster' in t: vac['polio'] = 'booster'
        else: unc.append('Polio')
    t = text('Tick-borne Encephalitis')
    if t:
        vac['tbe'] = 'risk-based' if 'TBE vaccine is recommended' in t else 'bite-avoidance' if 'Avoid bug bites' in t else None
        if vac['tbe'] is None: unc.append('Tick-borne Encephalitis'); del vac['tbe']
    t = text('Chikungunya')
    if t:
        vac['chikungunya'] = 'outbreak' if 'outbreak of chikungunya' in t else 'extended-stay' if 'elevated chikungunya risk' in t else 'generally-not' if 'generally not recommended' in t else None
        if vac['chikungunya'] is None: unc.append('Chikungunya'); del vac['chikungunya']
    for dis in rows:
        if dis not in ('Routine vaccines','COVID-19','Hepatitis A','Hepatitis B','Typhoid','Cholera','Japanese Encephalitis','Rabies','Meningococcal disease','Polio','Tick-borne Encephalitis','Chikungunya','Measles','Monkeypox','Malaria','Yellow Fever'):
            unc.append(dis)
    # Malaria
    mal = None
    if 'Malaria' in rows:
        b = rows['Malaria']['blocks']
        if 'Transmission areas' in b and 'Recommended chemoprophylaxis' in b:
            def section(h, nxt):
                i = b.index(h); j = min([b.index(x) for x in nxt if x in b and b.index(x) > i] + [len(b)])
                return [strip_fn(x) for x in b[i+1:j]]
            hdrs = ['Transmission areas','Drug resistance[^1]','Species','Recommended chemoprophylaxis','See footnotes']
            areas = section('Transmission areas', hdrs); resist = section('Drug resistance[^1]', hdrs)
            species = section('Species', hdrs); chemo = section('Recommended chemoprophylaxis', hdrs)
            # species italics split across list items: join fragments that are lone separators
            opts = []
            for line in chemo:
                m = re.match(r'^(.*?):\s*((?:Atovaquone|Chloroquine|Doxycycline|Mefloquine|Primaquine|Tafenoquine|No chemoprophylaxis|None\b).*)$', line, re.I)
                area, rest = (m.group(1).strip(), m.group(2)) if m else (None, line)
                if re.match(r'no chemoprophylaxis|none\b', rest, re.I):
                    opts.append({'area': area, 'drugs': [], 'none': True})
                else:
                    drugs = [k for k, p in DRUGS if re.search(p, rest, re.I)]
                    if not drugs: unc.append('Malaria chemoprophylaxis line: ' + line)
                    opts.append({'area': area, 'drugs': drugs, 'none': False})
            first = b[0]
            mal = {'scope': 'certain-areas' if 'certain areas' in first else 'all-areas', 'transmissionAreas': areas, 'resistance': resist, 'species': species, 'prophylaxis': opts, 'cdcUpdated': iso(rows['Malaria']['updated'])}
        else:
            unc.append('Malaria (row not in table format)')
    # Yellow fever
    yf = None
    if 'Yellow Fever' in rows:
        b = [strip_fn(x) for x in rows['Yellow Fever']['blocks'] if x != 'See footnotes']
        rec, ent, mode = [], [], None
        for x in b:
            if x.startswith('CDC recommendations'):
                mode = 'rec'; x = x.replace('CDC recommendations:', '').strip()
            if x.startswith('Country entry requirements'):
                mode = 'ent'; x = x.replace('Country entry requirements:', '').strip()
            if not x: continue
            (rec if mode == 'rec' else ent).append(x)
        rt = ' '.join(rec)
        level = 'recommended' if re.search(r'Vaccine is recommended', rt) else 'generally-not' if 'generally not recommended' in rt else 'not-recommended' if 'not recommended' in rt else None
        if level is None: unc.append('Yellow Fever recommendation')
        et = ' '.join(ent)
        requiredAll = any(re.match(r'Vaccine is required for all arriving travelers (≥|aged)', x) and 'if traveler' not in x for x in ent) or any(x == 'Vaccine is required for all travelers.' for x in ent)
        fromRisk = bool(re.search(r'Travel from countries with risk[^:]*: Vaccine is required|arriving from countries with risk', et))
        specific = bool(re.search(r'arriving from (the following|Bolivia|Brazil)|resided for more than 10 days|arriving at |exempt from this requirement|with the addition of', et))
        def age_of(x):
            m = re.search(r'travelers (?:aged )?(≥9 months|≥1 year|≥6 months|1–60 years|1 to 60 years)', x)
            if not m: return None
            g = m.group(1)
            return {'≥9 months': [9, None], '≥1 year': [12, None], '≥6 months': [6, None], '1–60 years': [12, 60], '1 to 60 years': [12, 60]}[g]
        ages = [a for a in (age_of(x) for x in ent if 'required' in x) if a]
        minAge = ages[0] if ages else None
        notStated = 'has not stated' in et
        ageM = re.search(r'required for (?:all arriving )?travelers (?:aged )?(≥9 months|≥1 year|≥6 months|1–60 years|1 to 60 years)', et)
        yf = {'cdcLevel': level, 'recommendation': rec, 'entry': ent, 'requiredForAllArrivals': requiredAll, 'requiredFromRiskCountries': fromRisk, 'specificOriginRule': specific, 'entryNotStated': notStated, 'requiredAgeMonths': minAge[0] if minAge else None, 'requiredMaxAgeYears': minAge[1] if minAge else None, 'cdcUpdated': iso(rows['Yellow Fever']['updated'])}
    res.append({'slug': slug, 'name': short, 'fullName': name, 'cdcUrl': f'https://wwwnc.cdc.gov/travel/destinations/traveler/none/{slug}', 'yfRiskCountryWho': slug in WHO_YF_RISK, 'vaccines': vac, 'malaria': mal, 'yellowFever': yf, 'unclassified': unc, 'verifiedOn': VERIFIED})
    if unc: report[slug] = unc
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(res), 'destinations;', len(report), 'with unclassified rows')
for k, u in report.items(): print(k, u)
