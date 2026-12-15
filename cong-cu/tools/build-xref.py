# Tạo dist/xref.js từ bộ tham chiếu chéo OpenBible.info (CC-BY), giữ 8 tham chiếu mạnh nhất mỗi câu.
import sys, json, collections
SRC, OUT = sys.argv[1], sys.argv[2]
OSIS = "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
IX = {b:i for i,b in enumerate(OSIS)}
def p(r):
    b,c,v = r.split('.'); return IX[b], int(c), int(v)
refs = collections.defaultdict(list)
for line in open(SRC, encoding='utf-8'):
    if line.startswith('From'): continue
    a,b,votes = line.rstrip('\n').split('\t'); votes=int(votes)
    if votes < 2: continue
    fb,fc,fv = p(a)
    if '-' in b:
        x,y = b.split('-'); tb,tc,tv = p(x); eb,ec,ev = p(y)
        tgt = f"{tb}.{tc}.{tv}" + (f"-{ev}" if (eb,ec)==(tb,tc) else f"-{ec}.{ev}" if eb==tb else '')
    else:
        tb,tc,tv = p(b); tgt = f"{tb}.{tc}.{tv}"
    refs[f"{fb}.{fc}.{fv}"].append((votes,tgt))
out = {k: '|'.join(f"{t}~{v}" for v,t in sorted(l, reverse=True)[:8]) for k,l in refs.items()}
open(OUT,'w',encoding='utf-8').write('/* Tham chiếu chéo: OpenBible.info (CC-BY), qua scrollmapper/bible_databases */\nwindow.XREF='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out), 'câu')
