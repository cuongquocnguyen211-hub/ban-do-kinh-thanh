/* NGHIÊN CỨU THEO CẤP ĐỘ (chạy trên máy, không cần mạng)
   I.4–5 Từ ngữ và chủ thể · II Giải kinh · III Thần học Kinh Thánh · IV Thần học hệ thống
   V Nguyên tắc · VI Định hướng bài giảng.
   Các phần I.1–I.3 (bối cảnh, văn mạch, cấu trúc) và II.2 (nguyên ngữ) đã có ở trang 2–3 nên không lặp lại. */
(function(){
const BD = window.BD;
const low = s => String(s||'').toLowerCase();
const uniq = a => [...new Set(a)];
const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wordRe = w => new RegExp('(^|[^\\p{L}])' + reEsc(w) + '(?=[^\\p{L}]|$)', 'iu');
const vref = v => BD.vref(v);
const DIVN = /Đấng ngồi trên ngai|Chiên Con|the Lamb|Đức Chúa Jêsus|Chúa Jêsus|Đức Giê-hô-va|Đức Chúa Trời|Đức Thánh Linh|Thánh Linh|Đức Chúa Cha|Đấng Christ|Đấng Rất Cao|the LORD|God|Jesus|Christ/;

const MAJOR = /^(?:khỏi \S+ ngày|\S+ ngày sau|sau (?:đó|các việc)|(?:đang )?khi (?:[^,]{0,50})(?:đã đến|trở lại|trở về|trải qua|vào thành|đến thành|ra khỏi)|(?:after|when)\b[^,]{0,40}\b(?:were come|came|returned|abode))/i;
function units(map, verses){
  const out = [];
  const ol = (map.outline||[]).filter(o => o.range);
  if(ol.length >= 2 && ol.length <= 12){
    ol.forEach(o => { const vs = verses.filter(v => BD._A.inRange(vref(v), o.range)); if(vs.length) out.push({ range: o.range, label: o.summary || o.label || '', vs, major: MAJOR.test(o.summary||'') || MAJOR.test(vs[0].flat.slice(0,60)) }); });
  }
  if(out.length < 2 || out.reduce((s,u)=>s+u.vs.length,0) < verses.length*0.8){
    out.length = 0;
    const size = verses.length <= 6 ? 2 : verses.length <= 15 ? 3 : Math.ceil(verses.length/6);
    for(let i=0;i<verses.length;i+=size){ const vs = verses.slice(i,i+size); out.push({ range: BD.vrange(vs[0], vs[vs.length-1]), label: '', vs }); }
  }
  // gộp khi quá nhiều đơn vị (tối đa 7)
  while(out.length > 10){ let k = 0, best = 1e9; for(let i=0;i<out.length-1;i++){ const n = out[i].vs.length + out[i+1].vs.length; if(n < best){ best = n; k = i; } }
    const a = out[k], b = out[k+1]; const vs = a.vs.concat(b.vs); out.splice(k, 2, { range: BD.vrange(vs[0], vs[vs.length-1]), label: [a.label,b.label].filter(Boolean).join(' · '), vs, major: a.major }); }
  return out;
}

/* từ nối ở đầu mệnh đề */
function connectorsIn(vs){
  const hits = [];
  const C = (BD.CONNECTORS||[]).slice().sort((a,b)=>b[0].length-a[0].length);
  vs.forEach(v => {
    const clauses = String(v.flat).split(/[,;:.!?]\s*|[“”"]/);
    clauses.forEach(cl => { const t = low(cl.trim()); if(!t) return;
      const c = C.find(([w]) => t === w || t.startsWith(w+' ') || t.startsWith(w+','));
      if(c && !hits.some(h => h.ref===vref(v) && h.word===c[0])) hits.push({ ref: vref(v), word: c[0], fn: c[1] }); });
  });
  return hits;
}

function lemmasOf(bi, v, ref){ if(bi<0) return []; return BD._A.origOf(`${bi}.${v.c||ref.c1}.${v.n}`); }

/* chủ đề có nhắc đúng chương này trong phần mô tả (ví dụ “Ê-sai 52:13–53:12”) thì được ưu tiên */
function citesPassage(t, ref, vs){
  if(!ref) return 0; const name = ref.book.vi; const T = [t.ot, t.nt, t.dev].join(' ');
  const keys = vs.map(v => (v.c||ref.c1)*1000 + v.n); const hit = new Set();
  const re = /((?:[1-3I]{1,3}\s)?\p{Lu}[\p{L}-]*)\s(\d+)(?::(\d+))?(?:\s?[–-]\s?(\d+)(?::(\d+))?)?/gu; let m;
  while((m = re.exec(T))){ const ab = m[1]; if(ab.length < 2 || !name.startsWith(ab)) continue;
    const c1 = +m[2], v1 = m[3] ? +m[3] : 1; let c2, v2;
    if(!m[4]){ c2 = c1; v2 = m[3] ? v1 : 999; }
    else if(m[5]){ c2 = +m[4]; v2 = +m[5]; }
    else if(m[3]){ c2 = c1; v2 = +m[4]; } else { c2 = +m[4]; v2 = 999; }
    keys.forEach(k => { if(k >= c1*1000+v1 && k <= c2*1000+v2) hit.add(k); }); }
  return hit.size / keys.length;
}
function themeScores(bi, vs, ref){
  const T = BD.BT_THEMES||[]; const text = vs.map(v=>v.flat).join(' ');
  const S = {}; vs.forEach(v => uniq(lemmasOf(bi, v, ref)).forEach(s => { const k = s.replace(/[A-Z]$/,''); S[k] = (S[k]||0) + 1; }));
  const idf = k => { const L = BD._A.lexOf(k) || BD._A.lexOf(k+'A') || BD._A.lexOf(k+'G'); return L ? Math.max(.5, Math.log(31000/((L[4]||1)+50))) : 1; };
  return T.map((t,i) => {
    const sl = t.s.reduce((a,k) => a + (S[k] ? Math.sqrt(S[k]) * idf(k) : 0), 0) / 2; const wl = t.w.filter(w => wordRe(w).test(text)).length;
    const refs = vs.filter(v => t.w.some(w => wordRe(w).test(v.flat)) || lemmasOf(bi, v, ref).some(s => t.s.includes(s.replace(/[A-Z]$/,'')))).map(vref);
    return { i, t, score: sl*2 + wl, cite: citesPassage(t, ref, vs), refs };
  }).map((x, _, arr) => { if(x.cite && x.score > 0){ const mx = Math.max(...arr.map(y=>y.score)); x.score += Math.max(6, mx) * x.cite; } return x; }).sort((a,b) => b.score-a.score || b.refs.length-a.refs.length);
}

function inboundVotes(bi, v, ref){
  const X = window.XREF || {}; const k = `${bi}.${v.c||ref.c1}.${v.n}`;
  return String(X[k]||'').split('|').filter(Boolean).reduce((s,it)=>s+(+it.split('~')[1]||0),0);
}
/* ĐỈNH (CAO TRÀO) CÔ ĐỌNG 1–2 CÂU cho mọi thể loại (Mục sư yêu cầu 20/12/2026).
   Mỗi câu được chấm theo tiêu chí riêng của thể loại; chọn câu cao nhất, chỉ thêm câu liền kề
   khi câu ấy gần ngang điểm (≥ 85%). Không bao giờ quá 2 câu. */
function peakVerses(map, verses, bi, ref){
  if(!verses.length) return null;
  const g = map.genre, en = BD.lang === 'en';
  const lo = s => String(s||'').toLowerCase();
  const B = s => new RegExp('(?:^|[^\\p{L}])(?:' + s + ')(?![\\p{L}])', 'iu');
  const DIV = B('Đức Giê-hô-va|Đức Chúa Trời|Đức Chúa Jêsus|Chúa Jêsus|thiên sứ|Đức Thánh Linh|the LORD|God|Jesus|angel');
  const DIVSPK = /(Đức Giê-hô-va|Đức Chúa Trời|Đức Chúa Jêsus|Chúa Jêsus|Ngài|thiên sứ)[^.;]{0,30}?(phán|mách|truyền|kêu|đáp|quở|said|called|rebuked)|(?:được|bị) Đức Chúa Trời|warned of God/;
  const TURN = B('nầy|kìa|bèn|liền|thình lình|behold|immediately|suddenly');
  const CONTR = /^[“"]?(nhưng|song|còn|dầu vậy|but|yet|nevertheless)\b/i;
  const CONCL = B('vậy|vậy nên|cho nên|bởi đó|therefore|wherefore');
  const EMO = B('mừng rỡ quá bội|sợ lắm|kinh hãi|khóc lớn|giận lắm|bối rối|exceeding|sore afraid|wept');
  const RESOLVE = B('thờ lạy|sấp mình|sấp mặt|tin|vâng|giết|tha|chữa lành|được lành|sống lại|cứu|ban phước|worship|believed|fell down|healed|blessed');
  const IMPV = /(^|[\s:;,“])(hãy|chớ|đừng|let us)\s/i;
  const inb = v => inboundVotes(bi, v, ref);
  const maxIn = Math.max(1, ...verses.map(inb));
  const avgLen = verses.reduce((a,v)=>a+v.flat.length,0)/verses.length;
  // văn tự sự: chỉ xét các câu trong cảnh cao trào
  let pool = verses, scene = null, goal = null, testGoal = false;
  if(g === 'narrative' && Number.isInteger(map.climaxIndex) && map.scenes && map.scenes[map.climaxIndex]){
    scene = map.scenes[map.climaxIndex]; const inS = verses.filter(v => BD._A.inRange(vref(v), scene.range)); if(inS.length) pool = inS;
    const v0 = verses.slice(0,3).find(v => /(đặng|để|hầu cho|in order to|for to)\s/i.test(v.flat));
    testGoal = /(^|[^\p{L}])(thử|tempt|prove)(?=[^\p{L}]|$)/iu.test(verses.slice(0,2).map(v=>v.flat).join(' '));
    if(v0){ const m = v0.flat.match(/(?:đặng|để|hầu cho|in order to|for to)\s+(\S+(?:\s\S+)?)/i); if(m) goal = lo(m[1]).replace(/[,.;:!?”]/g,'').split(' ').slice(0, 2).join(' '); }
  }
  const crit = (v, i) => {
    const t = v.flat, why = []; let s = 0;
    const hit = (cond, w, label) => { if(cond){ s += w; why.push(label); } };
    if(g === 'narrative'){
      hit(goal && vref(v) !== vref(verses[0]) && lo(t).includes(goal) && !/(đặng|để)\s+\S*\s*$/.test(lo(t).split(goal)[0]), 3, en ? `fulfils the goal stated at the opening (“${goal}”)` : `làm trọn mục tiêu nêu ở phần mở đầu (“${goal}”)`);
      hit(testGoal && /(bây giờ ta biết|ta biết rằng ngươi|now I know)/i.test(t), 3, en ? 'reveals the purpose of the opening test (“now I know”; Chisholm, Interpreting the Historical Books, on Gen 22:1, 12)' : 'bày tỏ mục đích của cuộc “thử” nêu ở đầu (“bây giờ ta biết”; Chisholm, Interpreting the Historical Books, bàn về Sáng 22:1, 12)');
      hit(DIVSPK.test(t), 2.5, en ? 'God intervenes or speaks' : 'Đức Chúa Trời can thiệp hoặc phán');
      hit(/(bèn dứt|yên lặng|lặng như tờ|được lành|lành bịnh|liền sạch|ceased|great calm|was healed|made whole|was cleansed)/i.test(t), 2, en ? 'the situation is reversed (outcome shift)' : 'tình thế đổi chiều (kết quả đổi hướng)');
      hit(RESOLVE.test(t) || /(tức là Đức Chúa Trời của|Đức Chúa Trời của mẹ|nguyện rằng|vowed)/i.test(t), 2, en ? 'decisive action that settles the tension' : 'hành động quyết định tháo gỡ căng thẳng');
      hit(TURN.test(t) || CONTR.test(t), 1.5, en ? 'turning-point marker' : 'dấu hiệu bước ngoặt (nầy/kìa, bèn, liền, nhưng)');
      hit(EMO.test(t), 1.5, en ? 'the narrator names an intense emotion' : 'người kể nêu cảm xúc mạnh');
      hit(t.length > avgLen * 1.25, 0.7, en ? 'narration slows down (more detail)' : 'nhịp kể chậm lại, nhiều chi tiết (Bar-Efrat tr. 149, 160–161)');
      hit(DIV.test(t) || /Ngài/.test(t), 0.5, en ? 'the central figure is present' : 'nhân vật trung tâm có mặt');
    } else if(g === 'poetry'){
      const prev = verses[verses.indexOf(v)-1];
      const second = /\b(Chúa|Ngài)\b.*\b(ở cùng tôi|ôi|thou|thee)\b|Chúa ở cùng|Chúa ôi|thou art with me/i.test(t) || (/(^|\s)Chúa(\s|,)/.test(t) && prev && /Ngài/.test(prev.flat) && !/Ngài/.test(t));
      hit(second, 3, en ? 'shift of address (speaking about God → speaking to God)' : 'đổi ngôi: từ nói về Chúa sang nói với Chúa (Futato ch.1)');
      hit(CONTR.test(t), 2, en ? 'contrast marks the turn of the poem' : 'từ tương phản đánh dấu chỗ chuyển của bài thơ');
      hit(/(tin cậy|nương náu|ngợi khen|chẳng sợ|ở cùng|trust|refuge|praise|fear no)/i.test(t), 1.5, en ? 'confession of trust or praise' : 'lời xưng nhận tin cậy hoặc ngợi khen');
      hit(Math.abs(i - (verses.length-1)/2) <= 0.6 && verses.length >= 5, 1, en ? 'centre of the poem' : 'nằm ở tâm bài thơ');
    } else if(g === 'prophecy'){
      hit(/(Đức Giê-hô-va phán|thus saith the LORD|saith the LORD)/i.test(t), 1, en ? 'messenger formula' : 'công thức sứ giả');
      hit(CONCL.test(t) || /\b(ta sẽ|I will)\b/i.test(t), 2, en ? 'announcement (therefore / I will)' : 'lời tuyên án hoặc lời hứa (vậy nên / ta sẽ) (Smith ch.1)');
      hit(/(vì tội lỗi|vì sự gian ác|chuộc|cứu|for our transgressions|redeem|save)/i.test(t), 2, en ? 'states the ground of judgment or salvation' : 'nêu lý do của phán xét hoặc cứu rỗi');
      hit(/(trong ngày đó|in that day)/i.test(t), 1, en ? '“in that day”' : '“trong ngày đó”');
    } else if(g === 'wisdom'){
      hit(/(kính sợ Đức Giê-hô-va|fear of the LORD|fear the LORD)/i.test(t), 3, en ? 'the motto “fear of the LORD”' : 'khẩu hiệu “kính sợ Đức Giê-hô-va” (Curtis ch.1)');
      hit(IMPV.test(t), 1.5, en ? 'central admonition' : 'lời khuyên chính');
      hit(/(hết lòng|với cả lòng|with all thine heart)/i.test(t), 1.5, en ? 'whole-hearted demand' : 'đòi hỏi trọn lòng');
      hit(/(vì|bởi vì|for)\s/i.test(t) && IMPV.test(t), 1, en ? 'admonition with motive clause' : 'lời khuyên kèm lý do');
    } else if(g === 'law'){
      hit(/(ta là (?:Đức )?Giê-hô-va|I am the LORD)/i.test(t), 3, en ? 'covenant formula “I am the LORD”' : 'công thức giao ước “Ta là Đức Giê-hô-va”');
      hit(/(đã rút|đã đem|ra khỏi xứ|brought thee out)/i.test(t), 2, en ? 'grounds the law in God’s act of redemption' : 'đặt luật trên nền việc cứu chuộc của Đức Chúa Trời');
      hit(/(hết lòng|yêu mến|kính sợ|thánh|love|holy)/i.test(t), 1, en ? 'heart of the covenant demand' : 'cốt lõi của đòi hỏi giao ước');
    } else if(g === 'epistle' || g === 'discourse'){
      hit(CONCL.test(t), 2, en ? 'conclusion of the argument' : 'kết luận của lập luận (vậy, cho nên)');
      hit(/(để tỏ ra|hầu cho|để cho|in order that|that he might)/i.test(t), 1.5, en ? 'states the purpose of God’s act' : 'nêu mục đích việc Đức Chúa Trời làm');
      hit(DIV.test(t) && /(xưng|ban|bày tỏ|làm cho|justif|gave|declare)/i.test(t), 1.5, en ? 'God is the subject of the main verb' : 'Đức Chúa Trời là chủ thể của động từ chính');
      hit(g === 'law' && /(ta là (?:Đức )?Giê-hô-va|I am the LORD)/i.test(t), 3, en ? 'covenant formula “I am the LORD”' : 'công thức giao ước “Ta là Đức Giê-hô-va”');
      hit(g === 'discourse' && /(quả thật|verily)/i.test(t), 2, en ? 'solemn “truly I say”' : 'lời trịnh trọng “quả thật”');
      hit(IMPV.test(t) && g !== 'law', 1, en ? 'main exhortation' : 'lời khuyên chính');
    } else if(g === 'apocalyptic'){
      hit(/(đáng|đã thắng|worthy|prevailed|overcome)/i.test(t), 3, en ? 'heavenly declaration of victory or worthiness' : 'lời tuyên bố trên trời về sự xứng đáng hay chiến thắng (Pate)');
      hit(/(ngợi khen|thờ lạy|vinh hiển|quyền phép|praise|worship|glory)/i.test(t), 1.5, en ? 'climactic worship' : 'cao điểm thờ phượng');
      hit(/(nghĩa là|ấy là|tức là|this is|are the)/i.test(t), 1.5, en ? 'interpretation given' : 'lời giải nghĩa khải tượng (Taylor ch.3)');
    }
    const ib = inb(v); hit(ib > 0 && ib >= maxIn * .6, 1.5 * ib / maxIn, en ? 'often cited elsewhere in Scripture' : 'được phần khác của Kinh Thánh tham chiếu nhiều');
    return { v, s, why };
  };
  let sc = pool.map((v, i) => crit(v, verses.indexOf(v)));
  let outside = false;
  if(scene && pool !== verses){ const S0 = map.scenes[0], SL = map.scenes[map.scenes.length-1]; const mid = v => !BD._A.inRange(vref(v), S0.range) && !BD._A.inRange(vref(v), SL.range);
      const all = verses.map((v, i) => crit(v, i)); const best = all.slice().sort((a,b) => b.s - a.s)[0]; const inTop = Math.max(...sc.map(x => x.s));
    const midBest = all.filter(x => mid(x.v)).sort((a,b) => b.s - a.s)[0];
    if(midBest && !pool.includes(midBest.v) && midBest.s >= 3.5 && midBest.s >= inTop * 1.3){ sc = all.filter(x => mid(x.v)); pool = sc.map(x => x.v); outside = true; }
    if(false && best && !pool.includes(best.v) && best.s >= 3.5 && best.s >= inTop * 1.3){ sc = all; pool = verses; outside = true; } }
  const top = sc.slice().sort((a,b) => b.s - a.s || pool.indexOf(a.v) - pool.indexOf(b.v))[0];
  if(!top) return null;
  const k = sc.indexOf(top); const nb = [sc[k-1], sc[k+1]].filter(Boolean).sort((a,b) => b.s - a.s)[0];
  const pick = nb && top.s > 0 && nb.s >= top.s * .85 ? [top, nb].sort((a,b) => pool.indexOf(a.v) - pool.indexOf(b.v)) : [top];
  const r = pick.length === 1 ? vref(pick[0].v) : BD.vrange(pick[0].v, pick[1].v);
  const LAB = en ? { narrative:'Climax', poetry:'Turning point of the poem', prophecy:'Peak of the oracle', wisdom:'Key saying', epistle:'Thesis / peak of the argument', discourse:'Key saying of the discourse', law:'Summary of the law', apocalyptic:'Peak of the vision' }
    : { narrative:'Cao trào', poetry:'Điểm chuyển (đỉnh) của bài thơ', prophecy:'Đỉnh của lời sấm', wisdom:'Câu khôn ngoan then chốt', epistle:'Luận đề, đỉnh của lập luận', discourse:'Câu then chốt của bài giảng', law:'Câu tóm lược điều luật', apocalyptic:'Đỉnh của khải tượng' };
  const why = uniq(pick.flatMap(p => p.why));
  if(outside) why.push(en ? 'lies outside the scene marked highest on the tension curve: check the curve' : 'nằm ngoài cảnh được đường cong đánh dấu cao nhất; Mục sư kiểm lại đường cong');
  return { range: r, label: LAB[g] || LAB.narrative, outside, text: pick.map(p => p.v.flat).join(' '), why: why.length ? why : [en ? 'highest overall weight in the passage' : 'tổng trọng số cao nhất trong phân đoạn'], scene: scene ? scene.range : '', sceneN: scene ? map.climaxIndex + 1 : 0,
    rows: sc.slice().sort((a,b) => b.s - a.s).slice(0, 4).map(x => ({ ref: vref(x.v), score: Math.round(x.s*10)/10, why: x.why })) };
}
function topXrefs(bi, vs, ref, n){
  const X = window.XREF || {}; const all = [];
  vs.forEach(v => String(X[`${bi}.${v.c||ref.c1}.${v.n}`]||'').split('|').filter(Boolean).forEach(it => { const [tgt, votes] = it.split('~'); const [b,c,vv] = tgt.split('-')[0].split('.').map(Number); if(b===bi && Math.abs(c-(v.c||ref.c1))<1) return; all.push({ b, c, v: vv, votes:+votes||0, from: vref(v) }); }));
  const seen = new Set();
  return all.sort((a,b)=>b.votes-a.votes).filter(x => { const k = `${x.b}.${x.c}.${x.v}`; if(seen.has(k)) return false; seen.add(k); return true; }).slice(0,n)
    .map(x => ({ ref: BD._A.refLabel(x.b,x.c,x.v), text: BD._A.bibleText(x.b,x.c,x.v), from: x.from }));
}

function subjectOf(vs, chars, prev){
  const t0 = vs.map(v=>v.flat).join(' ');
  if(/tiếng từ (?:trong mây|trời)|voice out of the cloud|voice from heaven/i.test(t0)) return BD.lang==='en' ? 'The Father (voice from the cloud)' : 'Đức Chúa Cha (tiếng từ trong mây)';
  const nDiv = (t0.match(new RegExp(DIVN.source,'g'))||[]).length;
  if(/(^|[\s,;])(?:tôi|ta) (?:thấy|nhìn|nghe|lại thấy)|\bI (?:saw|beheld|heard)\b/.test(t0) && nDiv <= 1 && /Khải Huyền|Đa-ni-ên|Ê-xê-chi-ên|Xa-cha-ri|Revelation|Daniel/.test(BD._curRef||'')) return BD.lang==='en' ? 'The seer (“I”)' : 'Người thấy khải tượng (“tôi”)';
  if(!nDiv && prev && /(^|\s)(Ngài|người|nó|he|him)\s/.test(t0)) return prev;
  if((t0.match(/(^|[\s,;])người(?=[\s,;.])/g)||[]).length >= 4 && nDiv <= 1) return BD.lang==='en' ? '“He” (the main figure)' : '“Người” (nhân vật chính được nói đến)';
  const text = vs.map(v=>v.flat).join(' ');
  const div = text.match(DIVN);
  const names = (chars||[]).map(c => ({ name: c.name, n: (text.match(new RegExp(reEsc(c.name),'g'))||[]).length })).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  if(div && (!names.length || !names.some(x=>!DIVN.test(x.name)) || /Ngài|Chúa/.test(text))) return div[0];
  return names[0] ? names[0].name : (/\b(chúng ta|anh em|các ngươi|ye|we|you)\b/i.test(text) ? (BD.lang==='en'?'the readers':'người nghe / người đọc') : (BD.lang==='en'?'the speaker':'người nói trong bản văn'));
}
const COMMONV = /^to (?:say|be|come|go|come\/go|become|have|do|make|give|speak|answer)(?:$|[:;,\s])/i;
const BADV = new Set(['được','như','đáng','cùng','nữa','mà','vậy','chẳng','không','há','hằng','vẫn','rất','thật','bởi','vì','nhờ','trước','sau','ở','tại','là']);
function actionOf(vs, subj, bi, ref){
  let acts = [];
  if(subj){ const re = new RegExp('('+reEsc(subj)+'|Ngài)\\s+(?:lại\\s+|bèn\\s+|cũng\\s+|đã\\s+|sẽ\\s+|liền\\s+|thì\\s+)?([\\p{Ll}]+(?:\\s[\\p{Ll}]+){0,2})','gu'); acts = BD._A.actionsOf(vs, re).map(a=>a.verb).filter(v => !/-/.test(v) && !BADV.has(v.split(' ')[0])).slice(0,3); }
  if(!acts.length){ // động từ nguyên ngữ của đơn vị
    const vb = []; vs.forEach(v => lemmasOf(bi, v, ref).forEach(s => { const L = BD._A.lexOf(s); if(L && /:V/.test(L[5]||'') && (L[4]||0) < 2500 && L[8] && !/-/.test(L[8]) && L[8].split(' ').length <= 3) vb.push(L[8]); }));
    acts = uniq(vb).slice(0,3); if(acts.length) acts[0] = '(động từ chính: ' + acts[0]; if(acts.length) acts[acts.length-1] += ')';
  }
  return acts;
}
function resultOf(vs){
  const RES = /(?:^|[,;:.]\s*)(thì|bèn|cho nên|vậy|nên|để|hầu cho|đặng|therefore|so that|that)\s+([^,;:.]{6,90})/i;
  for(let i=vs.length-1;i>=0;i--){ const m = String(vs[i].flat).match(RES); if(m) return { text: `${m[1]} ${m[2]}`.trim(), ref: vref(vs[i]) }; }
  const last = vs[vs.length-1]; const parts = String(last.flat).split(/[,;:]\s*/).filter(p=>p.trim().length>4);
  return { text: (parts[parts.length-1]||last.flat).replace(/[.”"]+$/,'').trim(), ref: vref(last) };
}
function firstSent(d){ let t = String(d||'').split(/(?<=[.!?])\s+/)[0]; if(t.length > 170) t = t.slice(0,170).replace(/\s+\S*$/,'') + '…'; const o = (t.match(/\(/g)||[]).length, c = (t.match(/\)/g)||[]).length; if(o > c) t = t.replace(/\s*\([^)]*$/,'') + '.'; return t.replace(/^[^:]{1,25}:\s*/,''); }
const AMBIG = { 'sao': /ngôi sao|các sao|những sao|\bstars?\b/i, 'dầu': /xức dầu|dầu (?:ô-li-ve|thơm|xức)|bằng dầu|\boil\b/i, 'nước': /mặt nước|dòng nước|nguồn nước|nước sống|nước lụt|uống nước|các nước lớn|\bwaters?\b/i, 'cây': /cây (?:cối|trái|sự sống|vả|nho|ô-li-ve|đèn|bá hương)|cây(?! (?:đờn|gậy|trượng))|\btree\b/i, 'đường': /đường (?:lối|ngay|của)|con đường|\bway\b|\bpath\b/i, 'cỏ': /cỏ (?:khô|héo|ngoài đồng|mọc)|như cỏ|\bgrass\b(?! of)/i, 'gậy': /gậy/i, 'bóng': /bóng (?:sự chết|tối|che|cánh|mát)|\bshadow\b/i };
function lc1(s){ return s ? s[0].toLowerCase() + s.slice(1) : s; }
function cap(s){ return s ? s[0].toUpperCase() + s.slice(1) : s; }

BD._themeScores = (bi, vs, ref) => themeScores(bi, vs, ref);
BD.buildLevels = function(map, ref, verses, chars){
  if(!verses || !verses.length) return null;
  const A = BD._A; const bi = ref ? A.bookIndex(ref) : -1; BD._curRef = map.ref;
  const U = units(map, verses);
  const all = verses.map(v=>v.flat).join(' ');
  // I.4 từ ngữ, động từ, từ nối, hình ảnh
  const conns = connectorsIn(verses);
  const connAgg = {}; conns.forEach(c => { const k = c.word; (connAgg[k] = connAgg[k] || { word:c.word, fn:c.fn, refs:[] }).refs.push(c.ref); });
  const connectors = Object.values(connAgg).filter(c => !['và','and','lại','rồi','then','đoạn'].includes(c.word) || c.refs.length>=2).sort((a,b)=>b.refs.length-a.refs.length).slice(0,10);
  const verbCnt = {}; verses.forEach(v => uniq(lemmasOf(bi, v, ref)).forEach(s => { const L = A.lexOf(s); if(L && /:V/.test(L[5]||'') && (L[4]||0) < 2500 && !COMMONV.test(L[2]||'')){ (verbCnt[s] = verbCnt[s] || { L, refs:[] }).refs.push(vref(v)); } }));
  const verbs = Object.entries(verbCnt).map(([s,x]) => ({ s, L:x.L, refs:x.refs, sc: x.refs.length * Math.log(31000/(x.L[4]||1)) * (BD.viDef && BD.viDef(s) ? 1.4 : 1) })).sort((a,b)=>b.sc-a.sc).slice(0,8)
    .map(x => ({ strong: x.s.replace(/[A-Z]$/,''), lemma: x.L[0], translit: x.L[1], gloss: x.L[2], vi: x.L[8]||'', defVi: firstSent(BD.viDef ? BD.viDef(x.s) : ''), refs: x.refs }));
  const symFirst = ['apocalyptic','prophecy'].includes(map.genre);
  const imgSrc = symFirst ? (BD.SYMBOLS||[]).concat(A.IMAGES||[]) : (A.IMAGES||[]);
  const images = []; imgSrc.forEach(([w, meaning]) => { if(images.some(x=>x.word===w || x.word.includes(w) || w.includes(x.word))) return; const v = verses.find(v => wordRe(w).test(v.flat) && (!AMBIG[w] || AMBIG[w].test(v.flat))); if(v) images.push({ word:w, meaning, ref: vref(v) }); });
  // I.5 chủ thể → hành động → kết quả
  let prevS = ''; const sar = U.map(u => { const subj = prevS = subjectOf(u.vs, chars, prevS); const act = actionOf(u.vs, subj, bi, ref); const res = resultOf(u.vs); return { range: u.range, subject: subj, action: act.join(', '), result: res.text, resultRef: res.ref }; });
  // III. chủ đề thần học Kinh Thánh
  const ts = themeScores(bi, verses, ref).filter(x => x.score > 0);
  const themes = (ts.length ? ts : themeScores(bi, verses, ref)).slice(0,3).map(x => ({ idx:x.i, name:x.t.name, refs:x.refs, ot:x.t.ot, nt:x.t.nt, dev:x.t.dev, truth:x.t.truth }));
  const mainT = (BD.BT_THEMES||[])[themes[0] ? themes[0].idx : 0];
  // II.5 đỉnh điểm
  const keyV = verses.map(v => ({ v, s: inboundVotes(bi, v, ref) })).sort((a,b)=>b.s-a.s)[0];
  const pk = (()=>{ try { return peakVerses(map, verses, bi, ref); } catch(e){ console.error('peak', e); return null; } })();
  map.peak = pk;
  const climax = pk ? { range: pk.range, label: pk.label, why: pk.why.join('; '), scene: pk.scene, sceneN: pk.sceneN, text: pk.text, rows: pk.rows } : null;
  const keyVerse = keyV && keyV.s > 0 ? { ref: vref(keyV.v), text: keyV.v.flat } : (map.theology && map.theology.principle && /Câu then chốt/.test(map.theology.principle) ? null : { ref: vref(verses[0]), text: verses[0].flat });
  // II.1 giải kinh từng nhóm câu
  const wsBy = {}; (map.wordStudy||[]).forEach(w => (w.inPassage||[]).forEach(r => (wsBy[r] = wsBy[r] || []).push(w)));
  const exegesis = U.map((u, i) => {
    const refs = u.vs.map(vref);
    const words = uniq(refs.flatMap(r => wsBy[r]||[])).sort((a,b) => (!!b.defVi) - (!!a.defVi)).slice(0,3).map(w => ({ lemma: w.lemma, translit: w.translit, vi: (w.vi && !/-/.test(w.vi)) ? w.vi : w.gloss, def: firstSent(w.defVi) || w.gloss || '' }));
    const cn = connectorsIn(u.vs).filter(c => !['và','and'].includes(c.word)).slice(0,3);
    const im = images.filter(x => refs.includes(x.ref)).slice(0,2);
    const xr = topXrefs(bi, u.vs, ref, 2);
    const s = sar[i];
    const ut = themeScores(bi, u.vs, ref)[0];
    const prev = i>0 ? U[i-1] : null;
    let note = `${cap(s.subject)}${s.action ? ' ' + s.action : ''}`;
    if(cn.length) note += `. Từ nối “${cn[0].word}” (${cn[0].ref}) cho thấy ${lc1(cn[0].fn)}${prev ? ` so với câu ${prev.range}` : ''}`;
    if(words.length) note += `. Từ then chốt “${words[0].vi}” (${words[0].translit}): ${words[0].def.replace(/\.$/,'')}`;
    if(im.length) note += `. Hình ảnh “${im[0].word}”: ${im[0].meaning}`;
    if(ut && ut.score>0) note += `. Đơn vị này góp vào chủ đề “${ut.t.name}”`;
    note += '.';
    return { range: u.range, label: u.label, verses: u.vs.map(v => ({ ref: vref(v), text: v.flat })), note, words, connectors: cn, xrefs: xr,
      question: i===0 ? `Câu mở đầu ${u.range} đặt nền cho cả đoạn thế nào?` : (cn.length ? `Vì sao tác giả dùng “${cn[0].word}” để nối ${u.range} với phần trước?` : `Đơn vị ${u.range} tiếp nối và phát triển ý của ${prev.range} ra sao?`),
      theme: ut && ut.score>0 ? ut.i : (themes[0] ? themes[0].idx : 0) };
  });
  // II.3 vấn đề khó, biểu tượng, lời tiên tri
  const code = ref ? ref.book.code : ''; const c1 = ref ? ref.c1 : 0; const v1 = verses[0].n, cA = verses[0].c||c1, cZ = verses[verses.length-1].c||c1, vZ = verses[verses.length-1].n;
  const hard = (BD.HARD||[]).filter(h => h[0]===code && (h[1]*1000+h[2]) <= (cZ*1000+vZ) && (h[3]*1000+h[4]) >= (cA*1000+v1)).map(h => ({ ref: `${h[1]}:${h[2]}${h[3]!==h[1]||h[4]!==h[2] ? '-' + (h[3]!==h[1] ? h[3]+':' : '') + h[4] : ''}`, issue: h[5], options: h[6] }));
  const prophecy = ((map.intertext && map.intertext.quotes) || []).slice(0,4);
  const symbols = (map.symbols||[]).slice(0,6).map(s => ({ word: s.symbol, meaning: s.meaning, ref: s.ref }));
  // II.4 ý định tác giả
  const C = bi>=0 && BD.BOOKCTX ? BD.BOOKCTX[bi] : null;
  const intent = {
    book: C ? `Tác giả: ${C[0]}. Hoàn cảnh: ${C[2]}. Mục đích: ${C[3]}.` : '',
    passage: `Trong mục đích đó, ${map.ref} ${mainT ? `nhấn mạnh chủ đề “${mainT.name}”` : 'đóng góp một bước trong lập luận của sách'}${keyVerse ? `, tập trung ở câu ${keyVerse.ref}` : ''}.`,
    truth: mainT ? mainT.truth : ''
  };
  // II.5 tổng hợp dòng tư tưởng
  const flow = U.map((u,i) => ({ range: u.range, text: u.label || `${cap(sar[i].subject)} ${sar[i].action}`.trim() }));
  // IV. thần học hệ thống
  const S = new Set(); verses.forEach(v => lemmasOf(bi, v, ref).forEach(s => S.add(s.replace(/[A-Z]$/,''))));
  const loci = (BD.ST_LOCI||[]).map((L, li) => {
    const hitV = verses.filter(v => (li===0 && (DIVN.test(v.flat) || /tiếng từ (?:trong mây|trời)/.test(v.flat))) || L.w.some(w => wordRe(w).test(v.flat)) || lemmasOf(bi, v, ref).some(s => L.s.includes(s.replace(/[A-Z]$/,''))));
    const score = L.s.filter(s=>S.has(s)).length*2 + L.w.filter(w=>wordRe(w).test(all)).length + hitV.length*.2;
    return { name: L.name, en: L.en, g: L.g, expl: L.expl, prin: L.prin, score, direct: hitV.length > 0,
      content: hitV.slice(0,2).map(v => ({ ref: vref(v), text: v.flat })), hitRefs: hitV.map(vref),
      refs: L.refs.slice(0, hitV.length ? 3 : 1).map(([b,c,v]) => ({ ref: A.refLabel(b,c,v), text: A.bibleText(b,c,v) })) };
  });
  // V. nguyên tắc
  const T = BD.BT_THEMES||[];
  const p = mainT ? mainT.p : ['Người tin','kinh nghiệm ân điển của Chúa','khi tin và vâng phục lời Ngài','vì Đức Chúa Trời thành tín'];
  const main = { who: p[0], result: p[1], cond: p[2], god: p[3], sentence: `${p[0]} ${p[1]} ${p[2]}, ${p[3]}.` };
  const usedT = new Set([themes[0] && themes[0].idx]);
  const narrG = ['narrative','discourse','apocalyptic'].includes(map.genre);
  const tUse = {};
  const principles = exegesis.map((e, i) => { const s = sar[i]; const th = T[e.theme];
    const vs = U[i].vs; const imp = vs.find(v => /(^|[\s:;,“])(hãy|chớ|đừng|let us)\s/i.test(v.flat));
    const obs = `${cap(s.subject)}${s.action ? ' ' + s.action : ''}`;
    const n = th ? (tUse[e.theme] = (tUse[e.theme]||0) + 1) : 0;
    let pr;
    if(th && e.theme !== (themes[0]||{}).idx && n === 1) pr = `${cap(th.p[0])} ${th.p[1]} ${th.p[2]}.`;
    else if(imp){ let cl = ((imp.flat.match(/(?:hãy|chớ|đừng|let us)\s[^.;!?”]*/i)||[imp.flat])[0]).trim(); if(cl.length > 90) cl = cl.slice(0,90).replace(/\s+\S*$/,'') + '…';
      pr = narrG ? `Lời được nói ra trong câu chuyện: “${cl}” (${vref(imp)}). Hỏi: lời này bày tỏ gì về Đức Chúa Trời, và người nghe hôm nay đáp ứng thế nào?` : `Bản văn kêu gọi trực tiếp: “${cl}” (${vref(imp)}). Người nghe hôm nay được gọi đáp ứng cùng một cách.`; }
    else if(th && n === 2) pr = th.truth;
    else if(/Chúa|Đức|Ngài|Đấng|Chiên Con/.test(s.subject)) pr = `${obs} (${e.range}): Đức Chúa Trời là Đấng chủ động trong câu chuyện cứu chuộc; người tin đáp ứng bằng đức tin và vâng phục.`;
    else pr = `${obs} (${e.range}): con người được đặt trước Đức Chúa Trời và phải đáp ứng; người nghe hôm nay cũng phải chọn ${main.cond.replace(/^khi\s+/,'')}.`;
    return { range: e.range, observe: obs, principle: pr }; });
  // VI. định hướng bài giảng
  const pts = (() => { // tối đa 4 luận điểm theo bản văn
    let g = [];
    exegesis.forEach((e,i) => { if(!g.length || (U[i].major && narrG)) g.push({ ranges:[e.range], idx:[i] }); else { g[g.length-1].ranges.push(e.range); g[g.length-1].idx.push(i); } });
    if(g.length < 2 || !narrG) g = exegesis.map((e,i) => ({ ranges:[e.range], idx:[i] }));
    const nv = x => x.idx.reduce((a,i)=>a+U[i].vs.length,0);
    for(let k; g.length > 2 && (k = g.findIndex(x => nv(x) < 2)) >= 0; ){ const j = k===0 ? 1 : (k===g.length-1 ? k-1 : (nv(g[k-1]) <= nv(g[k+1]) ? k-1 : k+1)); const a = Math.min(j,k); g.splice(a, 2, { ranges: g[a].ranges.concat(g[a+1].ranges), idx: g[a].idx.concat(g[a+1].idx) }); }
    while(g.length > 4){ let k=0,best=1e9; for(let i=0;i<g.length-1;i++){ const n = g[i].idx.length+g[i+1].idx.length; if(n<best){best=n;k=i;} } g.splice(k,2,{ ranges: g[k].ranges.concat(g[k+1].ranges), idx: g[k].idx.concat(g[k+1].idx) }); }
    return g.map(x => { const i0 = x.idx[0]; const th = T[exegesis[i0].theme] || mainT; const r = x.ranges.length>1 ? `${x.ranges[0].split('-')[0]}-${x.ranges[x.ranges.length-1].split('-').pop()}` : x.ranges[0];
      const best = x.idx.map(i => i).sort((a,b) => (principles[b].principle.length>40) - (principles[a].principle.length>40))[0];
      return { idx: x.idx, range: r.replace(/^(\d+:\d+)-(\d+):(\d+)$/, (m0,a,c2,v2) => a.split(':')[0]===c2 ? `${a}-${v2}` : m0), observe: principles[i0].observe, point: principles[best].principle, apply: th ? th.p[2].replace(/^khi\s+/,'') : '' }; });
  })();
  const p3 = BD.sermonIntent ? (()=>{ try { return BD.sermonIntent(map, verses, { U, keyVerse, loci }); } catch(e){ console.error('sermon', e); return null; } })() : null;
  const sermon = { p3, passage: map.ref };
  const subs = pts.map(x => `${x.point.replace(/\.$/,'')} (${x.range}).`);
  while(subs.length < 2) subs.push(`${cap(main.result)} ${main.cond}.`);
  const OUT = { units: U.map(u=>u.range), connectors, verbs, images: images.slice(0,8), sar, exegesis, hard, prophecy, symbols, intent, flow, climax, keyVerse, themes, loci, principles, main, subs: subs.slice(0,4), sermon };
  if(BD.genreFormula){ try { OUT.formula = BD.genreFormula(map, verses, OUT, bi); } catch(e){ console.error('formula', e); } }
  return OUT;
};

/* ---------------- VẼ ---------------- */
const ph = (title, sub) => `<div class="ph">${esc(title)}${sub?` <i>${esc(sub)}</i>`:''}</div>`;
const panel = (cls, inner) => `<section class="panel ${cls}">${inner}</section>`;
const DRAFT = 'bản nháp do máy soạn · Mục sư hiệu đính';
function lvWords(L){
  const conn = L.connectors.length ? `<div class="lvchips">${L.connectors.map(c=>`<span class="chip"><b>${esc(c.word)}</b> ${esc(c.fn)} <i>${esc(c.refs.join(', '))}</i></span>`).join('')}</div>` : '<p class="hint">Không có từ nối logic ở đầu mệnh đề: bản văn tiến triển bằng cách đặt các câu cạnh nhau (parataxis).</p>';
  const verbs = L.verbs.length ? `<table class="lvt"><tr><th>Động từ</th><th>Nghĩa</th><th>Câu</th></tr>${L.verbs.map(v=>`<tr><td><span class="orig">${esc(v.lemma)}</span> <i>${esc(v.translit)}</i></td><td><b>${esc(v.vi||v.gloss)}</b>${v.defVi?` · ${esc(v.defVi)}`:` · ${esc(v.gloss)}`}</td><td>${esc(v.refs.join(', '))}</td></tr>`).join('')}</table>` : '<p class="hint">Chưa có dữ liệu động từ nguyên ngữ cho đoạn này.</p>';
  const imgs = L.images.length ? L.images.map(i=>`<div class="lvimg"><b>${esc(i.word)}</b> <span class="v">${esc(i.ref)}</span> ${esc(i.meaning)}</div>`).join('') : '<p class="hint">Không có hình ảnh ẩn dụ nổi bật; bản văn nói trực tiếp.</p>';
  return panel('s12 c-red lv', `${ph('I.4 Từ ngữ quan trọng: động từ, từ nối, hình ảnh', 'các từ khóa lặp lại xem ở trang 2')}
    <div class="lv3"><div><h4>Động từ chính (nguyên ngữ)</h4>${verbs}</div><div><h4>Từ nối và chức năng</h4>${conn}<h4 style="margin-top:1.2mm">Hình ảnh</h4>${imgs}</div></div>`);
}
function lvSar(L){
  return panel('s12 c-navy lv', `${ph('I.5 Chủ thể · hành động · kết quả')}
    <table class="lvt sar"><tr><th>Câu</th><th>Chủ thể</th><th>Hành động</th><th>Kết quả / hệ quả</th></tr>${L.sar.map(s=>`<tr><td class="r">${esc(s.range)}</td><td><b>${esc(s.subject)}</b></td><td>${esc(s.action||'(xem bản văn)')}</td><td>${esc(s.result)} <span class="v">${esc(s.resultRef)}</span></td></tr>`).join('')}</table>`);
}
function lvExegesis(L){
  return L.exegesis.map((e,i) => panel('s12 c-teal lv lvx', `${ph(`II.1 Giải kinh câu ${e.range}`, e.label)}
    <div class="lvx2"><div class="txt">${e.verses.map(v=>`<sup>${esc(v.ref.split(':').pop())}</sup>${esc(v.text)} `).join('')}</div>
    <div><p>${esc(e.note)}</p>${e.words.length?`<div class="lvw">${e.words.map(w=>`<span><span class="orig">${esc(w.lemma)}</span> <i>${esc(w.translit)}</i> “${esc(w.vi)}”</span>`).join(' · ')}</div>`:''}
    ${e.xrefs.length?`<div class="lvxr">${e.xrefs.map(x=>`<div><b>${esc(x.ref)}</b> ${esc(x.text)}</div>`).join('')}</div>`:''}
    <div class="lvq">? ${esc(e.question)}</div></div></div>`)).join('');
}
function lvHard(L){
  const hard = L.hard.length ? L.hard.map(h=>`<div class="lvh"><b>${esc(h.ref)}</b> ${esc(h.issue)}<div>${esc(h.options)}</div></div>`).join('') : '<p>Đoạn này không nằm trong danh sách các vấn đề giải kinh lớn của app. Hãy chú ý các chi tiết khó hiểu nhỏ (phong tục, số liệu, địa danh) ở phần Bối cảnh trang 2.</p>';
  const pro = L.prophecy.length ? `<h4>Lời tiên tri và sự ứng nghiệm</h4>${L.prophecy.map(q=>`<div class="lvimg"><b>${esc(q.ot.ref)}</b> → <b>${esc(q.nt.ref)}</b></div>`).join('')}` : '';
  const sym = (L.symbols.length ? L.symbols : L.images.slice(0,4)).map(s=>`<div class="lvimg"><b>${esc(s.word)}</b> <span class="v">${esc(s.ref)}</span> ${esc(s.meaning)}</div>`).join('');
  return panel('s6 c-plum lv', `${ph('II.3 Hình ảnh, biểu tượng, tiên tri, vấn đề khó')}${hard}${sym?`<h4>Biểu tượng / hình ảnh</h4>${sym}`:''}${pro}`);
}
function lvIntent(L){
  return panel('s6 c-gold lv', `${ph('II.4 Ý định của tác giả và lẽ thật được bày tỏ')}
    ${L.intent.book?`<p><b>Mục đích của sách:</b> ${esc(L.intent.book)}</p>`:''}<p><b>Đoạn này:</b> ${esc(L.intent.passage)}</p>${L.keyVerse?`<div class="lvkey">“${esc(L.keyVerse.text)}” <b>${esc(L.keyVerse.ref)}</b></div>`:''}<p><b>Lẽ thật được bày tỏ:</b> ${esc(L.intent.truth)}</p>`);
}
function lvFlow(L){
  const P = L.climax; const inU = f => P && P.range && P.range.split('-')[0] && BD._A.inRange(P.range.split('-')[0], f.range);
  return panel('s12 c-green lv', `${ph('II.5 Tổng hợp dòng tư tưởng và đỉnh điểm')}
    <div class="lvflow">${L.flow.map(f=>`<div class="${inU(f)?'top':''}"><span class="r">${esc(f.range)}</span>${esc(f.text)}${inU(f)?`<em>Đỉnh: câu ${esc(P.range)}</em>`:''}</div>`).join('<span class="ar">›</span>')}</div>
    ${P?`<div class="pkbox"><i>★ ${esc(P.label)} · câu ${esc(P.range)}</i>“${esc(P.text.length > 240 ? P.text.slice(0,240).replace(/\s+\S*$/,'') + '…' : P.text)}”<div class="w">Tiêu chí đạt: ${esc(P.why)}. Đỉnh được giữ cô đọng trong 1–2 câu.</div></div>`:''}`);
}
function lvBT(L){
  return panel('s12 c-navy lv', `${ph('III. Thần học Kinh Thánh: các chủ đề chính', 'theo dòng lịch sử cứu chuộc')}
    <table class="lvt bt"><tr><th>Chủ đề</th><th>Trong Cựu Ước</th><th>Trong Tân Ước</th><th>Phát triển trong chương trình cứu chuộc</th><th>Lẽ thật tổng hợp</th></tr>
    ${L.themes.map(t=>`<tr><td><b>${esc(t.name)}</b>${t.refs.length?`<div class="v">câu ${esc(t.refs.slice(0,6).join(', '))}</div>`:''}</td><td>${esc(t.ot)}</td><td>${esc(t.nt)}</td><td>${esc(t.dev)}</td><td><b>${esc(t.truth)}</b></td></tr>`).join('')}</table>`);
}
function lvST(L){
  const head = `<tr><th>Tín lý</th><th>Nội dung trong phân đoạn</th><th>Giải thích thần học</th><th>Câu Kinh Thánh hỗ trợ</th><th>Nguyên tắc thần học</th></tr>`;
  const row = l => `<tr class="${l.direct?'':'ind'}"><td><b>${esc(l.name)}</b><div class="v">${esc(l.en)} · ${esc(l.g)}</div></td>
      <td>${l.direct ? l.content.map(c=>`<b>${esc(c.ref)}</b> ${esc(c.text)}`).join('<br>') + (l.hitRefs.length>2?`<div class="v">cũng ở câu ${esc(l.hitRefs.slice(2,10).join(', '))}</div>`:'') : '<i>Đoạn này không nói trực tiếp; đọc trong toàn bộ Kinh Thánh.</i>'}</td>
      <td>${l.direct?esc(l.expl):''}</td><td>${l.refs.map(r=>`<b>${esc(r.ref)}</b> ${esc(r.text)}`).join('<br>')}</td><td>${esc(l.prin)}</td></tr>`;
  const out = [];
  for(let i=0;i<L.loci.length;i+=3) out.push(panel('s12 c-plum lv', `${ph(i===0?'IV. Thần học hệ thống':'IV. Thần học hệ thống (tiếp)', i===0?'Grudem · Berkhof: chỉ dẫn chương, không trích nguyên văn':'')}<table class="lvt st">${head}${L.loci.slice(i,i+3).map(row).join('')}</table>`));
  return out.join('');
}
function lvPrinciples(L){
  const M = L.main;
  return panel('s12 c-gold lv', `${ph('V. Nguyên tắc', DRAFT)}
    <div class="lvform"><div class="f1"><i>Đối tượng</i>${esc(M.who)}</div><span>+</span><div class="f2"><i>Kết quả</i>${esc(M.result)}</div><span>+</span><div class="f3"><i>Điều kiện / đáp ứng</i>${esc(M.cond)}</div><span>+</span><div class="f4"><i>Chúa</i>${esc(M.god)}</div></div>
    <div class="big">${esc(M.sentence)}</div>
    <div class="lv2"><div><h4>Nguyên tắc theo từng nhóm câu</h4><table class="lvt"><tr><th>Câu</th><th>Bản văn nói</th><th>Nguyên tắc</th></tr>${L.principles.map(p=>`<tr><td class="r">${esc(p.range)}</td><td>${esc(p.observe)}</td><td>${esc(p.principle)}</td></tr>`).join('')}</table></div>
    <div><h4>Nguyên tắc phụ</h4><ol class="lvsub">${L.subs.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div></div>`);
}
BD.levelBodies = function(m, need){
  const L = m.levels; if(!L) return null;
  const p4 = (L.formula && BD.formulaPanel ? need('Công thức giải kinh chuyên biệt', BD.formulaPanel(L.formula, ph, panel)) : '') + need('I.4 Từ ngữ quan trọng', lvWords(L)) + need('I.5 Chủ thể · hành động · kết quả', lvSar(L)) + need('II.5 Dòng tư tưởng và đỉnh điểm', lvFlow(L)) + need('II.1 Giải kinh từng nhóm câu', lvExegesis(L)) + need('II.3 Vấn đề khó', lvHard(L));
  const p5 = need('III. Thần học Kinh Thánh', lvBT(L)) + need('IV. Thần học hệ thống', lvST(L)) + need('V. Nguyên tắc', lvPrinciples(L)) + need('VI. Bài giảng theo ý định tác giả', BD.p3Panels ? BD.p3Panels(L.sermon.p3, ph, panel) : '');
  return [p4, p5];
};
})();
