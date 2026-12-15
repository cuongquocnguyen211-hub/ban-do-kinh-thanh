# Gộp toàn bộ app thành MỘT tệp HTML (mở bằng cách bấm đúp trên máy tính, không cần mạng).
import re, base64, sys, os
D = sys.argv[1]; OUT = sys.argv[2]
html = open(f'{D}/index.html', encoding='utf-8').read()
fonts = open(f'{D}/fonts/fonts.css', encoding='utf-8').read()
# chỉ giữ font latin, latin-ext, vietnamese, hebrew để tệp nhẹ
blocks = re.findall(r'/\*\s*([\w-]+)\s*\*/\s*(@font-face\s*{[^}]*})', fonts)
keep = ''.join(b for sub,b in blocks if sub in ('latin','latin-ext','vietnamese'))
keep += ''.join(m for m in re.findall(r'@font-face\s*{[^}]*Hebrew[^}]*}', fonts))
def inl(m):
    f = m.group(1); data = base64.b64encode(open(f'{D}/fonts/{f}','rb').read()).decode()
    return f'url(data:font/woff2;base64,{data})'
keep = re.sub(r'url\(([^)]+\.woff2)\)', inl, keep)
html = html.replace('<link rel="stylesheet" href="fonts/fonts.css">', f'<style>{keep}</style>')
for css in ('map.css','app.css'):
    html = html.replace(f'<link rel="stylesheet" href="{css}">', '<style>'+open(f'{D}/{css}',encoding='utf-8').read()+'</style>')
for js in ('data.js','i18n.js','context.js','analyze.js','render.js','samples.js','samples-full.js','app.js'):
    html = html.replace(f'<script src="{js}"></script>', '<script>'+open(f'{D}/{js}',encoding='utf-8').read().replace('</script','<\\/script')+'</script>')
ai = open(f'{D}/ai.bundle.js',encoding='utf-8').read().replace('</script','<\\/script')
html = re.sub(r'<script type="module">.*?</script>', lambda _: '<script type="module">'+ai+'</script>\n<script>window.loadAI = async () => window.BDAI;</script>', html, flags=re.S)
# Kinh Thánh (Việt 1934 Truyền Thống + KJV) nhúng sẵn để dùng không cần mạng
bibles = ''.join('<script>'+open(f'{D}/{b}',encoding='utf-8').read().replace('</script','<\\/script')+'</script>\n' for b in ('bible-vi.js','bible-en.js','xref.js','orig-verses.js','orig-lex.js','otnt.js'))
html = html.replace('</body>', bibles+'</body>', 1)
for tag in ('<link rel="manifest" href="manifest.webmanifest">','<link rel="apple-touch-icon" href="icons/icon-180.png">'):
    html = html.replace(tag,'')
icon = base64.b64encode(open(f'{D}/icons/icon-192.png','rb').read()).decode()
html = html.replace('<link rel="icon" href="icons/icon-192.png">', f'<link rel="icon" href="data:image/png;base64,{icon}">')
open(OUT,'w',encoding='utf-8').write(html)
print(OUT, os.path.getsize(OUT)//1024, 'KB')
