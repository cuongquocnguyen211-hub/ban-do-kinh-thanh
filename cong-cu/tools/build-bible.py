# Tạo dữ liệu Kinh Thánh nén gọn cho app từ scrollmapper/bible_databases (miền công cộng).
# Viet.json = Kinh Thánh Tiếng Việt 1934 (bản Truyền Thống, Cadman 1926 hiệu đính); KJV.json = King James Version.
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
FIX = [('Tr»»\x9di','Trời'),('ch@ ng','chàng'),('viḀ¿ng','viếng'),('ÐṀ©c','Đức'),('ra-@ªn','ra-ên'),('nh»©t','nhứt'),('giº·c','giặc'),('đ»\x8dc','đọc'),('Ḁ¥y','ấy'),('c»§a','của'),('ngưṀ\x9di','người'),('đḀ¿n','đến'),('ch»\x89','chỉ'),('\x80\x91ốc','đốc'),('NguyṀ\x87n','Nguyện'),('n@³i','nói'),('bṀ\x9fi','bởi'),('tḀ¡i','tại'),('giṀ\x9d','giờ'),('gi»\x9d','giờ'),('l@ m','làm'),('c@¡c','các'),('tuṀ\x95i','tuổi'),('\x80\x91ã','đã'),('\x80\x91ến','đến'),('biḀ¿n','biến'),('sḀ¯c','sắc'),('đṀ\x93ng','đồng'),('lṀ\x9di','lời'),('th@¹','thù'),('thº§y','thầy'),('rṀ\x9d','rờ'),('Ng@ i','Ngài'),('nº§y','nầy'),('đ@£','đã'),('đṀ\x9bn','đớn'),('t»¥c','tục'),('mḀ·t','mặt'),('đṀ\x81u','đều'),('rº±ng','rằng'),('ThḀ\xadt','Thật')]
def clean_vi(t):
    for a,b in FIX: t = t.replace(a,b)
    t = t.replace('Ð','Đ').replace('ð','đ')
    t = re.sub(r'(\w) -(\w)', r'\1-\2', t)
    return re.sub(r'\s+',' ',t).strip()
def clean_en(t):
    t = re.sub(r'\s+([;,.:!?])', r'\1', t)
    return re.sub(r'\s+',' ',t).strip()
d = json.load(open(src, encoding='utf-8'))
vi = 'Viet' in src
fn = clean_vi if vi else clean_en
books = [[[fn(v['text']) for v in c['verses']] for c in b['chapters']] for b in d['books']]
bad = [w for b in books for c in b for v in c for w in re.findall(r'\S*[@»\x80-\x9f¿©§¥¡±ḀṀº]\S*', v)]
print('còn lỗi:', bad[:10])
name = 'BIBLE_VI' if vi else 'BIBLE_EN'
info = 'Kinh Thánh Tiếng Việt 1926/1934 (Truyền Thống) – miền công cộng' if vi else 'King James Version (1769) – public domain'
with open(out,'w',encoding='utf-8') as f:
    f.write(f'/* {info}. Nguồn: github.com/scrollmapper/bible_databases */\nwindow.{name}=')
    json.dump(books, f, ensure_ascii=False, separators=(',',':'))
    f.write(';\n')
