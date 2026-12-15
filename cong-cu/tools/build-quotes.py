# Trích các cặp tham chiếu Cựu Ước -> Tân Ước (chỉ số câu, không chép lời) từ tệp
# "Old Testament Quotes in the New Testament.docx" (H. David Philipps, theo tham chiếu HCSB) của dự án.
import sys, re, json, subprocess
src, out = sys.argv[1], sys.argv[2]
txt = subprocess.run(['pandoc', src, '-t', 'plain', '--columns=200'], capture_output=True, text=True).stdout
EN = ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalm","Proverbs","Ecclesiastes","Song of Solomon","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"]
ALIAS = {"Psalms":"Psalm","Song of Songs":"Song of Solomon"}
names = sorted(EN + list(ALIAS), key=len, reverse=True)
pat = re.compile(r'(' + '|'.join(re.escape(n) for n in names) + r')\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?')
def ref(m):
    n = ALIAS.get(m.group(1), m.group(1)); b = EN.index(n)
    return f"{b}.{m.group(2)}.{m.group(3)}" + (f"-{m.group(4)}" if m.group(4) else '')
pairs = []
for line in txt.splitlines():
    if not line.startswith('|'): continue
    cells = [c.strip() for c in line.strip('|').split('|')]
    if len(cells) < 2: continue
    a = pat.fullmatch(cells[0]) if cells[0] else None; b = pat.fullmatch(cells[1]) if cells[1] else None
    if a and b: pairs.append([ref(a), ref(b)])
seen = []; [seen.append(p) for p in pairs if p not in seen]
open(out,'w',encoding='utf-8').write('/* Cựu Ước được trích trong Tân Ước: cặp số câu (theo bảng H. David Philipps, tham chiếu HCSB) */\nwindow.OTNT='+json.dumps(seen)+';\n')
print(len(seen), 'cặp')
