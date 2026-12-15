# Gióng thống kê: tìm chữ Việt (bản Truyền Thống) thường dùng để dịch mỗi từ gốc (Dice trên các câu cùng xuất hiện).
# Ghi thêm cột "vi" vào dist/orig-lex.js.
import json, re, collections, sys
D = sys.argv[1]
def load(fn, var):
    s = open(fn, encoding='utf-8').read(); i = s.index(var+'=') + len(var) + 1; return json.loads(s[i:s.rindex(';')])
V = load(f'{D}/orig-verses.js', 'window.ORIGV'); L = load(f'{D}/orig-lex.js', 'window.ORIGLEX')
B = load(f'{D}/bible-vi.js', 'window.BIBLE_VI')
STOP = set('và là thì mà của cho các những một người kẻ ấy này nầy đó đây ra vào lên xuống đến đi trong ngoài trên dưới với cùng rằng bèn rồi đoạn khi lúc bởi vì nên để có không chẳng chớ đã sẽ đang hãy phải được bị như hơn ai gì nào sao hầu lại cũng còn nữa thay bao nhiêu mọi cả hết vả song nhưng hoặc hay tôi ta ngươi chúng nó họ ngài mình mầy chi nơi điều sự việc thật quả theo về tại từ ở nếu dầu đều thể lấy làm thấy biết nói phán thưa đáp hỏi xem cái vậy liền kìa chúa đức trời giê-hô-va'.split())
def grams(t):
    w = [x for x in re.sub(r'[“”"\'‘’()\[\].,;:!?…—–]', ' ', t.lower()).split()]
    g = set(x for x in w if x not in STOP and len(x) > 1)
    for a,b in zip(w, w[1:]):
        if (a not in STOP or b not in STOP) and a != b: g.add(a+' '+b)
    for a,b,c in zip(w, w[1:], w[2:]):
        if a not in STOP and c not in STOP: g.add(a+' '+b+' '+c)
    return g
gf = collections.Counter(); lf = collections.Counter(); co = collections.defaultdict(collections.Counter)
for key, sids in V.items():
    b,c,v = map(int, key.split('.'))
    try: t = B[b][c-1][v-1]
    except Exception: continue
    G = grams(t); gf.update(G)
    for s in set(sids.split()):
        if s not in L or L[s][4] > 4000: continue
        lf[s] += 1; co[s].update(G)
n = 0
for s, cnt in co.items():
    best, bs = None, 0
    for g, k in cnt.items():
        if k < max(2, 0.3*lf[s]): continue
        d = 2*k/(lf[s]+gf[g]) + 0.03*g.count(' ')
        if d > bs: best, bs = g, d
    if best and bs >= 0.25:
        L[s] = L[s][:8] + [best] if len(L[s]) >= 8 else L[s] + [best]; n += 1
open(f'{D}/orig-lex.js','w',encoding='utf-8').write('/* Tự điển rút gọn: TBESH (BDB rút gọn) và TBESG (Abbott-Smith), STEP Bible (www.STEPBible.org), CC BY 4.0. Cột cuối: chữ Việt (bản Truyền Thống) tương ứng, do gióng thống kê. */\nwindow.ORIGLEX='+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n')
print(n, 'từ có chữ Việt tương ứng /', len(L))
