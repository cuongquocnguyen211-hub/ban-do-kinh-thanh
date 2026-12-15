# Tạo dữ liệu nguyên ngữ cho app từ STEPBible-Data (CC BY 4.0, www.STEPBible.org):
#  dist/orig-verses.js : mỗi câu -> các từ gốc (danh/động/tính từ) theo số Strong mở rộng
#  dist/orig-lex.js    : tự điển rút gọn: từ gốc, phiên âm, nghĩa ngắn, định nghĩa (BDB rút gọn / Abbott-Smith), tần suất, chỗ dùng tiêu biểu
import sys, re, json, glob, collections, html
D = sys.argv[1]; OUT = sys.argv[2]
OSIS = "Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev".split()
IX = {b:i for i,b in enumerate(OSIS)}
# ---- tự điển
lex = {}
def clean(s):
    s = re.sub(r'<br\s*/?>', ' | ', s, flags=re.I); s = re.sub(r'<[^>]+>', '', s); s = html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip(' |')
for fn, lang in ((f'{D}/TBESH_-.txt','H'), (f'{D}/TBESG_-.txt','G')):
    for line in open(fn, encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) < 8 or not re.match(r'^[HG]\d{4}', p[0]): continue
        ext = p[1].split('=')[0].strip()
        if not re.match(r'^[HG]\d{4}[A-Z]?$', ext): continue
        lex[ext] = dict(lemma=p[3], tr=p[4], pos=p[5], gloss=p[6], df=clean(p[7]))
KEEP = re.compile(r'^([HAG]:(N|V|A)|N:N)')   # danh từ, động từ, tính từ và tên riêng (bỏ giới từ, liên từ, đại từ…)
# ---- văn bản gắn nhãn
verses = collections.OrderedDict(); occ = collections.defaultdict(list)
for fn in sorted(glob.glob(f'{D}/TAHOT_*.txt')) + sorted(glob.glob(f'{D}/TAGNT_*.txt')):
    greek = 'TAGNT' in fn
    for line in open(fn, encoding='utf-8'):
        m = re.match(r'^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:\([^)]*\))?#\d+', line)
        if not m or m.group(1) not in IX: continue
        b, c, v = IX[m.group(1)], int(m.group(2)), int(m.group(3))
        if v == 0: continue
        p = line.rstrip('\n').split('\t')
        if greek:
            if len(p) < 4: continue
            sid = p[3].split('=')[0]
            ed = p[5] if len(p) > 5 else ''
            if 'NA28' not in ed and 'TR' not in ed: continue
            sids = [sid]
        else:
            if len(p) < 5: continue
            sids = re.findall(r'\{([HG]\d{4}[A-Z]?)\}', p[4])
        key = f'{b}.{c}.{v}'
        for sid in sids:
            sid = sid.strip()
            if sid not in lex:
                base = sid[:5]
                cand = [k for k in lex if k.startswith(base)]
                if not cand: continue
                sid = sorted(cand)[0]
            if not KEEP.match(lex[sid]['pos']): continue
            lst = verses.setdefault(key, [])
            if sid not in lst: lst.append(sid)
            occ[sid].append((b, c, v))
# ---- tần suất và chỗ dùng tiêu biểu (lần đầu trong mỗi sách, tối đa 14 sách)
used = {}
for sid, refs in occ.items():
    seen = collections.OrderedDict()
    for b,c,v in refs:
        seen.setdefault(b, (c,v))
    per = collections.Counter(b for b,_,_ in refs)
    L = lex[sid]
    df = L['df']
    df = re.sub(r'\((?:[^()]*?(?:§|Pr\.|WH|Bl\.|Deiss|MM|VGT|Cremer|Thayer|LS|Mayser|Robertson|Lft|Hort|Westc|al\.)[^()]*?)\)', '', df)
    df = re.sub(r'__', '', df); df = re.sub(r'\s+([,;.])', r'\1', df); df = re.sub(r'\s{2,}', ' ', df)
    if len(df) > 420:
        cut = df[:420]; k = max(cut.rfind(' | '), cut.rfind('. '))
        df = (cut[:k] if k > 200 else cut).rstrip(' |') + ' …'
    used[sid] = [L['lemma'], L['tr'], L['gloss'], df, len(refs), L['pos'],
                 ';'.join(f'{b}:{n}' for b,n in per.most_common()),
                 ';'.join(f'{b}.{c}.{v}' for b,(c,v) in list(seen.items())[:14])]
open(f'{OUT}/orig-verses.js','w',encoding='utf-8').write('/* Nguyên ngữ gắn số Strong: STEP Bible (www.STEPBible.org), CC BY 4.0 */\nwindow.ORIGV='+json.dumps({k:' '.join(v) for k,v in verses.items()},ensure_ascii=False,separators=(',',':'))+';\n')
open(f'{OUT}/orig-lex.js','w',encoding='utf-8').write('/* Tự điển rút gọn: TBESH (BDB rút gọn) và TBESG (Abbott-Smith), STEP Bible (www.STEPBible.org), CC BY 4.0 */\nwindow.ORIGLEX='+json.dumps(used,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(verses), 'câu', len(used), 'từ gốc')
