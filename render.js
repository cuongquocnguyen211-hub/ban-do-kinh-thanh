/* Vẽ bản đồ A4 từ một "map JSON" do bộ phân tích trên máy tạo ra. */
(function(){
const BD = window.BD;
const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const has = a => Array.isArray(a) ? a.length>0 : !!a;
const auto = m => '';
const ph = (title, sub, color) => `<div class="ph"${color?` style="background:${color}"`:''}>${esc(title)}${sub?` <i>${esc(sub)}</i>`:''}</div>`;
const panel = (cls, inner) => `<section class="panel ${cls}">${inner}</section>`;

/* ---------- đầu trang ---------- */
function mast(m, g, page){
  const G = BD.GENRES[g];
  const geo = `<svg class="geo" viewBox="0 0 800 120" preserveAspectRatio="none"><defs><linearGradient id="mg" x1="0" x2="1"><stop offset="0" stop-color="${G.color}"/><stop offset="1" stop-color="#1B365D"/></linearGradient></defs><rect width="800" height="120" fill="url(#mg)"/><g stroke="#C8922E" stroke-opacity=".22" fill="none">${Array.from({length:9},(_,i)=>`<circle cx="${700}" cy="${60}" r="${18+i*16}"/>`).join('')}</g></svg>`;
  if(page!==1) return `<header class="mast mast2">${geo}<div class="in"><div><div class="kicker">Bản đồ thể loại văn · ${esc(m.ref)} · trang <span class="pgno">${page}</span></div><h1>${esc(m.title||m.ref)}: <span>${page===2?'cấu trúc và kỹ thuật':page==='+'?'tiếp theo':page===4?'nền tảng và giải kinh':page===5?'thần học, nguyên tắc, bài giảng':'thông điệp và cách giảng dạy'}</span></h1></div></div></header>`;
  return `<header class="mast">${geo}<div class="in"><div>
    <div class="kicker">Bản đồ thể loại văn · ${esc(m.ref)} · Kinh Thánh 1926</div>
    <h1>${esc(m.title || m.ref)}</h1>
    <div class="sub">${esc(m.subtitle || ((G.vi)+(m.subtype?' · '+m.subtype:'')))}</div></div>
    <div class="badge"><div class="n">${G.icon}</div><div class="t">${esc(G.vi)}<br>${m.verseCount||''} câu</div></div></div></header>`;
}

/* ---------- nhận diện thể loại ---------- */
function genrePanel(m){
  const g = m.genre; const sc = m.genreScores || {};
  const max = Math.max(1, ...Object.values(sc));
  const rows = BD.GENRE_ORDER.map(k => { const G=BD.GENRES[k]; const on = k===g; const w = Math.round(Math.max(3,(sc[k]||0)/max*100));
    return `<div class="g ${on?'on':''}" style="${on?`background:${G.color}`:''}"><span class="ic">${G.icon}</span><span>${m.lang==='en'?esc(G.en):`${esc(G.vi)} <span style="opacity:.6;font-weight:500">${G.en}</span>`}</span><span class="bar"><span style="width:${w}%;background:${on?'#C8922E':G.color}"></span></span></div>`; }).join('');
  const ladder = has(m.genreLadder) ? `<div class="ladder" style="margin-top:1.4mm">${m.genreLadder.map(s=>`<div class="st"><b>${esc(s.level)}</b><div><span class="val">${esc(s.value)}</span><br>${esc(s.note||'')}</div></div>`).join('')}</div>` : '';
  return panel('s4 c-navy', `${ph('Thể loại','rộng → hẹp')}
    ${m.confidence!=null?`<div class="conf"><span class="p">${m.confidence}%</span><span class="note">độ chắc chắn của máy<br>${esc(BD.GENRES[g].vi)}${m.subtype?' · '+esc(m.subtype):''}</span></div>`:''}
    <div class="gl">${rows}</div>
    ${has(m.genreEvidence)?`<ul class="ev" style="margin-top:1.2mm">${m.genreEvidence.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
    ${m.genreNote?`<p class="note" style="color:var(--red);margin-top:.8mm">${esc(m.genreNote)}</p>`:''}
    ${ladder}`);
}

/* ---------- ý chính + bối cảnh ---------- */
function ideaPanel(m){
  const ctx = m.context || {};
  const strip = has(ctx.before)||has(ctx.after) ? `<div class="ctx" style="grid-template-columns:repeat(${(ctx.before||[]).length+(ctx.after||[]).length+1},1fr);margin-top:1.4mm">
      ${(ctx.before||[]).map(c=>`<div class="cx"><span class="r">${esc(c.range)}</span><b>${esc(c.title)}</b>${esc(c.text||'')}</div>`).join('')}
      <div class="cx me"><span class="r">${esc(m.range||m.ref)}</span><b>${esc(m.title||'Đoạn này')}</b>${esc(m.bigIdea?'':'')}</div>
      ${(ctx.after||[]).map(c=>`<div class="cx"><span class="r">${esc(c.range)}</span><b>${esc(c.title)}</b>${esc(c.text||'')}</div>`).join('')}</div>` : '';
  const outline = has(m.outline) ? `<div class="outline" style="margin-top:1.4mm">${m.outline.map(o=>`<div class="ol"><span class="r">${esc(o.range)}</span><div><b>${esc(o.label)}</b> · ${esc(o.summary||'')}</div></div>`).join('')}</div>` : '';
  const hist = ctx.historical ? `<p style="font-size:6.6pt;margin-top:1.2mm;line-height:1.35"><b style="color:var(--navy)">Bối cảnh lịch sử – văn hóa.</b> ${esc(ctx.historical)}</p>` : '';
  return panel('s8 c-gold', `${ph('Ý chính và bố cục')}
    ${m.bigIdea?`<div class="big">${esc(m.bigIdea)}</div>`:`<div class="big" style="font-style:normal;font-family:inherit;font-size:6.8pt">Ý chính: hãy tự viết một câu sau khi đọc bản đồ này.</div>`}
    ${strip}${hist}${outline}`);
}

/* ---------- TƯỜNG THUẬT: đường cốt truyện + thẻ cảnh ---------- */
function plotPanel(m){
  const S = m.scenes||[]; if(!S.length) return '';
  const n = S.length, W = 1000, H = 190, padX = 50, top = 26, bot = 150;
  const x = i => n===1 ? W/2 : padX + i*(W-2*padX)/(n-1);
  const y = t => bot - (Math.max(0,Math.min(10,t||0))/10)*(bot-top);
  const pts = S.map((s,i)=>[x(i), y(s.tension)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for(let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i]; const cx=(x0+x1)/2; d+=` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
  const ci = m.climaxIndex!=null ? m.climaxIndex : S.reduce((b,s,i)=>s.tension>S[b].tension?i:b,0);
  const plot = m.plot||[];
  const svg = `<svg viewBox="0 0 ${W} ${H}">
    <defs><linearGradient id="tg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9B2F2F" stop-opacity=".22"/><stop offset="1" stop-color="#9B2F2F" stop-opacity="0"/></linearGradient></defs>
    ${[2,4,6,8,10].map(t=>`<line x1="${padX-20}" x2="${W-padX+20}" y1="${y(t)}" y2="${y(t)}" stroke="#E3E6EC" stroke-width="1"/>`).join('')}
    <path d="${d} L${pts[n-1][0]},${bot} L${pts[0][0]},${bot} Z" fill="url(#tg)"/>
    <path d="${d}" fill="none" stroke="#9B2F2F" stroke-width="3"/>
    ${pts.map(([px,py],i)=>`<circle cx="${px}" cy="${py}" r="${i===ci?11:7}" fill="${i===ci?'#C8922E':'#fff'}" stroke="#1B365D" stroke-width="2.5"/><text x="${px}" y="${py+4}" font-size="${i===ci?12:10}" font-weight="900" text-anchor="middle" fill="#1B365D">${i+1}</text>`).join('')}
    ${pts.map(([px],i)=>`<text x="${px}" y="${bot+18}" font-size="${n>6?10.5:12}" font-weight="800" text-anchor="${n>6&&i===0?'start':n>6&&i===n-1?'end':'middle'}" fill="${i===ci?'#9B2F2F':'#1B365D'}">${(n<=6||i===0||i===ci||i===n-1)?esc((S[i].sym?S[i].sym+' · ':'')+((S[i].level&&m.sceneMethod)?S[i].level:((plot[i]&&plot[i].stage)||''))):''}</text><text x="${px}" y="${bot+33}" font-size="11" font-weight="700" text-anchor="middle" fill="#C8922E">${esc(S[i].range)}</text>`).join('')}
    <text x="${padX-24}" y="${top-8}" font-size="11" fill="#5E6675" font-weight="700">${m.plotMode==='pattern'?'nhịp tiến triển ↑':'căng thẳng ↑'}</text>
    ${(m.emotionArc||[]).map(e=>{ const i = S.findIndex(s=>s.n===e.scene); if(i<0) return ''; return `<text x="${x(i)}" y="${y(S[i].tension)-16}" font-size="11" text-anchor="middle" fill="#5A3F7C" font-weight="800">${esc(e.emotion)}</text>`; }).join('')}
  </svg>`;
  const cols = n<=7 ? n : Math.ceil(n/2);
  const cards = `<div class="scn" style="grid-template-columns:repeat(${cols},1fr);margin-top:1.4mm">${S.map((s,i)=>`<div class="card ${i===ci?'top':''}"><div class="h"><span class="n">${s.n||i+1}</span><span class="vv">${esc(s.range)}</span></div><div class="t">${esc(s.title)}</div>${m.sceneMethod?`<div class="fn">${s.sym?`<b class="sym">${esc(s.sym)}</b> `:''}${esc(s.func||'')}${s.level?` · ${esc(s.level)}`:''}</div>`:esc(s.event||'')}${has(s.characters)?`<div class="meta">👤 ${esc(s.characters.join(', '))}</div>`:''}${s.place?`<div class="meta">📍 ${esc(s.place)}</div>`:''}${s.emotion?`<div class="emo">${esc(s.emotion)}</div>`:''}</div>`).join('')}</div>`;
  const pk = m.peak;
  const pkBox = pk ? `<div class="pkbox"><i>★ ${esc(pk.label)} cô đọng · câu ${esc(pk.range)}</i>“${esc(pk.text.length > 260 ? pk.text.slice(0,260).replace(/\s+\S*$/,'') + '…' : pk.text)}”<div class="w">Tiêu chí đạt: ${esc(pk.why.join('; '))}.${pk.sceneN ? (pk.outside ? '' : ` Đường cong cho thấy cảnh ${pk.sceneN} (${esc(pk.scene)}) là cảnh cao trào; câu này là đỉnh trong cảnh ấy.`) : ''}</div></div>` : '';
  const s7note = m.sceneMethod ? `${pkBox}<p class="note" style="margin-top:.8mm">${m.climaxWhy?`<b>Cảnh cao trào (cảnh ${ci+1}):</b> ${esc(m.climaxWhy)}. `:''}${esc((m.sceneNotes||[]).slice(0,2).join(' '))}</p>` : pkBox;
  return panel('s12 c-red', `${ph(m.sceneMethod?'Dramatic Art: cảnh và đường cong diễn tiến':(m.plotMode==='pattern'?'Đường tiến triển (không có xung đột)':'Đường cốt truyện và hành trình cảm xúc'), m.sceneMethod?`${n} cảnh · chia theo 7 dấu hiệu, rồi mới vẽ đường cong`:`${n} ${m.plotMode==='pattern'?'đơn vị':'cảnh'} theo thứ tự bản văn`)}${auto(m)}${svg}${cards}${s7note}`);
}

/* ---------- THI CA: đọc theo dòng thơ ---------- */
function poemPanel(m){
  const L = m.lines||[]; if(!L.length) return '';
  const rows = L.map(l => `<tr><td>${esc(String(l.ref).split(':').pop())}</td><td>${(l.cola||[]).map((c,i)=>`<div class="cl ${i===1?'b':i>1?'c':''}">${esc(c)}</div>`).join('')}</td><td>${l.type?`<span class="tag k-${esc(l.key||'')}">${esc(l.type)}</span> `:''}${esc(l.note||'')}</td></tr>`).join('');
  const tally = m.parallelTally ? Object.entries(m.parallelTally).map(([k,v])=>`<span class="chip">${esc(k)}: ${v}</span>`).join('') : '';
  return panel('s8 c-teal', `${ph('Đọc theo dòng thơ', `${L.length} câu · ${L.reduce((s,l)=>s+(l.cola||[]).length,0)} dòng`)}${auto(m)}
    <table class="pl">${rows}</table>${tally?`<div class="chips" style="margin-top:1mm">${tally}</div>`:''}
    <p class="note" style="margin-top:1mm">Song song: dòng B <b>lặp lại</b> (đồng nghĩa), <b>đối lại</b> (đối nghịch), <b>đẩy tiếp</b> (tiến triển/tổng hợp) hoặc <b>so sánh</b> dòng A. Futato ch.1</p>`);
}
function poemSide(m){
  const parts = [];
  if(m.psalmType) parts.push(`<div class="bk" style="border-left-color:var(--teal)"><span class="r">Loại thơ</span><h4>${esc(m.psalmType)}</h4>${esc(m.psalmBasis||'')}</div>`);
  if(has(m.imagery)) parts.push(`<div class="bk" style="border-left-color:var(--green)"><span class="r">Hình ảnh</span>${m.imagery.map(i=>`<div style="margin-top:.5mm"><b>${esc(i.image)}</b> <span class="v">${esc(i.ref)}</span>: ${esc(i.meaning)}</div>`).join('')}</div>`);
  if(has(m.contrasts)) parts.push(`<div class="bk" style="border-left-color:var(--red)"><span class="r">Tương phản</span>${m.contrasts.map(c=>`<div style="margin-top:.5mm"><span class="v">${esc(c.ref)}</span> ${esc(c.a)} <b style="color:var(--red)">↔</b> ${esc(c.b)}</div>`).join('')}</div>`);
  if(has(m.voice)){ const segs=[]; m.voice.forEach(v=>{ const l=segs[segs.length-1]; if(l&&l.v===v.v) l.to=v.ref; else segs.push({v:v.v,from:v.ref,to:v.ref}); });
    parts.push(`<div class="bk" style="border-left-color:var(--plum)"><span class="r">Giọng nói – ai nói với ai</span>${segs.map(s=>`<div style="margin-top:.4mm"><span class="v">${esc(s.from===s.to?s.from:s.from+'–'+String(s.to).split(':').pop())}</span> ${esc(s.v)}</div>`).join('')}</div>`); }
  return panel('s4 c-green', `${ph('Loại thơ · hình ảnh · giọng')}<div class="blk">${parts.join('')}</div>`);
}

/* ---------- TIÊN TRI ---------- */
function prophecyPanel(m){
  const O = m.oracles||[]; if(!O.length) return '';
  return panel('s12 c-red', `${ph('Bản đồ lời sấm', 'thể lời · người nói · nội dung')}${auto(m)}
    <div class="flow">${O.map(o=>`<div class="fl ${o.forms&&o.forms.length?'imp':''}" style="grid-template-columns:9mm 40mm 1fr"><span class="r">${esc(o.ref)}</span><span class="m">${esc(o.speaker||'')}<div class="chips">${(o.forms||[]).map(f=>`<span class="chip">${esc(f)}</span>`).join('')}</div></span><span class="q" style="font-style:normal;font-family:Lora,serif">${esc(o.text||o.content||'')}</span></div>`).join('')}</div>`);
}
/* ---------- KHÔN NGOAN ---------- */
function wisdomPanel(m){
  const S = m.sayings||[]; if(!S.length) return '';
  const types = has(m.typesOfPeople) ? `<div class="chips" style="margin-top:1mm">${m.typesOfPeople.map(t=>`<span class="chip">${esc(t.name)} · ${esc(t.refs.join(', '))}</span>`).join('')}</div>` : '';
  return panel('s12 c-green', `${ph('Bản đồ câu khôn ngoan', 'hình thức · hai con đường')}${auto(m)}
    <table class="pl">${S.map(s=>`<tr><td>${esc(String(s.ref).split(':').pop())}</td><td>${(s.cola||[s.text]).map((c,i)=>`<div class="cl ${i?'b':''}">${esc(c)}</div>`).join('')}</td><td>${(s.forms||[]).map(f=>`<span class="tag" style="background:var(--green)">${esc(f)}</span>`).join(' ')} ${esc(s.note||'')}</td></tr>`).join('')}</table>${types}`);
}
/* ---------- KHẢI THỊ ---------- */
function apocPanel(m){
  const parts = [];
  if(has(m.visions)) parts.push(`<div class="bk" style="border-left-color:var(--plum)"><span class="r">Khung khải tượng</span>${m.visions.map(v=>`<div style="margin-top:.4mm"><span class="v">${esc(v.ref)}</span> ${esc(v.text)}</div>`).join('')}</div>`);
  if(has(m.interpretations)) parts.push(`<div class="bk" style="border-left-color:var(--gold)"><span class="r">Lời giải nghĩa ngay trong bản văn</span>${m.interpretations.map(v=>`<div style="margin-top:.4mm"><span class="v">${esc(v.ref)}</span> ${esc(v.text)}</div>`).join('')}</div>`);
  const sym = has(m.symbols) ? `<table class="sym">${m.symbols.map(s=>`<tr><td>${esc(s.symbol)} <span class="v">${esc(s.ref)}</span></td><td>${esc(s.meaning)} <span class="src">${esc(s.basis||'')}</span></td></tr>`).join('')}</table>` : '<p class="note">Không tìm thấy biểu tượng quen thuộc.</p>';
  return panel('s7 c-plum', `${ph('Biểu tượng → ý nghĩa', 'tìm gốc Cựu Ước trước')}${auto(m)}${sym}`) + panel('s5 c-plum', `${ph('Khải tượng và lời giải')}<div class="blk">${parts.join('')||'<p class="note">—</p>'}</div>`);
}
/* ---------- THƯ TÍN ---------- */
function epistlePanel(m){
  const F = m.flow||[]; if(!F.length) return '';
  return panel('s12 c-gold', `${ph('Mạch lập luận', `${m.imperatives||0} câu mệnh lệnh · màu vàng = mệnh lệnh`)}${auto(m)}
    <div class="flow">${F.map(f=>`<div class="fl ${f.mood==='Mệnh lệnh'?'imp':''}"><span class="r">${esc(f.ref)}</span><span class="m">${esc(f.connector?('“'+f.connector+'” '):'')}${esc(f.move||f.mood||'')}</span><span>${esc(f.text)}</span></div>`).join('')}</div>`);
}
/* ---------- LUẬT PHÁP ---------- */
function lawPanel(m){
  const L = m.laws||[]; if(!L.length) return '';
  return panel('s12 c-navy', `${ph('Bản đồ luật', 'tuyệt đối · tình huống · lý do · hình phạt')}${auto(m)}
    <div class="flow">${L.map(l=>`<div class="fl" style="grid-template-columns:9mm 36mm 1fr"><span class="r">${esc(l.ref)}</span><span class="m">${esc(l.kind)}<div class="chips">${l.motive?'<span class="chip">có lý do (vì ta là…)</span>':''}${l.penalty?'<span class="chip" style="background:var(--red-t);color:var(--red)">hình phạt</span>':''}</div></span><span>${esc(l.text)}</span></div>`).join('')}</div>`);
}

/* ---------- lăng kính phương pháp ---------- */
function lensPanel(m){
  const L = has(m.lenses) ? m.lenses.map(l=>Array.isArray(l)?{name:l[0],text:l[1]}:l) : ((m.method||BD.methodFor(m.genre, m.lang)).lenses||[]).map(l=>({name:l[0],text:l[1]}));
  return panel('s12 c-teal', `${ph('Bốn lăng kính đọc', BD.GENRES[m.genre].vi)}<div class="lens">${L.slice(0,4).map(l=>`<div class="ln"><h3>${esc(l.name)}</h3>${esc(l.text)}${l.src?` <span class="src">${esc(l.src)}</span>`:''}</div>`).join('')}</div>`);
}

/* ---------- TRANG 2 ---------- */
function structurePanel(m){
  const st = m.structure; if(!st || (!has(st.items) && !st.note)) return '';
  const items = st.items||[];
  const n = items.length; const mid = (n-1)/2;
  const cls = ['pA','pB','pC','pD','pE'];
  const rows = items.map((it,i)=>{ const lvl = it.level!=null ? it.level : Math.round(Math.min(i, n-1-i)); const center = it.center || (st.type==='chiasm' && n%2===1 && i===Math.floor(mid));
    return `<div class="cr ${center?'pE':cls[Math.min(lvl,3)]} i${Math.min(lvl,4)}"><span class="k">${esc(it.label)}</span><span class="c">${esc(it.range||'')}</span><span>${esc(it.text)}</span></div>`; }).join('');
  const label = {chiasm:'Cấu trúc đồng tâm (chiasm)',inclusio:'Khung bao (inclusio)',parallel:'Cấu trúc song song',linear:'Cấu trúc tuyến tính'}[st.type]||'Cấu trúc';
  return panel('s6 c-navy', `${ph(label, 'một đề xuất đọc')}<div class="ch">${rows}</div>${st.note?`<p class="note" style="margin-top:1mm">${esc(st.note)}</p>`:''}`);
}
function relationSvg(m){
  const C = (m.characters||[]).slice(0,7); if(C.length<2) return '';
  const W=480,H=C.length<=3?190:300,cx=W/2,cy=H/2+6,R=C.length<=3?62:110;
  const pos = {}; C.forEach((c,i)=>{ const a = C.length===2 ? Math.PI*(1-i) : -Math.PI/2 + i*2*Math.PI/C.length; pos[c.name] = [cx+(C.length===2?150:R*1.45)*Math.cos(a), cy+R*Math.sin(a)]; });
  const rel = (m.relations||[]).filter(r=>pos[r.from]&&pos[r.to]);
  const edges = rel.filter(r=>!r.weak || /([2-9]|\d\d) câu/.test(r.label)).map(r=>{ const [x1,y1]=pos[r.from],[x2,y2]=pos[r.to]; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${r.weak?'#C9CFD8':'#9B2F2F'}" stroke-width="${r.weak?1.5:2.5}" ${r.weak?'stroke-dasharray="4 3"':'marker-end="url(#ar)"'}/><text x="${(x1+x2)/2}" y="${(y1+y2)/2-3}" font-size="10" text-anchor="middle" fill="${r.weak?'#8C93A1':'#9B2F2F'}" font-weight="700" paint-order="stroke" stroke="#fff" stroke-width="3">${r.weak?'':esc(r.label)}</text>`; }).join('');
  const maxc = Math.max(1,...C.map(c=>c.count||c.speaks||1));
  const nodes = C.map((c,i)=>{ const [x,y]=pos[c.name]; const r = 30 + 9*((c.count||1)/maxc); const div = /Chúa|Đức|Giê-hô-va|Cha/.test(c.name);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${div?'#C8922E':(i===0?'#1B365D':'#fff')}" stroke="#1B365D" stroke-width="2"/><text x="${x}" y="${y+3}" font-size="${c.name.length>11?9:10.5}" font-weight="800" text-anchor="middle" fill="${div||i===0?'#fff':'#1B365D'}">${esc(c.name.length>16?c.name.slice(0,15)+'…':c.name)}</text>${c.role?`<text x="${x}" y="${y+r+11}" font-size="9" text-anchor="middle" fill="#5E6675">${esc(c.role.slice(0,28))}</text>`:''}`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}"><defs><marker id="ar" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9B2F2F"/></marker></defs>${edges}${nodes}</svg>`;
}
function charPanel(m){
  const C = m.characters||[]; if(!C.length) return '';
  const svg = ['narrative','discourse'].includes(m.genre) ? relationSvg(m) : '';
  const list = `<div class="blk" style="margin-top:1mm">${C.map(c=>`<div style="font-size:6.4pt;line-height:1.3"><b style="color:var(--navy)">${esc(c.name)}</b>${c.role?` · ${esc(c.role)}`:''}${c.note?` <span class="note">${esc(c.note)}</span>`:''}</div>`).join('')}</div>`;
  return panel('s6 c-plum', `${ph(m.genre==='narrative'?'Quan hệ nhân vật':'Nhân vật / người được nói đến')}${auto(m)}${svg}${list}`);
}
function keywordPanel(m){
  const K = m.keywords||[]; if(!K.length) return '';
  const all = (m.verses||[]).map(v=>v.ref);
  return panel('s6 c-red', `${ph('Từ khóa lặp lại', 'Leitwort · Bar-Efrat ch.5')}${auto(m)}
    <table class="kw">${K.slice(0,12).map(k=>`<tr><td class="w">${esc(k.word)}</td><td class="n">${k.count}</td><td>${all.length&&all.length<=40?`<div class="dots">${all.map(r=>`<i class="${(k.refs||[]).includes(r)?'on':''}">${esc(String(r).split(':').pop())}</i>`).join('')}</div>`:esc((k.refs||[]).join(', '))}${k.note?`<div class="note">${esc(k.note)}</div>`:''}</td></tr>`).join('')}</table>`);
}
function sceneTable(m){
  const S = m.scenes||[]; if(!S.length) return '';
  if(m.sceneMethod && BD.sevenPanel) return BD.sevenPanel(m, panel, ph) + (BD.reactPanel ? BD.reactPanel(m, panel, ph) : '') + (BD.dramaMethodPanel ? BD.dramaMethodPanel(m, panel, ph) : '');
  const ci = m.climaxIndex;
  return panel('s12 c-navy', `${ph('Phân cảnh kịch tính', 'sự kiện · xung đột · không khí · ý nghĩa')}
    <table class="sc"><tr><th>#</th><th>Câu</th><th>Sự kiện chính (theo bản văn)</th><th>Xung đột · căng thẳng</th><th>Không khí</th><th>Ý nghĩa thần học</th></tr>
    ${S.map((s,i)=>`<tr class="${i===ci?'peak':''}"><td>${s.n||i+1}</td><td class="vs">${esc(s.range)}</td><td>${esc(s.event)}</td><td class="${s.conflict?'':'fillin'}">${esc(s.conflict||'')} <span class="tens" style="width:${(s.tension||0)*1.2}mm"></span></td><td class="${s.emotion?'':'fillin'}">${esc(s.emotion||'')}</td><td class="${s.theology?'':'fillin'}">${esc(s.theology||'')}</td></tr>`).join('')}</table>`);
}
function dialoguePanel(m){
  const D = m.dialogue; if(!D || !has(D.speeches)) return '';
  return panel('s6 c-gold', `${ph('Đối thoại', `${D.speeches.length} lời nói · ${Math.round((D.ratio||0)*100)}% bản văn`)}${auto(m)}
    <div class="flow">${D.speeches.map(s=>`<div class="fl" style="grid-template-columns:9mm 24mm 1fr"><span class="r">${esc(s.ref)}</span><span class="m">${esc(s.speaker)}</span><span class="q">“${esc(s.quote)}”</span></div>`).join('')}</div>
    <p class="note" style="margin-top:1mm">Ai nói, ai im lặng? Lời đầu tiên của nhân vật thường bày tỏ con người họ (Alter ch.4).</p>`);
}
function techPanel(m){
  const T = m.techniques||[]; if(!T.length) return '';
  return panel('s6 c-plum', `${ph('Kỹ thuật văn chương')}${auto(m)}<div class="tech">${T.map(t=>`<div class="tk"><h4>${esc(t.name)} ${t.ref?`<span class="v">${esc(t.ref)}</span>`:''}</h4>${esc(t.note)}</div>`).join('')}</div>`);
}
function echoPanel(m){
  const E = m.echoes||[]; if(!E.length) return '';
  return panel('s6 c-green', `${ph('Tiếng vọng trong Kinh Thánh', 'liên văn bản')}<div class="echo">${E.map(e=>`<div class="ec"><span class="r">${esc(e.ref)}</span><div>${esc(e.note)}</div></div>`).join('')}</div>`);
}
function gapsPanel(m){
  const g = m.gaps; if(!g || (!g.said && !g.silent)) return '';
  return panel('s12 c-navy', `${ph('Bản văn nói rõ · bản văn im lặng')}<div class="gaps"><div><h4>Bản văn nói rõ</h4>${esc(g.said)}</div><div><h4>Bản văn im lặng (khoảng trống)</h4>${esc(g.silent)}</div></div>`);
}
function theologyPanel(m){
  const t = m.theology; if(!t) return '';
  return panel('s12 c-gold', `${ph('Thông điệp thần học')}${m.bigIdea?`<div class="big">${esc(m.bigIdea)}</div>`:''}
    <div class="theo four"><div class="th t1"><h4>Về Đức Chúa Trời</h4>${esc(t.god)}</div><div class="th t2"><h4>Về con người</h4>${esc(t.humanity)}</div><div class="th t3"><h4>Nguyên tắc</h4>${esc(t.principle)}</div><div class="th t4"><h4>Trong chương trình cứu chuộc</h4>${esc(t.redemptive)}</div></div>`);
}
function methodPanel(m){
  const M = m.method||BD.methodFor(m.genre, m.lang);
  const qs = has(m.questions) ? m.questions : M.questions;
  const sermon = has(m.sermonOutline) ? `<div style="margin-top:1.4mm"><b style="color:var(--navy);font-size:7.2pt">Dàn bài giảng đi theo bản văn</b><div class="outline" style="margin-top:.6mm">${m.sermonOutline.map((s,i)=>`<div class="ol"><span class="r">${esc(s.range||'')}</span><div><b>${i+1}.</b> ${esc(s.point)}</div></div>`).join('')}</div></div>` : '';
  return panel('s12 c-teal', `${ph('Phương pháp đọc '+BD.GENRES[m.genre].vi, (M.sources||[])[0]||'')}
    <div class="rh">${M.steps.map((s,i)=>`<div class="${i===M.steps.length-1?'me':''}"><b>${i+1}</b>${esc(s)}</div>`).join('')}</div>
    <div class="two" style="margin-top:1.6mm"><div class="do"><h4>✓ Nên</h4>${(m.dos||M.dos).map(d=>`<div>✓ ${esc(d)}</div>`).join('')}</div><div class="dont"><h4>✕ Tránh</h4>${(m.donts||M.donts).map(d=>`<div>✕ ${esc(d)}</div>`).join('')}</div></div>
    ${(BD.BASIS && BD.BASIS[m.genre]) ? `<div style="margin-top:1.6mm"><b style="color:var(--navy);font-size:7.2pt">Nền tảng học thuật cho từng phần của bản đồ</b><table class="sev rc" style="margin-top:.6mm">${BD.BASIS[m.genre].map(r=>`<tr><td class="lb" style="width:48mm">${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>` : ''}
    <div style="margin-top:1.6mm"><b style="color:var(--navy);font-size:7.2pt">Câu hỏi học Kinh Thánh</b><div class="qs" style="margin-top:.6mm">${qs.map(q=>`<div>${esc(q)}</div>`).join('')}</div></div>${sermon}`);
}
function foot(m, p){
  const M = m.method||BD.methodFor(m.genre, m.lang);
  const src = has(m.sources) ? m.sources : M.sources;
  return `<footer class="foot"><span><b>Bản đồ thể loại văn · ${esc(m.ref)}</b> · Nguồn: ${esc(src.join(' · '))}</span><span>Phân tích trên máy · tài liệu dự án · Trang <span class="pgno">${p}</span></span></footer>`;
}


/* ---------- bối cảnh cần biết ---------- */
function contextPanel(m){
  const c = m.context; if(!c || !(c.author || c.setting || has(c.culture) || c.near)) return '';
  const row = (k, v) => v ? `<div class="cxr"><b>${esc(k)}</b><div>${v}</div></div>` : '';
  const near = c.near || {};
  const pos = c.section ? `${esc(c.section)}${has(c.before)?`<br><span class="note">Trước đó: ${esc(c.before[0].title)} (${esc(c.before[0].range)})</span>`:''}${has(c.after)?`<br><span class="note">Sau đó: ${esc(c.after[0].title)} (${esc(c.after[0].range)})</span>`:''}` : '';
  const outline = has(c.sections) ? `<div class="bk-out">${c.sections.map(s=>`<span class="${c.section && c.section.startsWith(s.label)?'on':''}">${s.a===s.b?s.a:s.a+'–'+s.b} ${esc(s.label)}</span>`).join('')}</div>` : '';
  return panel('s12 c-green', `${ph('Bối cảnh cần biết', 'sách · vị trí · ngữ cảnh gần · văn hóa')}
    <div class="cxg"><div>
      ${row('Tác giả', esc(c.author))}${row('Thời điểm', esc(c.date))}${row('Hoàn cảnh & người nhận', esc(c.setting || c.historical))}${row('Mục đích & chủ đề của sách', esc(c.purpose))}
    </div><div>
      ${row('Vị trí của đoạn trong sách', pos)}
      ${row('Câu ngay trước', near.prev ? `<span class="r">${esc(near.prev.ref)}</span> ${esc(near.prev.text)}` : '')}
      ${row('Câu ngay sau', near.next ? `<span class="r">${esc(near.next.ref)}</span> ${esc(near.next.text)}` : '')}
    </div></div>
    ${outline ? row('Bố cục cả sách', outline) : ''}
    ${has(c.culture) ? row('Bối cảnh văn hóa – lịch sử trong đoạn', `<ul class="ev">${c.culture.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`) : ''}
    ${c.source ? `<p class="note" style="margin-top:.8mm">Nguồn bối cảnh: ${esc(c.source)}</p>` : ''}`);
}

/* ---------- nghiên cứu từ nguyên ngữ ---------- */
function wordPanel(m){
  const W = m.wordStudy||[]; if(!W.length) return '';
  const card = w => `<div class="wd"><div class="wh"><span class="lm ${w.language==='Hê-bơ-rơ'?'heb':'grk'}">${esc(w.lemma)}</span><span class="tl">${esc(w.translit)}</span><span class="st">${esc(w.strong)} · ${esc(w.language)}</span></div>
    <div class="gl2"><b>${esc(w.gloss)}</b>${w.vi?` · Truyền Thống thường dịch: <b>“${esc(w.vi)}”</b>`:''}</div>
    ${w.defVi && m.lang!=='en' ? `<div class="df vi">${esc(w.defVi)}</div><div class="df en"><b>Tự điển (Anh):</b> ${esc(w.definition)}</div>` : `<div class="df">${esc(w.definition)}</div>`}
    <div class="us"><b>Trong đoạn:</b> câu ${esc(w.inPassage.join(', '))} · <b>Cả Kinh Thánh:</b> ${w.total} lần · <b>Trong sách này:</b> ${w.inBook} lần</div>
    ${w.firstUse?`<div class="us"><b>Lần đầu xuất hiện:</b> ${esc(w.firstUse.ref)} “${esc(w.firstUse.text)}”</div>`:''}
    ${has(w.sameBook)?`<div class="us"><b>Cùng sách:</b> ${esc(w.sameBook.join('; '))}</div>`:''}
    ${has(w.otherBooks)?`<div class="us"><b>Sách khác:</b> ${w.otherBooks.map(o=>`${esc(o.ref)}`).join('; ')}</div>`:''}</div>`;
  return panel('s12 c-plum', `${ph('Nghiên cứu từ nguyên ngữ', 'Hê-bơ-rơ / Hy Lạp · tự điển BDB rút gọn, Abbott-Smith (STEP Bible)')}<div class="wds">${W.map(card).join('')}</div>
    <p class="note" style="margin-top:.8mm">Từ được chọn vì lặp lại trong đoạn, hiếm trong Kinh Thánh hoặc mang nặng ý nghĩa thần học. Định nghĩa tiếng Việt soạn sẵn cho các từ then chốt; kèm tự điển tiếng Anh (STEP Bible) và chữ bản Truyền Thống thường dịch. Đào sâu thêm: HALOT (Hê-bơ-rơ), BDAG / Louw–Nida (Hy Lạp).</p>`);
}
/* ---------- liên kết bản văn ---------- */
function intertextPanel(m){
  const X = m.intertext; if(!X || !(has(X.sameBook)||has(X.otherBooks)||has(X.quotes))) return '';
  const item = o => `<div class="ix"><span class="r">${esc(o.ref)}</span> ${esc(o.text||'')}${has(o.shared)?` <span class="note">(cùng từ gốc: ${esc(o.shared.join(', '))})</span>`:''}</div>`;
  const q = has(X.quotes) ? `<div class="ixc"><h4>Tân Ước trích Cựu Ước</h4>${X.quotes.map(x=>`<div class="ix"><span class="r">${esc(x.ot.ref)}</span> ${esc(x.ot.text)}<br>→ <span class="r">${esc(x.nt.ref)}</span> ${esc(x.nt.text)}</div>`).join('')}<p class="note">Xem Beale & Carson, Commentary on the NT Use of the OT; Archer & Chirichigno.</p></div>` : '';
  return panel('s12 c-teal', `${ph('Liên kết bản văn', 'cùng từ gốc Hê-bơ-rơ / Hy Lạp · trích dẫn')}<div class="ixg">
    ${has(X.sameBook)?`<div class="ixc"><h4>Trong cùng sách</h4>${X.sameBook.map(item).join('')}</div>`:''}
    ${has(X.otherBooks)?`<div class="ixc"><h4>Ở các sách khác</h4>${X.otherBooks.map(item).join('')}</div>`:''}
    ${q}</div>`);
}
/* ---------- nhân vật & địa danh trong lịch sử ---------- */
function peoplePanel(m){
  const P = m.people||[]; if(!P.length && !has(m.wordStudy)) return '';
  if(!P.length) return panel('s12 c-navy', `${ph('Nhân vật & địa danh: bối cảnh lịch sử')}<p style="font-size:6.6pt;margin-top:1mm">Đoạn này không nêu tên riêng của người hay địa danh trong nguyên ngữ${m.genre==='narrative'||m.genre==='discourse'?' (nhân vật được gọi bằng danh xưng chung, như trong một ví dụ hay một bản tường thuật mang tính phổ quát)':''}. Bối cảnh lịch sử của sách xem ở khung “Bối cảnh cần biết”.</p>`);
  return panel('s12 c-navy', `${ph('Nhân vật & địa danh: bối cảnh lịch sử', 'tự điển tên riêng STEP Bible')}<div class="pp">${P.map(p=>`<div class="pe"><b>${esc(p.name)}</b> <span class="orig">${esc(p.original)}</span> <span class="r">${esc(p.refs.join(', '))}</span><div>${esc(p.note)}</div></div>`).join('')}</div>`);
}
/* ---------- giáo lý liên quan + tài liệu đọc thêm ---------- */
function readingPanel(m){
  const D = m.doctrines||[], R = m.readingList||[]; if(!D.length && !R.length) return '';
  return panel('s12 c-gold', `${ph('Giáo lý liên quan và tài liệu đọc thêm', 'từ thư viện tài liệu của dự án')}<div class="two">
    <div>${D.length?`<h4 style="color:var(--navy);font-size:7pt">Giáo lý liên quan</h4>${D.map(d=>`<div class="rl">• <b>${esc(d.topic)}</b> — ${esc(d.ref)}</div>`).join('')}`:''}</div>
    <div><h4 style="color:var(--navy);font-size:7pt">Đọc thêm cho đoạn này</h4>${R.map(r=>`<div class="rl">• ${esc(r)}</div>`).join('')}</div></div>`);
}
/* ---------- khung để trống cho người dùng tự ghi (không bao giờ bỏ phần nào) ---------- */
const lines = n => `<div class="lines">${'<i></i>'.repeat(n)}</div>`;
function blankPanel(cls, title, hint, n){ return panel(cls+' blank', `${ph(title,'tự điền')}<p class="hint">${esc(hint)}</p>${lines(n||4)}`); }
const BLANK = {
  people: m => blankPanel('s12 c-navy', 'Nhân vật & địa danh: bối cảnh lịch sử', 'Nhập tham chiếu (ví dụ Ma-thi-ơ 17:1-13) để app tra tên riêng theo nguyên ngữ.', 2),
  words: m => blankPanel('s12 c-plum', 'Nghiên cứu từ nguyên ngữ', 'Nhập tham chiếu để app tra từ Hê-bơ-rơ / Hy Lạp của đoạn này.', 2),
  links: m => blankPanel('s12 c-teal', 'Liên kết bản văn', 'Nhập tham chiếu để app tìm các đoạn dùng cùng từ gốc.', 2),
  reading: m => blankPanel('s12 c-gold', 'Giáo lý liên quan và tài liệu đọc thêm', 'Nhập tham chiếu để app gợi ý tài liệu.', 2),
  context: m => blankPanel('s12 c-green', 'Bối cảnh cần biết', 'Nhập tham chiếu (ví dụ Sáng Thế Ký 1:1-31) để app tự liệt kê bối cảnh của sách và đoạn.', 3),
  main: m => blankPanel('s12 c-red', 'Diễn tiến của bản văn', 'Chia đoạn thành các đơn vị nhỏ. Ghi câu, ý chính và từ nối giữa các đơn vị.', 6),
  structure: m => blankPanel('s6 c-navy', 'Cấu trúc', 'Bản văn được sắp xếp thế nào: tuyến tính, song song, khung bao hay đồng tâm? Ghi các đơn vị A, B, C…', 5),
  chars: m => blankPanel('s6 c-plum', 'Nhân vật / người được nói đến', 'Ai có mặt? Ai nói, ai im lặng? Quan hệ giữa họ ra sao?', 5),
  scenes: m => blankPanel('s12 c-navy', 'Phân cảnh', 'Mỗi cảnh: câu, sự kiện, xung đột, không khí, ý nghĩa thần học.', 5),
  keywords: m => blankPanel('s6 c-red', 'Từ khóa lặp lại', 'Từ nào lặp lại nhiều lần? Lặp ở đâu và có thay đổi không?', 4),
  dialogue: m => panel('s6 c-gold blank', `${ph('Đối thoại','tự điền')}<p class="hint">Đoạn này không có lời nói trực tiếp mà máy nhận ra. Vì sao người kể chỉ thuật lại mà không cho nhân vật nói?</p>${lines(3)}`),
  tech: m => blankPanel('s6 c-plum', 'Kỹ thuật văn chương', 'Lặp lại, tương phản, điệp khúc, chơi chữ, chi tiết bất ngờ… Ghi câu và tác dụng.', 4),
  echoes: m => blankPanel('s6 c-green', 'Tiếng vọng trong Kinh Thánh', 'Tìm 3 chỗ khác trong Kinh Thánh nói cùng chủ đề hoặc dùng cùng hình ảnh. Ghi câu và điểm giống nhau.', 4),
  gaps: m => panel('s12 c-navy blank', `${ph('Bản văn nói rõ · bản văn im lặng','tự điền')}<div class="gaps"><div><h4>Bản văn nói rõ</h4><p class="hint">Điều gì được nói thẳng, nhấn mạnh hoặc lặp lại?</p>${lines(3)}</div><div><h4>Bản văn im lặng (khoảng trống)</h4><p class="hint">Điều gì không được kể? Đừng lấp bằng tưởng tượng (Alter ch.6).</p>${lines(3)}</div></div>`),
  theology: m => panel('s12 c-gold blank', `${ph('Thông điệp thần học','tự điền')}<div class="big" style="font-style:normal;font-family:inherit;font-size:6.8pt">Ý chính của đoạn (một câu): ${lines(1)}</div><div class="theo four"><div class="th t1"><h4>Về Đức Chúa Trời</h4>${lines(3)}</div><div class="th t2"><h4>Về con người</h4>${lines(3)}</div><div class="th t3"><h4>Nguyên tắc</h4>${lines(3)}</div><div class="th t4"><h4>Trong chương trình cứu chuộc</h4>${lines(3)}</div></div>`),
};
/* ---------- BẢN ĐỒ CẢ SÁCH ---------- */
const BOOK_QS = ['Sách được viết cho ai, trong hoàn cảnh nào? Hoàn cảnh đó giải thích những nhấn mạnh nào của sách?','Câu then chốt nào tóm tắt mục đích của sách? Vì sao?','Bố cục chia sách thành mấy phần? Mỗi phần góp gì vào ý chính?','Những từ và chủ đề nào lặp lại xuyên suốt sách?','Đức Chúa Trời được bày tỏ thế nào trong sách (danh xưng, việc làm, lời phán)?','Sách nằm ở đâu trong câu chuyện lớn: sáng tạo – sa ngã – cứu chuộc – tạo dựng mới?','Tân Ước dùng sách này (hoặc sách này dùng Cựu Ước) như thế nào?','Hội Thánh hôm nay cần nghe sứ điệp nào của sách? Áp dụng cụ thể ra sao?'];
function bkMast(m, page){
  const G = BD.GENRES[m.genre];
  const geo = `<svg class="geo" viewBox="0 0 800 120" preserveAspectRatio="none"><defs><linearGradient id="mgb" x1="0" x2="1"><stop offset="0" stop-color="${G.color}"/><stop offset="1" stop-color="#1B365D"/></linearGradient></defs><rect width="800" height="120" fill="url(#mgb)"/><g stroke="#C8922E" stroke-opacity=".22" fill="none">${Array.from({length:9},(_,i)=>`<circle cx="700" cy="60" r="${14+i*16}"/>`).join('')}</g></svg>`;
  if(page!==1) return `<header class="mast mast2">${geo}<div class="in"><div><div class="kicker">Bản đồ cả sách · ${esc(m.ref)} · trang <span class="pgno">${page}</span></div><h1>${esc(m.ref)}: <span>${page===2?'diễn tiến từng chương và nhân vật':page==='+'?'tiếp theo':'nguyên ngữ, liên kết và cách giảng dạy'}</span></h1></div></div></header>`;
  return `<header class="mast">${geo}<div class="in"><div>
    <div class="kicker">Bản đồ cả sách · ${esc(m.group)} · Kinh Thánh 1926</div>
    <h1>${esc(m.ref)}</h1>
    <div class="sub">${esc(m.bookEn)} · ${m.chapterCount} chương · ${m.verseCount} câu · ${esc(G.vi)}</div></div>
    <div class="badge"><div class="n">${G.icon}</div><div class="t">${esc(G.vi)}<br>${m.chapterCount} chương</div></div></div></header>`;
}
function bkFoot(m, p){
  const src = (m.method && m.method.sources) || [];
  return `<footer class="foot"><span><b>Bản đồ cả sách · ${esc(m.ref)}</b> · Nguồn: ${esc([...new Set([m.context.source].concat(src).join(' · ').split(' · ').map(x=>x.trim()).filter(Boolean))].join(' · '))}</span><span>Phân tích trên máy · tài liệu dự án · Trang <span class="pgno">${p}</span></span></footer>`;
}
function bkGenre(m){
  const cells = m.chapters.map(c => { const G = BD.GENRES[c.genre]; return `<span class="bkc${c.mixed?' mx':''}" style="background:${G.color}" title="${esc(G.vi)}">${c.c}</span>`; }).join('');
  const legend = m.genreShare.map(s => { const G = BD.GENRES[s.genre]; return `<span class="bkl"><i style="background:${G.color}"></i>${G.icon} ${esc(G.vi)} <b>${s.pct}%</b> <span class="note">(${s.verses} câu)</span></span>`; }).join('');
  return panel('s12 c-navy', `${ph('Thể loại văn theo từng chương', 'mỗi ô là một chương · màu = thể loại')}<div class="bkstrip${m.chapterCount>60?' dense':''}">${cells}</div><div class="bkleg">${legend}</div>
    <p class="note" style="margin-top:.6mm">Máy nhận diện thể loại từng chương theo vị trí trong Kinh Thánh, các đoạn ngoại lệ đã biết (bài ca, luật, lời chúc phước…) và dấu hiệu trong bản văn. Ô có chấm trắng: bản văn có dấu hiệu pha trộn thể loại, nên đọc kỹ.</p>`);
}
function bkIdea(m){
  const c = m.context; const tiles = [['Chương', m.chapterCount], ['Câu', m.verseCount], ['Phần chính', m.outline.length || 1], ['Chỗ Tân Ước trích', m.quoteCount]];
  return panel('s12 c-gold', `${ph('Ý chính và mục đích của sách')}<div class="bkidea"><div><div class="big">${esc(c.purpose || 'Mục đích của sách: xem phần bối cảnh.')}</div>
    ${c.redemptive?`<div class="bkred"><b>Trong chương trình cứu chuộc:</b> ${esc(c.redemptive)}</div>`:''}</div>
    <div class="bktiles">${tiles.map(t=>`<div class="bkt"><b>${t[1]}</b><span>${esc(t[0])}</span></div>`).join('')}</div></div>`);
}
const SEC_COL = ['#1B365D','#C8922E','#1E6C75','#9B2F2F','#5A3F7C','#3E6B37','#8A5A1E','#24497A','#4A4F5C'];
function bkOutline(m){
  const O = m.outline.length ? m.outline : [{ a:1, b:m.chapterCount, label: m.ref }];
  const N = m.chapterCount || 1;
  const bar = O.map((s,i) => `<div class="bkseg" style="flex:${Math.max(1, Math.min(s.b,N)-s.a+1)};background:${SEC_COL[i%SEC_COL.length]}"><b>${s.a===s.b?s.a:s.a+'–'+s.b}</b></div>`).join('');
  const rows = O.map((s,i) => { const se = (m.series||[])[i] || {}; return `<div class="bkor"><i style="background:${SEC_COL[i%SEC_COL.length]}"></i><span class="r">ch. ${s.a===s.b?s.a:s.a+'–'+s.b}</span><div><b>${esc(s.label)}</b>${se.key?` <span class="note">· câu then chốt ${esc(se.key)}: “${esc(cut(se.text, 22))}”</span>`:''}</div></div>`; }).join('');
  return panel('s12 c-red', `${ph('Bố cục cả sách', 'độ dài mỗi khối tỷ lệ với số chương')}<div class="bkbar">${bar}</div><div class="bkout2">${rows}</div>`);
}
const cut = (t, n) => { const w = String(t||'').split(/\s+/); return w.slice(0,n).join(' ') + (w.length>n?'…':''); };
function bkContext(m){
  const c = m.context; const row = (k, v) => v ? `<div class="cxr"><b>${esc(k)}</b><div>${esc(v)}</div></div>` : '';
  if(!(c.author||c.date||c.setting)) return '';
  return panel('s12 c-green', `${ph('Bối cảnh lịch sử của sách', 'tác giả · thời điểm · hoàn cảnh')}<div class="cxg"><div>${row('Tác giả', c.author)}${row('Thời điểm', c.date)}</div><div>${row('Hoàn cảnh & người nhận', c.setting)}${row('Mục đích & chủ đề', c.purpose)}</div></div>
    ${c.source?`<p class="note" style="margin-top:.8mm">Nguồn bối cảnh: ${esc(c.source)}. Tác giả và thời điểm theo quan điểm truyền thống Tin Lành; chỗ còn tranh luận ghi “có thể”.</p>`:''}`);
}
function bkChapters(m){
  const per = 34; const parts = [];
  for(let i=0; i<m.chapters.length; i+=per){
    const rows = m.chapters.slice(i, i+per).map((c, j) => { const G = BD.GENRES[c.genre]; const prev = m.chapters[i+j-1]; const newSec = j===0 || !prev || prev.section!==c.section;
      return `<tr class="${newSec&&j?'ns':''}"><td class="cn">${c.c}</td><td><span class="gdot" style="background:${G.color}" title="${esc(G.vi)}"></span></td><td class="sec">${newSec?`<b>${esc(c.section)}</b>`:''}</td><td class="kwc">${esc(c.keywords.join(' · '))}</td><td>${c.key?`<span class="r">${c.c}:${c.key.v}</span> ${esc(cut(c.key.text, 16))}`:''}</td></tr>`; }).join('');
    const a = m.chapters[i].c, b = m.chapters[Math.min(i+per, m.chapters.length)-1].c;
    parts.push(panel('s12 c-navy', `${ph('Diễn tiến từng chương', m.chapters.length>per?`chương ${a}–${b}`:'phần · từ đặc trưng · câu then chốt')}<table class="bktab"><thead><tr><th>Ch.</th><th></th><th>Thuộc phần</th><th>Từ đặc trưng của chương</th><th>Câu then chốt (được tham chiếu nhiều nhất)</th></tr></thead><tbody>${rows}</tbody></table>`));
  }
  return parts.join('');
}
function bkPeople(m, placesOnly){
  const P = m.persons||[], L = m.places||[], T = m.groups||[];
  const item = p => `<div class="pe"><b>${esc(p.name)}</b> <span class="orig">${esc(p.original)}</span> <span class="r">${p.verses} câu · ${esc(p.range)}</span>${p.note?`<div>${esc(p.note)}</div>`:''}</div>`;
  const chip = p => `<span class="chip">${esc(p.name)} <span class="note">${p.verses}</span></span>`;
  const left = P.length ? P.map(item).join('') : '<p class="note">Sách này hầu như không nêu tên người (thường gặp ở thơ, văn khôn ngoan hoặc thư ngắn).</p>';
  return (placesOnly ? '' : panel('s6 c-plum', `${ph('Nhân vật chính', 'theo số câu có tên trong nguyên ngữ')}<div class="pp">${left}</div>`))
    + panel('s6 c-teal', `${ph('Địa danh và dân tộc')}${L.length?`<div class="pp">${L.map(item).join('')}</div>`:'<p class="note">Sách này hầu như không nêu địa danh.</p>'}${T.length?`<div style="margin-top:1mm"><b style="font-size:6.8pt;color:var(--navy)">Dân tộc, nhóm người:</b><div class="chips">${T.map(chip).join('')}</div></div>`:''}`);
}
function bkDivine(m){
  const D = m.divine||[]; const max = Math.max(1, ...D.map(d=>d.count));
  const body = D.length ? D.map(d => `<div class="bkbr"><span>${esc(d.label)}</span><i style="width:${Math.round(d.count/max*100)}%"></i><b>${d.count}</b></div>`).join('') : '<p class="note">Sách không gọi tên Đức Chúa Trời trực tiếp (như Ê-xơ-tê, Nhã Ca). Hãy tìm sự quan phòng ẩn giấu của Ngài qua các biến cố.</p>';
  return panel('s6 c-gold', `${ph('Đức Chúa Trời trong sách', 'số lần xuất hiện')}${body}<p class="note" style="margin-top:.6mm">Đếm theo bản ${m.lang==='en'?'KJV':'Truyền Thống 1926'}. Danh xưng nổi bật cho biết sách nhấn mạnh khía cạnh nào của Đức Chúa Trời.</p>`);
}
function bkKeyVerses(m){
  const K = m.keyVerses||[];
  return panel('s6 c-red', `${ph('Câu then chốt', 'được các sách khác tham chiếu nhiều nhất')}${K.length?`<div class="echo">${K.map(k=>`<div class="ec"><span class="r">${esc(k.ref)}</span><div>${esc(k.text)}</div></div>`).join('')}</div>`:'<p class="note">Chưa có dữ liệu tham chiếu chéo.</p>'}<p class="note" style="margin-top:.6mm">Xếp theo số lượt tham chiếu chéo (OpenBible.info). Nên học thuộc và dùng làm trục cho loạt bài giảng.</p>`);
}
function bkWords(m){
  const W = m.wordStudy||[]; if(!W.length) return '';
  const card = w => `<div class="wd"><div class="wh"><span class="lm ${w.language==='Hê-bơ-rơ'?'heb':'grk'}">${esc(w.lemma)}</span><span class="tl">${esc(w.translit)}</span><span class="st">${esc(w.strong)} · ${esc(w.language)}</span></div>
    <div class="gl2"><b>${esc(w.gloss)}</b>${w.vi?` · Truyền Thống thường dịch: <b>“${esc(w.vi)}”</b>`:''}</div>
    ${w.defVi && m.lang!=='en' ? `<div class="df vi">${esc(w.defVi)}</div><div class="df en"><b>Tự điển (Anh):</b> ${esc(cut(w.definition, 40))}</div>` : `<div class="df">${esc(cut(w.definition, 60))}</div>`}
    <div class="us"><b>Trong sách:</b> ${w.inBook} câu · <b>Cả Kinh Thánh:</b> ${w.total} lần · <b>${w.pct}%</b> số lần nằm trong sách này</div>
    <div class="us"><b>Dày nhất ở chương:</b> ${esc(w.chapters.join(', '))} · <b>Lần đầu trong sách:</b> ${esc(w.first)}</div></div>`;
  return panel('s12 c-plum', `${ph('Từ then chốt của sách theo nguyên ngữ', 'Hê-bơ-rơ / Hy Lạp · STEP Bible')}<div class="wds">${W.map(card).join('')}</div>
    <p class="note" style="margin-top:.8mm">Từ được chọn vì xuất hiện nhiều trong sách mà tương đối hiếm ở nơi khác (đặc trưng của sách), hoặc mang nặng ý nghĩa thần học. Đào sâu: HALOT (Hê-bơ-rơ), BDAG / Louw–Nida (Hy Lạp).</p>`);
}
function bkLinks(m){
  const Lk = m.linkBooks||[]; if(!Lk.length) return '';
  const max = Math.max(1, ...Lk.map(x=>x.score));
  return panel('s6 c-teal', `${ph('Liên kết với các sách khác', 'tham chiếu chéo')}${Lk.map(x=>`<div class="bkbr bkbr2"><span>${esc(x.book)}</span><i style="width:${Math.round(x.score/max*100)}%;background:${x.b<39?'var(--teal)':'var(--plum)'}"></i><b>${x.score}</b></div><div class="note bkex">${esc(x.from)} → ${esc(x.to)}: “${esc(cut(x.text, 14))}”</div>`).join('')}
    <p class="note" style="margin-top:.6mm">Xanh lam: Cựu Ước · tím: Tân Ước. Thanh càng dài, hai sách càng nhiều chỗ nối nhau.</p>`);
}
function bkQuotes(m){
  const Q = m.quotes||[];
  const body = Q.length ? Q.map(x=>`<div class="ix"><span class="r">${esc(x.ot.ref)}</span> ${esc(cut(x.ot.text, 16))}<br>→ <span class="r">${esc(x.nt.ref)}</span> ${esc(cut(x.nt.text, 16))}</div>`).join('') + (m.quoteCount>Q.length?`<p class="note">… và ${m.quoteCount-Q.length} chỗ khác.</p>`:'')
    : `<p class="note">Trong danh sách 242 cặp trích dẫn của dự án (“Old Testament Quotes in the New Testament”), ${m.bookIndex<39?'Tân Ước không trích trực tiếp sách này. Hãy tìm tiếng vọng và chủ đề chung ở khung liên kết bên cạnh.':'sách này không trích dẫn trực tiếp Cựu Ước. Hãy tìm tiếng vọng và hình ảnh Cựu Ước ở khung liên kết bên cạnh.'}</p>`;
  return panel('s6 c-navy', `${ph(m.bookIndex<39?'Tân Ước trích sách này':'Sách này trích Cựu Ước', `${m.quoteCount} chỗ`)}<div class="ixc">${body}</div><p class="note">Xem Beale & Carson, Commentary on the NT Use of the OT; Archer & Chirichigno.</p>`);
}
function bkTheology(m){
  const c = m.context, D = m.doctrines||[];
  return panel('s12 c-gold', `${ph('Thông điệp thần học của sách')}<div class="theo">
    <div class="th t1"><h4>Chủ đề và mục đích</h4>${esc(c.purpose||'')}</div>
    <div class="th t2"><h4>Trong chương trình cứu chuộc</h4>${esc(c.redemptive||'')}</div>
    <div class="th t3"><h4>Giáo lý nổi bật</h4>${D.length?D.map(d=>`<div>• <b>${esc(d.topic)}</b> <span class="note">(${d.count})</span></div>`).join(''):'—'}</div></div>
    ${D.length?`<p class="note" style="margin-top:.8mm">Tra cứu giáo lý: ${esc(D.slice(0,4).map(d=>d.ref.split(';')[0]+' – '+d.topic).join(' · '))}.</p>`:''}`);
}
function bkSeries(m){
  const S = m.series||[];
  return panel('s12 c-red', `${ph('Loạt bài giảng gợi ý cho cả sách', `${S.length} bài theo bố cục`)}<div class="outline">${S.map((s,i)=>`<div class="ol"><span class="r">${esc(s.range)}</span><div><b>Bài ${i+1}. ${esc(s.label)}</b>${s.key?` <span class="note">— câu chìa khóa ${esc(s.key)}: “${esc(cut(s.text, 24))}”</span>`:''}</div></div>`).join('')}</div>
    <p class="note" style="margin-top:.8mm">Mỗi bài đi theo một phần của bố cục; câu chìa khóa là câu được tham chiếu nhiều nhất trong phần đó. Muốn vẽ bản đồ chi tiết cho một đoạn, chọn chương và câu rồi bấm “Vẽ bản đồ”.</p>`);
}
function bkReading(m){
  return panel('s12 c-green', `${ph('Tài liệu đọc thêm cho sách', 'từ thư viện tài liệu của dự án')}<div class="two"><div>${(m.readingList||[]).slice(0,3).map(r=>`<div class="rl">• ${esc(r)}</div>`).join('')}</div><div>${(m.readingList||[]).slice(3).map(r=>`<div class="rl">• ${esc(r)}</div>`).join('')}</div></div>`);
}
BD.renderBook = function(m){
  const report = []; const need = (title, html, fb) => { report.push({ title, filled: !!html }); return html || (fb ? fb() : panel('s12 c-navy', `${ph(title)}<p class="note">Chưa có dữ liệu cho phần này.</p>`)); };
  m.questions = BOOK_QS;
  const p1 = need('Thể loại theo chương', bkGenre(m)) + need('Ý chính', bkIdea(m)) + need('Bố cục', bkOutline(m)) + (m.scenes ? need('Sơ đồ kịch tính', plotPanel(m)) : '') + need('Bối cảnh', bkContext(m)) + need('Đức Chúa Trời trong sách', bkDivine(m)) + need('Câu then chốt', bkKeyVerses(m));
  const p2 = need('Diễn tiến từng chương', bkChapters(m)) + (m.scenes && has(m.characters) ? need('Quan hệ nhân vật', charPanel(m)) + need('Nhân vật · địa danh', bkPeople(m, true)) : need('Nhân vật · địa danh', bkPeople(m)));
  const p3 = need('Từ nguyên ngữ', bkWords(m)) + need('Liên kết sách khác', bkLinks(m)) + need('Trích dẫn', bkQuotes(m)) + need('Thần học', bkTheology(m)) + need('Loạt bài giảng', bkSeries(m)) + need('Tài liệu', bkReading(m)) + need('Phương pháp đọc', methodPanel(m));
  m._report = report; BD._lastMap = m;
  const page = (n, body) => `<div class="page">${bkMast(m,n)}<div class="grid">${body}</div>${bkFoot(m,n)}</div>`;
  return `<div class="sheet">${page(1,p1)}${page(2,p2)}${page(3,p3)}</div>`;
};
/* ---------- ráp các trang ---------- */
BD.render = function(m){
  if(m.kind==='book') return BD.renderBook(m);
  const g = m.genre;
  const report = [];
  const need = (title, html, blank) => { report.push({ title, filled: !!html }); return html || blank(m); };
  let main = '';
  if(g==='narrative'||g==='discourse') main = plotPanel(m);
  if(g==='poetry') main = poemPanel(m) + poemSide(m);
  if(g==='prophecy') main = prophecyPanel(m);
  if(g==='wisdom') main = wisdomPanel(m);
  if(g==='apocalyptic') main = apocPanel(m);
  if(g==='epistle') main = epistlePanel(m);
  if(g==='law') main = lawPanel(m);
  if(!main && has(m.scenes)) main = plotPanel(m);
  const narr = ['narrative','discourse'].includes(g);
  const p1body = need('Thể loại', genrePanel(m)) + need('Ý chính và bố cục', ideaPanel(m)) + need('Sơ đồ chính', main, BLANK.main) + need('Bốn lăng kính đọc', lensPanel(m), BLANK.tech);
  const body2 = need('Bối cảnh', contextPanel(m), BLANK.context) + need('Nhân vật & địa danh', peoplePanel(m), BLANK.people) + need('Cấu trúc', structurePanel(m), BLANK.structure)
    + (narr ? need('Nhân vật', charPanel(m), BLANK.chars) : need('Từ khóa', keywordPanel(m), BLANK.keywords))
    + (narr ? need('Phân cảnh', sceneTable(m), BLANK.scenes) + need('Từ khóa', keywordPanel(m), BLANK.keywords) + need('Đối thoại', dialoguePanel(m), BLANK.dialogue) : '')
    + need('Kỹ thuật văn chương', techPanel(m), BLANK.tech) + need('Tiếng vọng', echoPanel(m), BLANK.echoes);
  const body3 = need('Nguyên ngữ', wordPanel(m), BLANK.words) + need('Liên kết bản văn', intertextPanel(m), BLANK.links) + need('Nói rõ · im lặng', gapsPanel(m), BLANK.gaps) + need('Thông điệp thần học', theologyPanel(m), BLANK.theology) + need('Giáo lý & tài liệu', readingPanel(m), BLANK.reading) + need('Phương pháp đọc', methodPanel(m));
  m._report = report; BD._lastMap = m;
  const p1 = `<div class="page">${mast(m,g,1)}<div class="grid">${p1body}</div>${foot(m,1)}</div>`;
  const p2 = `<div class="page">${mast(m,g,2)}<div class="grid">${body2}</div>${foot(m,2)}</div>`;
  const p3 = `<div class="page">${mast(m,g,3)}<div class="grid">${body3}</div>${foot(m,3)}</div>`;
  const lv = BD.levelBodies ? BD.levelBodies(m, need) : null;
  const p4 = lv ? `<div class="page">${mast(m,g,4)}<div class="grid">${lv[0]}</div>${foot(m,4)}</div>` : '';
  const p5 = lv ? `<div class="page">${mast(m,g,5)}<div class="grid">${lv[1]}</div>${foot(m,5)}</div>` : '';
  return `<div class="sheet">${p1}${p2}${p3}${p4}${p5}</div>`;
};
/* trang nối tiếp khi một trang quá đầy */
BD.contPage = function(){ const m = BD._lastMap; if(m.kind==='book') return `<div class="page">${bkMast(m,'+')}<div class="grid"></div>${bkFoot(m,'+')}</div>`; return `<div class="page">${mast(m,m.genre,'+')}<div class="grid"></div>${foot(m,'+')}</div>`; };
})();
/* Thu nhỏ nội dung trang nếu vượt khổ A4 (297mm), để khi in mỗi trang vừa một tờ. */
BD.fitPages = function(root){
  const A4 = 297 * 96 / 25.4, MINZ = .86;
  // gộp lại các trang nối tiếp cũ (khi tính lại, ví dụ lúc in)
  root.querySelectorAll('.page.cont').forEach(pc => { const prev = pc.previousElementSibling; const g0 = prev && prev.querySelector('.grid'); if(g0) [...pc.querySelector('.grid').children].forEach(c=>g0.appendChild(c)); pc.remove(); });
  const fits = (p, g, z) => { g.style.zoom = z; return p.scrollHeight - A4 <= 1; };
  for(let idx=0; idx < root.querySelectorAll('.page').length; idx++){
    const p = root.querySelectorAll('.page')[idx]; const g = p.querySelector('.grid'); if(!g) continue;
    g.style.width = '';
    if(fits(p,g,1)) continue;
    if(!fits(p,g,MINZ) && g.children.length > 1){
      // chuyển bớt khung cuối sang một trang mới, không cắt bỏ phần nào
      const moved = [];
      while(g.children.length > 1 && !fits(p,g,MINZ)){ moved.unshift(g.lastElementChild); g.lastElementChild.remove(); }
      if(moved.length){
        const tmp = document.createElement('div'); tmp.innerHTML = BD.contPage(); const np = tmp.firstElementChild; np.classList.add('cont');
        if(BD._lastMap && BD._lastMap.lang==='en' && BD.translateDom) BD.translateDom(np);
        moved.forEach(c => np.querySelector('.grid').appendChild(c));
        p.after(np);
      }
    }
    // thu nhỏ vừa đủ (không dưới MINZ, trừ khi một khung đơn lẻ quá dài)
    let lo = fits(p,g,MINZ) ? MINZ : .5, hi = 1;
    for(let k=0;k<8;k++){ const mid=(lo+hi)/2; if(fits(p,g,mid)) lo=mid; else hi=mid; }
    g.style.zoom = lo;
  }
  root.querySelectorAll('.page').forEach((p,i) => p.querySelectorAll('.pgno').forEach(e => e.textContent = i+1));
};
