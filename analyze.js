/* Bộ phân tích OFFLINE: nhận diện thể loại + dựng "bản đồ khung" bằng luật và từ khóa.
   Toàn bộ chạy trên máy, không cần mạng. */
(function(){
const BD = window.BD;

/* ---------- tiện ích ---------- */
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
const norm = s => strip(String(s||'')).toLowerCase().replace(/[^a-z0-9]/g,'');
const low = s => String(s||'').toLowerCase();
const countOf = (text, phrase) => { let n=0, i=0; const t=low(text), p=low(phrase); if(!p) return 0; while((i=t.indexOf(p,i))>=0){n++; i+=p.length;} return n; };
const uniq = a => [...new Set(a)];
const hasWord = (t, w) => new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '(?=[^\\p{L}]|$)', 'iu').test(t);
BD.util = { strip, norm, low, countOf, uniq };

/* ---------- tham chiếu ---------- */
const BOOKMAP = {};
BD.BOOKS.forEach(b => {
  const [code, vi, en, genre, ch, group, alts] = b;
  const obj = { code, vi, en, genre, ch, group };
  BD.BOOK_BY_CODE = BD.BOOK_BY_CODE || {}; BD.BOOK_BY_CODE[code] = obj;
  [vi, en, ...alts].forEach(n => { const k = norm(n); if(k && !BOOKMAP[k]) BOOKMAP[k] = obj; });
});
const BOOKKEYS = Object.keys(BOOKMAP).sort((a,b)=>b.length-a.length);

function parseRef(str){
  if(!str) return null;
  const s = String(str).trim().replace(/[–—]/g,'-');
  // tách phần tên sách và phần số: "1 Sa-mu-ên 3:1-10", "Thi Thiên 1", "Mat 17:1-13", "Matthew 17"
  const m = s.match(/^\s*([1-3]?\s*[^\d:]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+))?(?:\s*-\s*(\d+)(?:\s*[:.]\s*(\d+))?)?\s*$/);
  if(!m) return null;
  const key = norm(m[1]);
  let book = BOOKMAP[key];
  if(!book){ const k = BOOKKEYS.find(k=>k.length>=3 && key.startsWith(k)); if(k && key.length - k.length <= 1) book = BOOKMAP[k]; }
  if(!book) return null;
  const c1 = +m[2]; let v1 = m[3]?+m[3]:1, c2 = c1, v2 = m[3]?+m[3]:999;
  if(m[4]){ if(m[5]){ c2=+m[4]; v2=+m[5]; } else if(m[3]) { v2=+m[4]; } else { c2=+m[4]; v2=999; } }
  if(c1<1 || c1>book.ch) return null;
  const label = `${BD.lang==='en'?book.en:book.vi} ${c1}${m[3]?':'+v1:''}${(m[4])?('-'+(m[5]?c2+':'+v2:(m[3]?v2:c2))):''}`;
  return { book, c1, v1, c2, v2, label };
}
BD.parseRef = parseRef;

/* ---------- tách câu ---------- */
function parseVerses(text, ref){
  const raw = String(text||'').replace(/\r/g,'').replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]+/g, m => ' '+[...m].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')+' ').trim();
  const start = ref ? ref.v1 : 1;
  // tìm các số câu liên tiếp
  const re = /(^|[\s\n(\[])(\d{1,3})(?:[:.]\s*(\d{1,3}))?[\s.)\]]+(?=[^\d\s])/g;
  let m, marks = [], expect = null;
  while((m = re.exec(raw))){
    const n = m[3] ? +m[3] : +m[2];
    if(expect === null){ if(n===start || n===1 || marks.length===0 && n<=start+2){ marks.push({n, idx:m.index+m[1].length, end: re.lastIndex}); expect=n+1; } }
    else if(n===expect){ marks.push({n, idx:m.index+m[1].length, end: re.lastIndex}); expect=n+1; }
  }
  let verses = [];
  if(marks.length >= 2 || (marks.length===1 && marks[0].idx < 5)){
    for(let i=0;i<marks.length;i++){
      const seg = raw.slice(marks[i].end, i+1<marks.length?marks[i+1].idx:raw.length).trim();
      if(seg) verses.push({ n: marks[i].n, text: seg });
    }
  } else {
    // không có số câu: chia theo dòng trống / câu văn
    const parts = raw.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
    const chunks = parts.length>1 ? parts : raw.split(/(?<=[.!?])\s+(?=[A-ZÀ-ỸĐ“"])/).filter(Boolean);
    verses = chunks.map((t,i)=>({ n: start+i, text: t.trim(), unnumbered: true }));
  }
  verses.forEach(v => { v.lines = v.text.split(/\n+/).map(s=>s.trim()).filter(Boolean); v.flat = v.lines.join(' '); v.c = ref ? ref.c1 : null; });
  // nếu tham chiếu nhiều chương, đánh lại số chương khi số câu quay về 1
  if(ref && ref.c2 > ref.c1){ let c = ref.c1, prev = 0; verses.forEach(v=>{ if(v.n < prev) c++; v.c = c; prev = v.n; }); }
  return verses;
}
BD.parseVerses = parseVerses;
const vref = v => (v.c ? v.c+':' : '') + v.n;
const vrange = (a,b) => !a ? '' : (a===b || !b) ? vref(a) : (a.c===b.c ? `${vref(a)}-${b.n}` : `${vref(a)}–${vref(b)}`);
BD.vref = vref; BD.vrange = vrange;

/* ---------- nhận diện thể loại ---------- */
const CUES = {
  narrative: [['bèn ',2],['rồi ',1],['đoạn,',2],['khi ấy',2],['bấy giờ',2],['lúc ấy',2],['nói rằng',2],['đáp rằng',2],['phán rằng',1],['thưa rằng',2],['hỏi rằng',2],['sau đó',2],['ngày sau',2],['kế đó',2],['đang khi',2],['đi đến',1],['dẫn',1],['and he said',2],['then ',1],['when ',1],[' went ',1]],
  poetry: [['hỡi ',1],['linh hồn tôi',3],['linh hồn ta',3],['sê-la',4],['ngợi khen',2],['chúc tụng',2],['hát',1],['đàn cầm',2],['selah',4],['praise',2],['my soul',3],['o lord',2],['chúa ôi',3],['đức giê-hô-va ôi',3]],
  prophecy: [['đức giê-hô-va phán như vầy',6],['lời của đức giê-hô-va',4],['đức giê-hô-va vạn quân',3],['khốn thay',3],['trong ngày đó',2],['hãy nghe',2],['đức giê-hô-va phán',2],['ta sẽ',1],['thus says the lord',6],['declares the lord',4],['woe',2],['in that day',2],['hỡi y-sơ-ra-ên',2],['hỡi gia-cốp',2]],
  wisdom: [['hỡi con',4],['con ơi',3],['khôn ngoan',3],['ngu dại',3],['kẻ dại',3],['người khôn',3],['thông sáng',2],['hư không',3],['thà ',2],['lười biếng',3],['kính sợ đức giê-hô-va',2],['my son',4],['wise',2],['fool',3],['sluggard',3]],
  apocalyptic: [['tôi thấy',3],['tôi nhìn xem',3],['khải tượng',3],['con thú',3],['sừng',3],['thiên sứ',2],['ngai',2],['chiên con',3],['cái ấn',3],['tiếng kèn',2],['chiêm bao',2],['mây trời',2],['đấng thượng cổ',4],['i saw',3],['vision',3],['beast',3],['horn',3],['throne',2],['lamb',2]],
  epistle: [['anh em',2],['anh em yêu dấu',3],['ân điển và sự bình an',5],['chúng ta',1],['vậy,',1],['anh em hãy',3],['brothers',2],['beloved',2],['grace and peace',5],['therefore',1],['đức chúa jêsus christ',1]],
  law: [['chớ ',1],['nếu ai',3],['người nào',1],['luật lệ',2],['của lễ',2],['thầy tế lễ',2],['ô uế',3],['phải bị xử tử',4],['ngươi chớ',3],['you shall not',3],['you shall',1],['if a man',3],['unclean',3]],
  discourse: [['ta nói cùng các ngươi',4],['quả thật',2],['các ngươi',1],['phước cho',2],['khốn cho',2],['các ngươi có nghe',4],['song ta phán',4],['i tell you',4],['truly',2],['blessed are',3],['you have heard',4]]
};
const PARABLE = ['ví dụ','thí dụ','nước thiên đàng giống như','nước đức chúa trời giống như','parable','the kingdom of heaven is like'];

function overrideFor(ref){
  if(!ref) return null;
  let hit = null;
  BD.OVERRIDES.forEach(o => {
    const [code,c1,v1,c2,v2,genre,note] = o;
    if(code!==ref.book.code) return;
    // giao nhau giữa đoạn người dùng và vùng ngoại lệ, tính theo câu đầu đoạn
    const a = ref.c1*1000 + ref.v1, s = c1*1000+v1, e = c2*1000+v2;
    const b = ref.c2*1000 + Math.min(ref.v2, 999);
    const overlap = Math.min(b,e) - Math.max(a,s);
    if(a>=s && a<=e || overlap>0 && (b-a)>0 && overlap/(b-a+1) > .5) hit = { genre, note };
  });
  return hit;
}

function detectGenre(ref, verses, text){
  const t = low(text);
  const words = Math.max(30, t.split(/\s+/).length);
  const scores = {}; const evidence = {};
  BD.GENRE_ORDER.forEach(g => { scores[g]=0; evidence[g]=[]; });
  for(const g in CUES){
    CUES[g].forEach(([p,w]) => { const n = countOf(t,p); if(n){ scores[g] += n*w; evidence[g].push(`“${p.trim()}” ×${n}`); } });
    scores[g] = scores[g] / words * 100;
  }
  // cấu trúc dòng: nhiều dòng ngắn → thi ca
  const lines = String(text).split(/\n/).map(s=>s.trim()).filter(Boolean);
  if(lines.length >= 6){
    const short = lines.filter(l => l.length < 75).length / lines.length;
    if(short > .7){ scores.poetry += 6; evidence.poetry.push(`${Math.round(short*100)}% dòng ngắn (dạng thơ)`); }
  }
  // câu song song: nhiều câu có ; ở giữa
  const semi = verses.filter(v => /[;,]/.test(v.flat) && v.flat.length < 160).length;
  if(verses.length>=4 && semi/verses.length > .8){ scores.poetry += 1.5; scores.wisdom += 1.0; }
  // đối thoại dày → tường thuật / diễn từ
  const speech = (t.match(/rằng\s*:/g)||[]).length;
  if(speech){ scores.narrative += speech*1.2; evidence.narrative.push(`${speech} lời thoại được dẫn bằng “rằng:”`); }

  const textOnly = { ...scores };
  let prior = null, priorNote = null;
  if(ref){
    const ov = overrideFor(ref);
    prior = ov ? ov.genre : ref.book.genre;
    priorNote = ov ? ov.note : `${BD.lang==='en'?ref.book.en:ref.book.vi} thuộc nhóm ${ref.book.group}`;
    scores[prior] += 12;
  }
  const ranked = BD.GENRE_ORDER.slice().sort((a,b)=>scores[b]-scores[a]);
  let genre = ranked[0];
  const total = ranked.reduce((s,g)=>s+Math.max(0,scores[g]),0) || 1;
  let confidence = Math.round(Math.min(.97, scores[genre]/total + (ref?.2:0)) * 100);
  if(!ref && scores[genre] < 1.5){ confidence = Math.min(confidence, 35); }
  const ev = [];
  if(ref){ ev.push(`Tham chiếu: ${priorNote}`); }
  ev.push(...evidence[genre].slice(0,5));
  const textTop = BD.GENRE_ORDER.slice().sort((a,b)=>textOnly[b]-textOnly[a])[0];
  let note = '';
  if(ref && textTop !== genre && textOnly[textTop] > textOnly[genre]*1.6 && textOnly[textTop] > 3){
    note = `Lưu ý: dấu hiệu trong bản văn nghiêng về ${BD.GENRES[textTop].vi}. Có thể đoạn này pha trộn thể loại.`;
  }
  let subtype = ref ? ref.book.group : '';
  const ov = ref && overrideFor(ref);
  if(ov) subtype = ov.note;
  if((genre==='narrative' || genre==='discourse') && PARABLE.some(p=>t.includes(p))){ subtype = 'Ví dụ (parable) trong ' + (subtype||'Phúc Âm'); ev.push('Có dấu hiệu ví dụ (parable)'); }
  return { genre, subtype, confidence, evidence: ev, note, scores, ranked };
}
BD.detectGenre = detectGenre;

/* ---------- từ khóa ---------- */
const STOP = new Set(('và là thì mà của cho các những một người kẻ ấy này nầy đó đây ra vào lên xuống đến đi trong ngoài trên dưới với cùng rằng bèn rồi đoạn khi lúc bởi vì nên để có không chẳng chớ đã sẽ đang hãy phải được bị như hơn ai gì nào sao hầu lại cũng còn nữa thay bao nhiêu mọi cả hết vả song nhưng hoặc hay tôi ta ngươi các_ngươi chúng nó họ người ngài mình mầy anh em chi nơi điều sự việc thật quả theo về tại từ ở nếu dầu đều thể lấy làm thấy biết nói phán thưa đáp hỏi xem the and of to a in that he it was for on is with his they be at as i you not this but are from or have by had which their them one all were we when there your will said so if what then up out into him me my no our who an has do did would may shall unto ye thee thou thy hath cái đức vậy bèn liền đoạn rồi kìa nầy').split(/\s+/));
function tokens(s){ return low(s).replace(/[“”"'‘’()\[\].,;:!?…—–]/g,' ').split(/\s+/).filter(Boolean); }
function keywords(verses, extraStop){
  const uni = {}, bi = {}, at = {};
  verses.forEach(v => {
    const tk = tokens(v.flat);
    tk.forEach((w,i) => {
      if(!STOP.has(w) && w.length>1 && !/^\d+$/.test(w) && !(extraStop&&extraStop.has(w))){ uni[w]=(uni[w]||0)+1; (at[w]=at[w]||[]).push(vref(v)); }
      if(i<tk.length-1){ const a=w, b=tk[i+1]; if(a==='đức') return; if(!STOP.has(a) && !STOP.has(b) || (a.includes('-')||b.includes('-'))){ const k=a+' '+b; if(!/\d/.test(k) && !(STOP.has(a)&&STOP.has(b))){ bi[k]=(bi[k]||0)+1; (at[k]=at[k]||[]).push(vref(v)); } } }
    });
  });
  const minC = verses.length > 12 ? 3 : 2;
  let list = Object.entries(bi).filter(([k,c])=>c>=minC).map(([k,c])=>({word:k,count:c}));
  const covered = new Set(list.flatMap(x=>x.word.split(' ')));
  list = list.concat(Object.entries(uni).filter(([k,c])=>c>=minC && !covered.has(k)).map(([k,c])=>({word:k,count:c})));
  list.sort((a,b)=>b.count-a.count || b.word.length-a.word.length);
  return list.slice(0,10).map(x => ({ ...x, refs: uniq(at[x.word]||[]) }));
}

/* ---------- nhân vật ---------- */
const DIVINE = [['Đấng Rất Cao','Đấng Rất Cao'],['Đấng Thượng Cổ','Đấng Thượng Cổ'],['Đức Chúa Jêsus','Chúa Jêsus'],['Jêsus','Chúa Jêsus'],['Jesus','Chúa Jêsus'],['Đức Giê-hô-va','Đức Giê-hô-va'],['Đức Chúa Trời','Đức Chúa Trời'],['Đức Thánh Linh','Đức Thánh Linh'],['Thánh Linh','Đức Thánh Linh'],['Đức Chúa Cha','Đức Chúa Cha'],['the LORD','Đức Giê-hô-va'],['God','Đức Chúa Trời'],['tiếng từ trong mây','Đức Chúa Cha (tiếng từ mây)'],['tiếng từ trời','Đức Chúa Cha (tiếng từ trời)']];
const GROUPS = ['các môn đồ','môn đồ','đoàn dân','dân chúng','dân sự','thầy thông giáo','thầy tế lễ','các trưởng lão','quân lính','thiên sứ','tiên tri','người pha-ri-si','người sa-đu-sê','vua','hoàng hậu','tôi tớ','con trai','con gái','người đàn bà','đàn bà','người nữ','loài người','cha','mẹ','anh','chồng','vợ'];
const NOTNAME = new Set(['Chúa','Ngài','Đức','Đấng','Ta','Tôi','Hỡi','Vả','Song','Nhưng','Vậy','Khi','Bấy','Lúc','Rồi','Đoạn','Nầy','Kìa','Ấy','Vì','Bởi','Nếu','Còn','Hãy','Chớ','Phước','Khốn','Sáu','Ba','Hai','Một','Bảy','Mười','Sau','Kế','Đang','Lại','Người','Các','Những','Con','Thầy','Kẻ','Ai','Sao','Thật','Quả','Thì','Mà','Chẳng','Không','Có','Đã','Sẽ','Như','Này','Cho','Trong','Từ','Tại','Ở','Đến','Đi','Lên','Xuống','Ra','Vào','Đây','Thưa','Phán','Nói','Đáp','Hỏi','Ngươi','Chúng','Họ','Nó','Anh','Em','Lạy','Linh','Thánh','Trời','Cha','Xin','Bèn','Song','Amen','A-men','Sê-la','Ha-lê-lu-gia','The','And','Then','When','He','She','They','I','But','For','Now','In','So']);
function characters(verses){
  const counts = {}, inVerse = {};
  const add = (name, v) => { counts[name]=(counts[name]||0)+1; (inVerse[name]=inVerse[name]||new Set()).add(vref(v)); };
  verses.forEach(v => {
    let s = ' '+v.flat+' ';
    DIVINE.forEach(([p,name]) => { const n = countOf(s,p); if(n){ for(let i=0;i<n;i++) add(name,v); s = s.split(p).join(' '); } });
    // tên phiên âm có gạch nối: Phi-e-rơ, Môi-se, Giê-ru-sa-lem
    (s.match(/\p{Lu}\p{Ll}*(?:-\p{Ll}+)+/gu)||[]).forEach(n => { if(!NOTNAME.has(n)) add(n,v); });
    // tên một âm tiết viết hoa không đứng đầu câu: Giăng, Gióp, Lót
    (s.match(/(?<=\p{Ll}\s)\p{Lu}\p{Ll}+(?=[\s,.;:!?])/gu)||[]).forEach(n => { if(!NOTNAME.has(n)) add(n,v); });
    GROUPS.forEach(g => { if(low(s).includes(' '+g+' ') || low(s).includes(' '+g+',')){ const nm = g.replace(/^các /,'').replace(/^người /,'người '); add(nm.charAt(0).toUpperCase()+nm.slice(1), v); } });
  });
  // bỏ địa danh thường gặp (sẽ đưa vào bối cảnh)
  return Object.entries(counts).map(([name,c])=>({ name, count:c, refs:[...inVerse[name]] }))
    .sort((a,b)=>b.count-a.count);
}
const PLACE_HINT = /(?:tại|ở|đến|vào|lên|xuống|từ|qua|khỏi|nơi|thành|xứ|miền|núi|biển|sông)\s+(\p{Lu}\p{Ll}*(?:-\p{Ll}+)+)/gu;
const PLACE_WORDS = ['núi cao','trên núi','xuống núi','đồng vắng','bờ biển','trên biển','đền thờ','nhà hội','thành','vườn','đồng ruộng','ngoài đồng','trong nhà','cửa thành','sông','giếng','hang'];
function places(verses){
  const set = {};
  verses.forEach(v => { let m; PLACE_HINT.lastIndex=0; while((m=PLACE_HINT.exec(v.flat))){ set[m[1]]=(set[m[1]]||[]).concat(vref(v)); } PLACE_WORDS.forEach(w=>{ if(low(v.flat).includes(w)) set[w]=(set[w]||[]).concat(vref(v)); }); });
  return Object.entries(set).map(([p,r])=>({ place:p, refs:uniq(r) }));
}
const TIME_WORDS = ['ngày sau','ban đêm','sáng sớm','ban mai','buổi chiều','chiều tối','ngày sa-bát','ngày thứ nhất','ngày thứ ba','bấy giờ','lúc ấy','khi ấy','năm thứ','tháng','trong ngày đó','ngày sau rốt'];
function times(verses){ const out=[]; verses.forEach(v=>TIME_WORDS.forEach(w=>{ if(low(v.flat).includes(w)) out.push({ time:w, ref:vref(v) }); })); return out; }

/* ---------- đối thoại ---------- */
const SPEECH_VI = /(nói|phán|thưa|đáp|hỏi|kêu|la lên|ra lịnh|truyền lịnh|truyền|dặn|bảo|cầu nguyện|hát|said|answered|asked|cried|commanded)([^:“"]{0,40}?)(rằng)?\s*[:“"]/gi;
// KJV không có ngoặc kép: “said unto them, Arise…”
const SPEECH_EN = /\b(said|saith|spake|answered|asked|cried|commanded|charged|called|prayed)((?:\s+(?:and\s+said|unto|to|him|her|them|me|us|saying|with\s+a\s+loud\s+voice|[A-Z][a-z]+)){0,6}?)()\s*[,:]\s*(?=["“]?[A-Z])/g;
let SPEECH = SPEECH_VI;
function dialogue(verses, chars){
  const names = chars.map(c=>c.name);
  const speeches = []; let speechWords = 0, totalWords = 0;
  SPEECH = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(verses.map(v=>v.flat).join(' ')) ? SPEECH_VI : SPEECH_EN;
  const mainDivine = (chars.find(c=>/Jêsus|Giê-hô-va|Đức Chúa Trời/.test(c.name))||{}).name;
  verses.forEach(v => {
    const s = v.flat; totalWords += s.split(/\s+/).length;
    SPEECH.lastIndex = 0; let m;
    while((m = SPEECH.exec(s))){
      const before = s.slice(0, m.index);
      let speaker = null, best = -1;
      names.forEach(n => { const i = before.lastIndexOf(n.replace(/^Chúa Jêsus$/,'Jêsus')); const j = before.lastIndexOf(n); const k = Math.max(i,j); if(k>best){ best=k; speaker=n; } });
      if(/Đức Chúa Jêsus|Jêsus/.test(before.slice(-60)) && (!speaker || before.lastIndexOf('Jêsus')>=best-12)) speaker = 'Chúa Jêsus';
      if(/tiếng (?:từ |ở )?(?:trong )?(?:đám )?mây|tiếng từ trời/.test(low(before.slice(-80)))) speaker = 'Tiếng từ trời (Đức Chúa Cha)';
      else if(/(^|\s)ta\s*$/.test(before) && mainDivine) speaker = mainDivine;
      else if(/\bNgài\s*(?:\S+\s*){0,4}$/.test(before) && mainDivine && (!speaker || before.lastIndexOf('Ngài') > best)) speaker = mainDivine;
      const rest = s.slice(SPEECH.lastIndex);
      const quote = (rest.match(/^[^”"]*/)||[''])[0].trim();
      const to = (m[2]||'').match(/(?:cùng|với|to)\s+(.+)/);
      speechWords += quote.split(/\s+/).length;
      speeches.push({ ref: vref(v), speaker: speaker || '(chưa rõ)', verb: m[1], to: to ? to[1].trim() : '', quote: quote });
    }
  });
  const by = {}; speeches.forEach(sp => { by[sp.speaker]=(by[sp.speaker]||0)+1; });
  return { speeches, bySpeaker: by, ratio: totalWords ? Math.min(1, speechWords/totalWords) : 0 };
}

/* ---------- cảm xúc có cơ sở trong bản văn ---------- */
const EMO = [
 ['Sợ hãi','fear',['sợ','kinh hãi','run','sấp mặt','hoảng','kinh khiếp','afraid','terrified']],
 ['Kinh ngạc','surprise',['lấy làm lạ','kinh ngạc','sững sờ','bỗng','thình lình','nầy,','kìa','amazed','behold']],
 ['Vui mừng','joy',['vui','mừng','hớn hở','reo','ngợi khen','joy','rejoice']],
 ['Đau buồn','grief',['khóc','buồn','than','rầu','đau','sầu','wept','grief','mourn']],
 ['Giận dữ','anger',['giận','nổi nóng','thạnh nộ','căm','angry','wrath']],
 ['Bình an / an ủi','relief',['bình an','yên','chớ sợ','an ủi','rest','peace']],
 ['Hy vọng','hope',['trông cậy','hy vọng','sẽ được','lời hứa','hope']],
 ['Suy ngẫm','reflection',['suy gẫm','nhớ lại','ghi nhớ','hiểu','meditate','remember']]
];
function emotions(verses){
  return verses.map(v => {
    const t = ' '+low(v.flat)+' ';
    const hits = [];
    EMO.forEach(([vi,key,ws]) => { const w = ws.find(x => hasWord(t, x)); if(w) hits.push({ emo:vi, key, word:w }); });
    return { ref: vref(v), hits };
  });
}

/* ---------- chia cảnh (tường thuật) ---------- */
const SCENE_START = /^(?:(?:sáu|tám|ba|hai|bảy|mấy|mười|bốn|năm|một)\s+ngày\s+sau|khi\s|lúc\s|bấy giờ|đoạn|kế đó|sau đó|sau khi|sau các việc|đang khi|sáng|chiều|tối|ban đêm|vừa|vả,|vả lại|thuở|xảy ra|đến ngày|now |after |when |then |on the)/i;
const MOTION = /\b(đi|đến|lên|xuống|vào|ra khỏi|trở về|dẫn|đem)\b/i;
function segmentScenes(verses, want){
  if(verses.length <= 3) return verses.map((v,i)=>[i,i]);
  const score = verses.map((v,i) => {
    if(i===0) return 99;
    let s = 0; const t = v.flat;
    if(SCENE_START.test(t)) s += 3;
    if(MOTION.test(t.slice(0,60))) s += 1;
    if(/^(nầy|kìa|behold)/i.test(t)) s += 1;
    if(/rằng\s*:/.test(t) && !/rằng\s*:/.test(verses[i-1].flat)) s += .5;
    return s;
  });
  const target = want || Math.max(3, Math.min(9, Math.round(verses.length/2.2)));
  let cuts = score.map((s,i)=>({s,i})).filter(x=>x.i>0 && x.s>=1).sort((a,b)=>b.s-a.s || a.i-b.i).slice(0, target-1).map(x=>x.i);
  // nếu quá ít điểm cắt, chia đều
  if(cuts.length < Math.min(target-1, 2)){ const step = verses.length/target; for(let k=1;k<target;k++) cuts.push(Math.round(k*step)); }
  cuts = uniq(cuts).filter(i=>i>0 && i<verses.length).sort((a,b)=>a-b);
  // cảnh quá dài: tách tiếp tại câu có dấu hiệu mạnh nhất (hoặc ở giữa)
  const maxLen = Math.max(6, Math.ceil(verses.length/4));
  for(let guard=0; guard<6; guard++){
    const b = [0, ...cuts, verses.length]; let done = true;
    for(let k=0;k<b.length-1;k++){ const a0=b[k], a1=b[k+1]; if(a1-a0 > maxLen){
      let bi = -1, bs = -1; for(let i=a0+2;i<=a1-2;i++){ const sc = score[i] + (1 - Math.abs((i-a0)/(a1-a0)-.5)); if(sc>bs){ bs=sc; bi=i; } }
      if(bi>0){ cuts.push(bi); cuts.sort((x,y)=>x-y); done=false; break; } } }
    if(done) break;
  }
  const out = []; let st = 0; cuts.forEach(c => { out.push([st,c-1]); st=c; }); out.push([st, verses.length-1]);
  return out.filter(([a,b])=>b>=a);
}

/* ---------- song song (thi ca) ---------- */
function cola(v){
  if(v.lines.length >= 2) return v.lines;
  let parts = v.flat.split(/\s*[;:]\s+/).filter(Boolean);
  if(parts.length < 2 && v.flat.length > 70) parts = v.flat.split(/,\s+(?=\S)/).filter(Boolean);
  if(parts.length > 3){ const mid = Math.ceil(parts.length/2); parts = [parts.slice(0,mid).join(', '), parts.slice(mid).join(', ')]; }
  return parts;
}
function parallelType(a, b){
  const bl = low(b).trim();
  if(/^(nhưng|song|còn|but|yet)\b/.test(bl) || /\b(nhưng|song le)\b/.test(bl.slice(0,25))) return ['Đối nghịch','antithetic'];
  if(/^(vì|bởi|để|cho nên|nên|hầu cho|for|because|so that)\b/.test(bl)) return ['Tổng hợp (lý do / mục đích)','synthetic'];
  if(/^(như|khác nào|thể nào|like|as)\b/.test(low(a).trim()) || /^(thể ấy|cũng vậy|so )/.test(bl)) return ['So sánh (hình ảnh)','emblematic'];
  const neg = /^(chẳng|không|chớ|no|not|nor)\b/;
  if(neg.test(low(a).replace(/^phước cho người nào\s*/,'')) && neg.test(bl)) return ['Đồng nghĩa (lặp lại, nhấn mạnh)','synonymous'];
  if(/\s(như|khác nào)\s/.test(' '+low(a)+' ') ) return ['So sánh (hình ảnh)','emblematic'];
  const ta = new Set(tokens(a).filter(w=>!STOP.has(w))), tb = tokens(b).filter(w=>!STOP.has(w));
  const shared = tb.filter(w=>ta.has(w)).length;
  if(shared >= 1) return ['Đồng nghĩa (lặp lại, nhấn mạnh)','synonymous'];
  return ['Tiến triển (dòng B đẩy ý tiếp)','progressive'];
}
const PSALM_TYPES = {
  'Ngợi khen': [8,19,29,33,47,65,66,93,95,96,97,98,99,100,103,104,105,111,113,114,117,135,136,145,146,147,148,149,150],
  'Than thở': [3,4,5,6,7,10,12,13,17,22,25,26,28,31,35,38,39,42,43,44,51,54,55,56,57,58,59,60,61,64,69,70,71,74,77,79,80,83,85,86,88,90,94,102,109,120,123,126,130,137,140,141,142,143],
  'Cảm tạ': [18,30,32,34,40,41,92,107,116,118,124,138],
  'Tin cậy': [11,16,23,27,62,73,91,115,121,125,131],
  'Vương giả': [2,20,21,45,72,89,101,110,132,144],
  'Khôn ngoan / Luật pháp': [1,37,49,112,119,127,128,133],
  'Si-ôn': [46,48,76,84,87,122]
};
const PSALM_CUES = {
  'Ngợi khen': ['ngợi khen','hát','chúc tụng','tôn cao','vinh hiển','praise'],
  'Than thở': ['cho đến chừng nào','xin','cứu tôi','kẻ thù','kẻ nghịch','than thở','kêu cầu','sao chúa','how long'],
  'Cảm tạ': ['cảm tạ','đã nghe','đã cứu','đã kéo tôi','thank'],
  'Tin cậy': ['nương cậy','nơi ẩn náu','đá của tôi','chẳng sợ','tin cậy','refuge','trust'],
  'Vương giả': ['vua','xức dầu','ngôi','king','anointed'],
  'Khôn ngoan / Luật pháp': ['phước cho','luật pháp','kẻ ác','người công bình','đường','blessed is','law'],
  'Si-ôn': ['si-ôn','thành của đức chúa trời','đền thờ','zion']
};
const IMAGES = [['chăn giữ','người chăn: Đức Chúa Trời chăm sóc, dẫn dắt và bảo vệ dân Ngài'],['đồng cỏ','sự chu cấp đầy đủ, nơi an nghỉ'],['dọn bàn','lòng hiếu khách: chủ nhà bảo vệ và đãi khách trước mặt kẻ thù'],['cây','sự sống vững bền, kết quả'],['trấu','sự nhẹ bỗng, bị gió thổi đi: kẻ ác'],['nước','sự sống, ban phước; hoặc hiểm nguy (nước lụt)'],['dòng nước','nguồn sống không cạn'],['suối','sự tươi mới, thỏa mãn'],['đá','sự vững chắc, nơi nương náu'],['núi','sự vững bền; nơi Chúa ngự'],['chiên','dân của Chúa cần được chăn dắt'],['gậy','sự dẫn dắt và bảo vệ'],['trũng','hiểm nguy, bóng tối'],['bóng','sự che chở; hoặc sự chết'],['cánh','sự che chở dịu dàng'],['ánh sáng','sự cứu rỗi, hiện diện của Chúa'],['đèn','lời Chúa soi đường'],['đường','lối sống, sự lựa chọn đạo đức'],['biển','hỗn loạn mà Chúa chế ngự'],['lửa','sự thánh khiết, phán xét'],['khiên','sự bảo vệ'],['đồn lũy','nơi an toàn'],['gió','sự mong manh; hoặc quyền năng Chúa'],['cỏ','đời người ngắn ngủi'],['bụi','sự yếu đuối, chết'],['sư tử','kẻ thù hung bạo'],['ngai','vương quyền của Chúa'],['chén','phần số, phước hạnh'],['dầu','sự vui mừng, xức dầu']];

/* ---------- PHÂN TÍCH CHÍNH ---------- */
function analyze(refStr, text, forcedGenre){
  let ref = parseRef(refStr);
  let body = String(text||'');
  if(!ref){ const first = body.split('\n')[0]; const r2 = parseRef(first); if(r2){ ref = r2; body = body.split('\n').slice(1).join('\n'); } }
  const verses = parseVerses(body, ref);
  const det = detectGenre(ref, verses, body);
  const genre = forcedGenre || det.genre;
  const kw = keywords(verses);
  const map = {
    source: 'offline', version: 1, created: new Date().toISOString(),
    ref: ref ? ref.label : (refStr || (BD.lang==='en'?'Bible passage':'Đoạn Kinh Thánh')), book: ref ? ref.book.vi : '', lang: BD.lang, bookEn: ref ? ref.book.en : '',
    range: verses.length ? vrange(verses[0], verses[verses.length-1]) : '',
    genre, subtype: det.subtype, confidence: forcedGenre ? null : det.confidence, genreEvidence: det.evidence, genreNote: det.note, genreScores: det.scores,
    verseCount: verses.length, verses: verses.map(v=>({ ref: vref(v), text: v.flat, lines: v.lines })),
    title: '', subtitle: '', bigIdea: '',
    keywords: kw.map(k=>({ word:k.word, count:k.count, refs:k.refs, note:'' })),
    method: BD.methodFor(genre)
  };
  const chars = characters(verses);
  const sameStop = new Set();
  if(['narrative','discourse'].includes(genre)) Object.assign(map, analyzeNarrative(verses, chars, ref));
  if(genre==='poetry') Object.assign(map, analyzePoetry(verses, ref));
  if(genre==='prophecy') Object.assign(map, analyzeProphecy(verses));
  if(genre==='wisdom') Object.assign(map, analyzeWisdom(verses));
  if(genre==='apocalyptic') Object.assign(map, analyzeApocalyptic(verses));
  if(genre==='epistle') Object.assign(map, analyzeEpistle(verses));
  if(genre==='law') Object.assign(map, analyzeLaw(verses));
  if(!map.characters) map.characters = chars.slice(0,12).map(c=>({ name:c.name, role:'', note:`xuất hiện ${c.count} lần`, refs:c.refs }));
  map.structure = map.structure || structureGuess(verses, map.outline);
  map.title = map.title || (map.outline && map.outline.length ? '' : '');
  map.emotions = emotions(verses).filter(e=>e.hits.length);
  map.places = places(verses); map.times = times(verses);
  map.questions = BD.methodFor(genre).questions;
  enrich(map, ref, verses, chars);
  return map;
}

/* =====================================================================
   TỰ ĐIỀN MỌI KHUNG: bối cảnh, tiếng vọng, nói rõ / im lặng, thông điệp, phân cảnh
   (rút từ bản văn + bảng bối cảnh sách + tham chiếu chéo OpenBible; không cần mạng)
   ===================================================================== */
const DIV_RE = /(Đức Chúa Jêsus|Chúa Jêsus|Đức Giê-hô-va|Giê-hô-va Đức Chúa Trời|Đức Chúa Trời|Đức Thánh Linh|Đức Chúa Cha|Ngài|the LORD God|the LORD|God|Jesus)\s+(?:lại\s+|bèn\s+|cũng\s+|đã\s+|sẽ\s+|liền\s+|thì\s+)?([\p{Ll}]+(?:\s[\p{Ll}]+){0,2})/gu;
const VERB2 = ['dựng nên','làm nên','đặt tên','ban phước','phân rẽ','sai đến','giải cứu','tha thứ','yêu thương','chữa lành','kêu gọi','phán cùng','phán rằng','nhìn thấy','ra lịnh','truyền rằng','đáp rằng','biến hóa','sống lại','gọi đến','dẫn đến','ở cùng','lập giao','nhớ đến'];
const NOTVERB = new Set(['là','của','và','thì','mà','có','ở','trong','với','cho','ta','tôi','chúng','các','những','người','ngài','chúa','trời','đất','nầy','ấy','đó','đã','sẽ','rằng']);
function actionsOf(verses, re){
  const acts = {};
  verses.forEach(v => { let m; re.lastIndex = 0; while((m = re.exec(v.flat))){
    const ph = low(m[2]); const two = ph.split(' ').slice(0,2).join(' ');
    let verb = VERB2.includes(two) ? two : ph.split(' ')[0];
    if(verb==='phán rằng'||verb==='phán cùng') verb='phán';
    if(NOTVERB.has(verb) || verb.length<2) continue;
    (acts[verb] = acts[verb] || []).push(vref(v)); } });
  return Object.entries(acts).map(([verb,refs])=>({ verb, refs: uniq(refs) })).sort((a,b)=>b.refs.length-a.refs.length);
}
function bookIndex(ref){ return ref ? BD.BOOKS.findIndex(b=>b[0]===ref.book.code) : -1; }
function bibleText(bi, c, v){ const B = BD.lang==='en' ? window.BIBLE_EN : window.BIBLE_VI; return B && B[bi] && B[bi][c-1] ? B[bi][c-1][v-1] || '' : ''; }
function bookName(bi){ const b = BD.BOOKS[bi]; return b ? (BD.lang==='en' ? b[2] : b[1]) : ''; }
function parseOutline(str){ return String(str||'').split(';').map(x=>{ const m = x.match(/^(\d+)(?:-(\d+))?\s+(.*)$/); return m ? { a:+m[1], b:+(m[2]||m[1]), label:m[3] } : null; }).filter(Boolean); }

function buildContext(ref, verses){
  const bi = bookIndex(ref); if(bi<0) return null;
  const C = BD.BOOKCTX && BD.BOOKCTX[bi]; if(!C) return null;
  const [author, date, setting, purpose, redemptive, outline] = C;
  const secs = parseOutline(outline);
  const c = ref.c1;
  const inSec = secs.filter(s => c>=s.a && c<=s.b).sort((x,y)=>(x.b-x.a)-(y.b-y.a))[0];
  const idx = inSec ? secs.indexOf(inSec) : -1;
  const rng = s => s.a===s.b ? `chương ${s.a}` : `chương ${s.a}–${s.b}`;
  const ctx = { author, date, setting, purpose, redemptive, sections: secs,
    section: inSec ? `${inSec.label} (${rng(inSec)})` : '',
    before: idx>0 ? [{ range: rng(secs[idx-1]).replace('chương ',''), title: secs[idx-1].label, text:'' }] : [],
    after: idx>=0 && idx<secs.length-1 ? [{ range: rng(secs[idx+1]).replace('chương ',''), title: secs[idx+1].label, text:'' }] : [],
    historical: setting, culture: [], near: {}, source: BD.CTX_SOURCES ? BD.CTX_SOURCES[ref.book.group] : '' };
  // ngữ cảnh gần: câu ngay trước và ngay sau đoạn
  const first = verses[0], last = verses[verses.length-1];
  if(first && last){
    const B = BD.lang==='en' ? window.BIBLE_EN : window.BIBLE_VI;
    if(B && B[bi]){
      let pc = first.c||c, pv = first.n-1; if(pv<1 && pc>1){ pc = pc-1; pv = (B[bi][pc-1]||[]).length; }
      if(pv>=1) ctx.near.prev = { ref: `${pc}:${pv}`, text: bibleText(bi,pc,pv) };
      let nc = last.c||c, nv = last.n+1; if(!B[bi][nc-1] || nv > B[bi][nc-1].length){ nc = nc+1; nv = 1; }
      if(B[bi][nc-1]) ctx.near.next = { ref: `${nc}:${nv}`, text: bibleText(bi,nc,nv) };
    }
  }
  const all = ' '+low(verses.map(v=>v.flat).join(' '))+' ';
  (BD.CULTURE||[]).forEach(([w,note]) => { if(all.includes(' '+w) && !ctx.culture.some(x=>x===note)) ctx.culture.push(note); });
  return ctx;
}

function buildEchoes(ref, verses){
  const bi = bookIndex(ref); const X = window.XREF; if(bi<0 || !X) return [];
  const inPassage = (b,c,v) => b===bi && verses.some(x => (x.c||ref.c1)===c && x.n===v);
  const agg = {};
  verses.forEach(v => { const key = `${bi}.${v.c||ref.c1}.${v.n}`; String(X[key]||'').split('|').filter(Boolean).forEach(item => {
    const [tgt, votes] = item.split('~'); const [b,c,vv] = tgt.split('-')[0].split('.').map(Number);
    if(inPassage(b,c,vv)) return;
    const a = agg[tgt] = agg[tgt] || { tgt, b, c, v:vv, score:0, from:[] }; a.score += +votes; a.from.push(vref(v)); }); });
  let list = Object.values(agg).sort((x,y)=>y.score-x.score);
  const ot = bi < 39; const pick = list.slice(0,5);
  list.filter(e => (e.b<39)!==ot && !pick.includes(e)).slice(0,2).forEach(e=>pick.push(e));
  return pick.map(e => {
    const end = e.tgt.includes('-') ? e.tgt.split('-')[1] : '';
    let label = `${bookName(e.b)} ${e.c}:${e.v}`; let ev = e.v, ec = e.c;
    if(end){ if(end.includes('.')){ const [c2,v2] = end.split('.').map(Number); label += `–${c2}:${v2}`; } else { label += `-${end}`; ev = +end; } }
    const texts = []; for(let v=e.v; v<=Math.min(ev, e.v+2); v++) texts.push(bibleText(e.b, ec, v));
    const more = ev > e.v+2 ? ` (… đến câu ${ev})` : '';
    const t = texts.filter(Boolean).join(' ');
    return { ref: label, note: (t ? `“${t}”${more} ` : '') + `— nối với câu ${uniq(e.from).join(', ')}` + ((e.b<39)!==ot ? (ot ? ' · Tân Ước' : ' · Cựu Ước') : ''), testament: e.b<39?'OT':'NT' };
  });
}


/* =====================================================================
   NGUYÊN NGỮ · LIÊN KẾT BẢN VĂN · NHÂN VẬT & ĐỊA DANH · GIÁO LÝ · TÀI LIỆU
   Dữ liệu: STEP Bible (CC BY), tự điển TBESH/TBESG; cặp trích dẫn Cựu Ước – Tân Ước từ tài liệu dự án
   ===================================================================== */
const DOCTRINE = [
 ['Sáng tạo', 15, ['H1254','H3335','G2936','G2937'], ['dựng nên','sáng tạo']],
 ['Sự quan phòng của Đức Chúa Trời', 16, ['G4268'], ['quan phòng']],
 ['Phép lạ', 17, ['G4592','G1411','H4159'], ['phép lạ','dấu lạ']],
 ['Sự cầu nguyện', 18, ['G4336','H6419'], ['cầu nguyện']],
 ['Thiên sứ', 19, ['G0032','H4397'], ['thiên sứ']],
 ['Sa-tan và quỉ', 20, ['G4567','G1228','G1140','H7854'], ['sa-tan','ma quỉ']],
 ['Sự dựng nên loài người · hình ảnh Đức Chúa Trời', 21, ['H6754','H1823','G1504'], ['hình ảnh','loài người']],
 ['Người nam và người nữ', 22, ['H2145','H5347','H0802'], ['người nữ','người nam']],
 ['Tội lỗi', 24, ['H2403','H5771','H6588','G0266','G0264'], ['tội']],
 ['Các giao ước', 25, ['H1285','G1242'], ['giao ước']],
 ['Thân vị của Đấng Christ', 26, ['G5547','G5207'], ['con người','con đức chúa trời']],
 ['Sự chuộc tội', 27, ['H3722','G2435','G3083','G2434','H1350'], ['chuộc']],
 ['Sự sống lại và thăng thiên', 28, ['G0386','G1453'], ['sống lại']],
 ['Công việc của Đức Thánh Linh', 30, ['G4151','H7307'], ['thánh linh','thần']],
 ['Sự kêu gọi và Tin Lành', 33, ['G2098','G2564'], ['tin lành','kêu gọi']],
 ['Sự tái sanh', 34, ['G0313','G1080'], ['sanh lại']],
 ['Đức tin và sự ăn năn', 35, ['G4102','G4100','G3341','G3340','H7725'], ['đức tin','ăn năn']],
 ['Sự xưng công bình', 36, ['G1344','G1343','H6663','H6666'], ['xưng công bình','công bình']],
 ['Sự nhận làm con', 37, ['G5206'], ['làm con']],
 ['Sự nên thánh', 38, ['G0037','G0038','H6942'], ['nên thánh','thánh khiết']],
 ['Sự kết hiệp với Đấng Christ', 43, [], ['trong đấng christ']],
 ['Hội Thánh', 44, ['G1577'], ['hội thánh']],
 ['Phép báp-têm', 49, ['G0907','G0908'], ['báp-têm']],
 ['Tiệc Thánh', 50, [], ['tiệc thánh','bẻ bánh']],
 ['Sự thờ phượng', 51, ['G4352','H7812'], ['thờ lạy','thờ phượng']],
 ['Ân tứ Thánh Linh', 52, ['G5486'], ['ơn ban']],
 ['Sự tái lâm của Đấng Christ', 54, ['G3952'], ['trở lại','ngày của chúa']],
 ['Sự phán xét cuối cùng', 56, ['G2920','H8199'], ['phán xét','đoán xét']],
 ['Trời mới đất mới', 57, [], ['trời mới','đất mới']],
 ['Ba Ngôi Đức Chúa Trời', 14, [], ['đức thánh linh','đức chúa cha']],
 ['Các thuộc tính của Đức Chúa Trời', 12, ['H2617','G0026','H6918','G0040','H0571'], ['thánh','nhơn từ','thành tín']]
];
function origOf(key){ const V = window.ORIGV; return V && V[key] ? V[key].split(' ') : []; }
function lexOf(sid){ const L = window.ORIGLEX; return L ? L[sid] : null; }
function refLabel(b,c,v){ return `${bookName(b)} ${c}:${v}`; }
function keyParts(k){ return k.split('.').map(Number); }

function wordStudy(ref, verses){
  const bi = bookIndex(ref); if(bi<0 || !window.ORIGV || !window.ORIGLEX) return null;
  const inPass = verses.map(v => `${bi}.${v.c||ref.c1}.${v.n}`);
  const cnt = {}, where = {};
  inPass.forEach((k,i) => origOf(k).forEach(sid => { cnt[sid]=(cnt[sid]||0)+1; (where[sid]=where[sid]||[]).push(vref(verses[i])); }));
  const N = 31000;
  const items = Object.keys(cnt).map(sid => { const L = lexOf(sid); if(!L) return null;
    const isName = /^N:/.test(L[5]||''); const total = L[4]||1;
    const doc = (DOCTRINE.some(d=>d[2].includes(sid.slice(0,5))) ? 1.8 : 1) * (BD.viDef && BD.viDef(sid) ? 1.3 : 1);
    const score = Math.sqrt(cnt[sid]) * Math.pow(Math.log(N/total),1.5) * doc * (isName?0:1) * (total>1500?0.2:1) * (/^[A-Z(]/.test(L[2]||'') && total<=6 ? 0.15 : 1);
    return { sid, L, isName, total, score, refs: uniq(where[sid]) }; }).filter(Boolean);
  const words = items.filter(x=>!x.isName).sort((a,b)=>b.score-a.score).slice(0,10);
  const names = items.filter(x=>x.isName).sort((a,b)=>b.refs.length-a.refs.length).slice(0,8);
  // tìm chỗ khác dùng cùng từ gốc
  const keys = Object.keys(window.ORIGV);
  const passSet = new Set(inPass);
const cleanDef = (t, isName) => { let segs = String(t||'').split(' | ').map(x=>x.trim()).filter(Boolean);
    segs = segs.filter(x => { const g = (x.match(/[\u0370-\u03FF\u1F00-\u1FFF\u0590-\u05FF]/g)||[]).length; return g < x.length*0.25; });
    let out = segs.join(' | ').replace(/\b(?:[1-3]\s?)?[A-Z][a-z]{1,3}\.\d+[:.]\d+(?:[\d:.,\s\-–]|al\.)*/g,' ').replace(/\((?:AS|ML|cf\.[^)]*)\)|[†*]/g,'').replace(/\s+([,;:.])/g,'$1').replace(/[,;]\s*(?=[,;.|])/g,'').replace(/\s{2,}/g,' ').trim();
    return isName && out.length > 360 ? out.slice(0, 360).replace(/\s+\S*$/,'') + ' …' : out; };
  const study = words.map(w => {
    const hits = []; for(const k of keys){ if(passSet.has(k)) continue; const v = window.ORIGV[k]; if(v.indexOf(w.sid)>=0 && v.split(' ').includes(w.sid)) hits.push(k); }
    const [first] = hits.length && keyParts(hits[0]) ? [hits[0]] : [];
    const firstAll = hits.concat(inPass.filter(k=>origOf(k).includes(w.sid))).sort((a,b)=>{ const [x1,y1,z1]=keyParts(a),[x2,y2,z2]=keyParts(b); return x1-x2||y1-y2||z1-z2; })[0];
    const same = hits.filter(k=>keyParts(k)[0]===bi);
    const other = hits.filter(k=>keyParts(k)[0]!==bi);
    // chọn chỗ tiêu biểu ở sách khác: mỗi sách một chỗ, ưu tiên khác giao ước
    const byBook = {}; other.forEach(k => { const b = keyParts(k)[0]; if(!byBook[b]) byBook[b] = k; });
    const otherPick = Object.values(byBook).sort((a,b)=>((keyParts(a)[0]<39)===(bi<39)) - ((keyParts(b)[0]<39)===(bi<39))).slice(0,5);
    const L = w.L; const heb = w.sid[0]==='H';
    const fmt = k => { const [b,c,v] = keyParts(k); return refLabel(b,c,v); };
    return { strong: w.sid.replace(/[A-Z]$/,''), lemma: L[0], translit: L[1], gloss: L[2], definition: cleanDef(L[3]), defVi: BD.viDef ? BD.viDef(w.sid) : '', vi: L[8]||'', language: heb ? 'Hê-bơ-rơ' : 'Hy Lạp',
      inPassage: w.refs, total: w.total, inBook: same.length + w.refs.length,
      firstUse: firstAll ? { ref: fmt(firstAll), text: bibleText(...keyParts(firstAll)) } : null,
      sameBook: same.slice(0,5).map(fmt), otherBooks: otherPick.map(k => ({ ref: fmt(k), text: bibleText(...keyParts(k)) })) };
  });
    const nameNote = n => { const t = String(n.L[3]||'');
    if(n.sid[0]==='G'){ const senses = [...t.matchAll(/(?:^|\|)\s*(\d)\.\s*([^:|;]{3,80})/g)].map(m=>m[1]+'. '+m[2].trim().replace(/[,.]$/,'')).filter(x=>!/^\d\. (see|cf)\b/i.test(x));
      const heb = (t.match(/Heb\.\s*([\u0590-\u05FF][^,;)]*)/)||[])[1];
      if(senses.length) return `${n.L[2]}${heb?` (gốc Hê-bơ-rơ ${heb.trim()})`:''}. Những người/nơi mang tên này trong Tân Ước: ${senses.join('; ')}.`;
      const segs = cleanDef(t, true).split('|').map(x=>x.replace(/^[\s:;,.]+|[\s:;,]+$/g,'')).filter(x=>x.length>3 && !/^[A-Z][a-z]+$/.test(x));
      return `${n.L[2]}${segs.length?'. '+segs.sort((a,b)=>b.length-a.length)[0]:''}.`; }
    return cleanDef(t, true); };
  const PV = BD.PERSONS || {};
  const people = names.map(n => ({ vi: n.L[8]||'', gloss: n.L[2], name: n.L[8] ? n.L[8].replace(/(^|\s)\S/g, x=>x.toUpperCase()) : n.L[2], original: `${n.L[0]} (${n.L[1]})`, gloss: n.L[2], note: (k => k ? PV[k] + ' ' : '')(Object.keys(PV).sort((a,b)=>b.length-a.length).find(k => (n.L[8]||'').toLowerCase().includes(k))) + nameNote(n), refs: n.refs })).filter((p,i,a)=>a.findIndex(q=>q.name===p.name || q.gloss===p.gloss)===i);
  return { study, people, lemmasByVerse: Object.fromEntries(inPass.map((k,i)=>[vref(verses[i]), origOf(k)])) };
}

function intertext(ref, verses, ws){
  const bi = bookIndex(ref); if(bi<0 || !window.ORIGV) return null;
  const inPass = new Set(verses.map(v => `${bi}.${v.c||ref.c1}.${v.n}`));
  const keyL = new Set((ws && ws.study || []).map(w=>w.strong));
  const allL = new Set(); inPass.forEach(k => origOf(k).forEach(s => { const L = lexOf(s); if(L && !/^N:/.test(L[5]||'') && (L[4]||0) < 1200) allL.add(s.replace(/[A-Z]$/,'')); }));
  const score = {};
  for(const k in window.ORIGV){ if(inPass.has(k)) continue; let sc = 0, shared = [];
    for(const s of window.ORIGV[k].split(' ')){ const base = s.replace(/[A-Z]$/,''); if(allL.has(base)){ const w = keyL.has(base) ? 2 : 1; sc += w; shared.push(base); } }
    if(sc >= 3) score[k] = { k, sc, shared: uniq(shared) }; }
  const list = Object.values(score).sort((a,b)=>b.sc-a.sc);
  const fmt = x => { const [b,c,v] = keyParts(x.k); const words = x.shared.map(s => { const L = lexOf(s) || lexOf(s+'A') || lexOf(s+'G'); return L ? (L[8] || L[2]) : s; }).slice(0,4);
    return { ref: refLabel(b,c,v), text: bibleText(b,c,v), shared: words }; };
  const same = list.filter(x=>keyParts(x.k)[0]===bi).slice(0,4).map(fmt);
  const other = list.filter(x=>keyParts(x.k)[0]!==bi).slice(0,5).map(fmt);
  // Tân Ước trích Cựu Ước
  const quotes = [];
  (window.OTNT||[]).forEach(([ot, nt]) => {
    const hit = r => { const [b,c,v] = r.split('-')[0].split('.').map(Number); const v2 = r.includes('-') ? +r.split('-')[1] : v; return b===bi && verses.some(x => (x.c||ref.c1)===c && x.n>=v && x.n<=v2); };
    if(hit(ot) || hit(nt)){ const lab = r => { const [b,c,v] = r.split('-')[0].split('.').map(Number); return { ref: refLabel(b,c,v) + (r.includes('-')?'-'+r.split('-')[1]:''), text: bibleText(b,c,v) }; };
      quotes.push({ ot: lab(ot), nt: lab(nt) }); } });
  return { sameBook: same, otherBooks: other, quotes };
}

function doctrines(ws, verses){
  const all = ' '+low(verses.map(v=>v.flat).join(' '))+' ';
  const strongs = new Set(); Object.values((ws&&ws.lemmasByVerse)||{}).forEach(a=>a.forEach(s=>strongs.add(s.slice(0,5))));
  return DOCTRINE.filter(([t,ch,ss,vw]) => ss.some(x=>strongs.has(x)) || vw.some(w=>hasWord(all,w))).slice(0,6).map(([t,ch]) => ({ topic: t, ref: `Grudem, Systematic Theology ch.${ch}; Berkhof, Systematic Theology (mục “${t}”)` }));
}

function readingList(ref, map){
  const bi = bookIndex(ref); if(bi<0) return [];
  const ot = bi < 39, b = ref.book;
  const out = [];
  out.push(ot ? `IVP Bible Background Commentary: Old Testament, phần ${b.en} ${ref.c1} (bối cảnh lịch sử – văn hóa).` : `IVP Bible Background Commentary: New Testament, phần ${b.en} ${ref.c1} (bối cảnh lịch sử – văn hóa).`);
  out.push(ot ? `Old Testament Survey: chương về sách ${b.en} (tác giả, thời điểm, bố cục).` : `Carson & Moo / Morris, An Introduction to the New Testament: chương về ${b.en}.`);
  if(map.intertext && map.intertext.quotes.length) out.push(`Beale & Carson, Commentary on the New Testament Use of the Old Testament (phần ${map.intertext.quotes.map(q=>q.nt.ref).join(', ')}); Archer & Chirichigno, Old Testament Quotations in the New Testament.`);
  else if(!ot) out.push('Beale & Carson, Handbook on the New Testament Use of the Old Testament (phương pháp nhận diện tiếng vọng Cựu Ước).');
  out.push(ot ? 'HALOT (Koehler–Baumgartner) cho các từ Hê-bơ-rơ ở khung nguyên ngữ; Biblical Hebrew Syntax (Waltke–O’Connor) cho cấu trúc câu.' : 'Louw–Nida, Greek-English Lexicon Based on Semantic Domains, cho các từ Hy Lạp ở khung nguyên ngữ.');
  if(b.group==='Phúc Âm' || b.group==='Công vụ' || b.group==='Thư Phao-lô' || b.group==='Thư chung') out.push('Everett Ferguson, Church History vol.1 (bối cảnh Hội Thánh đầu tiên).');
  const g = BD.CTX_SOURCES && BD.CTX_SOURCES[b.group]; if(g) out.push(g + ' (phương pháp theo thể loại).');
  return out;
}

function enrich(map, ref, verses, chars){
  if(!verses.length) return;
  const ws = ref ? wordStudy(ref, verses) : null;
  if(ws){ map.wordStudy = ws.study; map.people = ws.people; }
  map.intertext = ref ? intertext(ref, verses, ws) : null;
  map.doctrines = doctrines(ws, verses);
  map.readingList = ref ? readingList(ref, map) : [];
  const all = verses.map(v=>v.flat).join(' ');
  const rep = findRepeats(verses);
  const kw = map.keywords || [];
  // 1. bối cảnh
  const ctx = buildContext(ref, verses);
  if(ctx){ map.context = Object.assign({}, map.context||{}, ctx); }
  // 2. tiếng vọng
  if(!has(map.echoes)) map.echoes = buildEchoes(ref, verses);
  // 3. hành động của Đức Chúa Trời và con người
  const godActs = actionsOf(verses, DIV_RE);
  const divNames = chars.filter(c=>/Chúa|Giê-hô-va|Jêsus|Thánh Linh|Đấng|God|LORD|Jesus/.test(c.name));
  const humans = chars.filter(c=>!divNames.includes(c));
  const humanActs = humans.length ? actionsOf(verses, new RegExp('('+humans.slice(0,6).map(h=>h.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\s+(?:lại\\s+|bèn\\s+|cũng\\s+|đã\\s+|liền\\s+)?([\\p{Ll}]+(?:\\s[\\p{Ll}]+){0,2})','giu')) : [];
  const fmtActs = (acts, n) => acts.slice(0,n).map(a=>`${a.verb} (${a.refs.join(', ')})`).join('; ');
  const imperatives = verses.filter(v=>/(^|[\s:;,“])(hãy|chớ|phải|đừng|let|do not)\s/i.test(v.flat));
  const emo = emotions(verses).filter(e=>e.hits.length);
  const speeches = (map.dialogue && map.dialogue.speeches) || [];
  const topKw = kw[0];
  const actor = divNames[0] ? divNames[0].name : (humans[0] ? humans[0].name : '');
  // 4. ý chính (một câu rút từ bản văn)
  if(!map.bigIdea){
    const acts = (divNames[0] ? godActs : humanActs).slice(0,3).map(a=>a.verb);
    let s1 = actor ? `${actor}${acts.length?' '+acts.join(', '):''}` : (BD.lang==='en'?'This passage':'Đoạn này');
    let s2 = rep.refrain ? `điệp khúc “${rep.refrain.text}…” lặp lại ${rep.refrain.idx.length} lần` : topKw ? `từ khóa “${topKw.word}” lặp lại ${topKw.count} lần` : '';
    map.bigIdea = `${s1}${s2?'; '+s2:''}. (Câu ý chính rút từ chủ thể, hành động và từ lặp lại trong bản văn; hãy chỉnh lại bằng lời của Mục sư.)`;
  }
  // 5. nói rõ / im lặng
  if(!map.gaps || (!map.gaps.said && !map.gaps.silent)){
    const said = [];
    if(rep.refrain) said.push(`Điệp khúc “${rep.refrain.text}…” (${rep.refrain.idx.length} lần: ${rep.refrain.idx.map(i=>vref(verses[i])).join(', ')}).`);
    if(kw.length) said.push(`Từ được nhấn mạnh: ${kw.slice(0,4).map(k=>`“${k.word}” ×${k.count}`).join(', ')}.`);
    if(godActs.length) said.push(`Việc Đức Chúa Trời làm được nói thẳng: ${fmtActs(godActs,5)}.`);
    if(speeches.length) said.push(`${speeches.length} lời nói trực tiếp, nhiều nhất của ${Object.entries(map.dialogue.bySpeaker||{}).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0]||'nhân vật'}.`);
    if(has(map.narratorAsides)) said.push(`Người kể giải thích trực tiếp ở câu ${map.narratorAsides.map(a=>a.ref).join(', ')}.`);
    if(imperatives.length) said.push(`Mệnh lệnh trực tiếp ở câu ${imperatives.map(vref).join(', ')}.`);
    const silent = [];
    if(!emo.length) silent.push('Bản văn không nói cảm xúc hay suy nghĩ bên trong của nhân vật.');
    if(!/\b(vì|bởi|để|hầu cho|bởi chưng|vì chưng|because|for|that)\b/i.test(all)) silent.push('Bản văn không giải thích lý do hay động cơ.');
    const quiet = (map.characters||[]).filter(c=>c.speaks===0 && !/Đức Chúa Trời|Giê-hô-va|Jêsus/.test(c.name)).map(c=>c.name);
    if(quiet.length && speeches.length) silent.push(`Có mặt nhưng không nói lời nào: ${quiet.slice(0,5).join(', ')}.`);
    if(!has(map.places)) silent.push('Không nêu địa điểm cụ thể.');
    if(!has(map.times)) silent.push('Không nêu thời gian cụ thể.');
    if(!divNames.length) silent.push('Không nhắc danh Đức Chúa Trời trực tiếp: hãy hỏi Ngài đang hành động kín giấu thế nào.');
    if(!speeches.length && ['narrative','discourse'].includes(map.genre)) silent.push('Không có lời nói trực tiếp: người kể chỉ thuật lại.');
    silent.push('Đừng lấp các khoảng trống này bằng tưởng tượng; hãy hỏi vì sao người kể chọn im lặng (Alter ch.6).');
    map.gaps = { said: said.join(' '), silent: silent.join(' ') };
  }
  // 6. thông điệp thần học
  if(!map.theology){
    const bi = bookIndex(ref); const C = bi>=0 && BD.BOOKCTX ? BD.BOOKCTX[bi] : null;
    const god = godActs.length ? `${divNames[0]?divNames[0].name:'Đức Chúa Trời'} được nhắc ${divNames.reduce((s,c)=>s+c.count,0)} lần. Ngài ${fmtActs(godActs,6)}.` : (divNames.length ? `${divNames.map(d=>`${d.name} (${d.count} lần)`).join(', ')} được nhắc trong đoạn.` : 'Đoạn này không nhắc danh Chúa trực tiếp; Ngài hành động qua hoàn cảnh và con người.');
    const narrG = ['narrative','discourse'].includes(map.genre);
    const humQuote = humans.slice(0,2).map(h => { const v = verses.find(x=>h.refs.includes(vref(x))); return v ? `${h.name} (${h.refs.join(', ')}): “${v.flat}” (${vref(v)})` : ''; }).filter(Boolean).join(' ');
    const hum = humQuote && narrG ? humQuote : humanActs.length ? `${humans.slice(0,3).map(h=>h.name).join(', ')}: ${fmtActs(humanActs,5)}.` : humans.length ? `Con người trong đoạn: ${humans.slice(0,5).map(h=>h.name).join(', ')}.` : imperatives.length ? `Người đọc được kêu gọi: ${imperatives.slice(0,3).map(v=>`${vref(v)} “${v.flat}”`).join(' ')}` : 'Con người là người nghe và đáp ứng lời Chúa trong đoạn này.';
    let principle = '';
    const keyVerse = kw.length ? verses.map(v=>({ v, n: kw.slice(0,5).reduce((a,k)=>a+((k.refs||[]).includes(vref(v))?1:0),0) })).sort((a,b)=>b.n-a.n || b.v.flat.length-a.v.flat.length)[0].v : null;
    if(narrG && keyVerse) principle = `Câu then chốt (chứa nhiều từ khóa nhất): ${vref(keyVerse)} “${keyVerse.flat}”. ${rep.refrain ? `Điệp khúc “${rep.refrain.text}…” cho thấy trật tự Chúa đặt để. ` : ''}Nguyên tắc của đoạn nên được phát biểu quanh câu này.`;
    else if(imperatives.length) principle = `Bản văn đòi hỏi: ${imperatives.slice(0,2).map(v=>`“${v.flat}” (${vref(v)})`).join(' ')}`;
    else if(rep.refrain) principle = `Nhịp lặp lại “${rep.refrain.text}…” cho thấy trật tự và mục đích Chúa đặt để; nguyên tắc được rút ra từ chính điệp khúc này.`;
    else if(topKw) principle = `Điều bản văn nhấn mạnh nhất là “${topKw.word}” (${topKw.count} lần, câu ${topKw.refs.join(', ')}). Nguyên tắc nên được phát biểu quanh từ này.`;
    const nt = (map.echoes||[]).filter(e=>bi<39 ? e.testament==='NT' : e.testament==='OT').slice(0,2).map(e=>e.ref);
    const redemptive = (C ? C[4] : '') + (nt.length ? ` Đoạn này được nối với ${nt.join(', ')}.` : '');
    map.theology = { god, humanity: hum, principle, redemptive };
  }
  // 7. kỹ thuật: luôn có ít nhất phép lặp từ khóa
  map.techniques = map.techniques || [];
  if(!map.techniques.length && topKw) map.techniques.push({ name:'Lặp từ khóa (Leitwort)', ref: topKw.refs.join(', '), note:`“${topKw.word}” lặp ${topKw.count} lần. Bar-Efrat ch.5: từ lặp lại dẫn người đọc đến ý chính.` });
  if(rep.refrain && !map.techniques.some(t=>/Điệp khúc/.test(t.name))) map.techniques.push({ name:'Điệp khúc (refrain)', ref: rep.refrain.idx.map(i=>vref(verses[i])).join(', '), note:`“${rep.refrain.text}…” lặp lại ${rep.refrain.idx.length} lần.` });
  // 8. bảng phân cảnh: điền xung đột, không khí, ý nghĩa
  (map.scenes||[]).forEach(sc => {
    const vs = verses.filter(v => sc.range && inRange(vref(v), sc.range));
    const t = low(vs.map(v=>v.flat).join(' '));
    if(!sc.conflict){ const hits = CONFLICT.filter(w=>hasWord(t,w)); sc.conflict = hits.length ? `Dấu hiệu căng thẳng: ${hits.slice(0,4).join(', ')}` : 'Không có xung đột rõ; bản văn tiến triển theo trật tự.'; }
    if(!sc.emotion){ const e = emotions(vs).flatMap(x=>x.hits.map(h=>h.emo)); sc.emotion = e.length ? uniq(e).join(', ') : 'Trang nghiêm, điềm tĩnh'; }
    if(!sc.theology){ const ga = actionsOf(vs, DIV_RE).slice(0,3).map(a=>a.verb); sc.theology = ga.length ? `Đức Chúa Trời ${ga.join(', ')}` : (sc.characters && sc.characters.length ? `Hành động của ${sc.characters.slice(0,2).join(', ')}` : 'Xem câu then chốt của cảnh'); }
  });  // 9. nghiên cứu theo cấp độ (giải kinh, thần học, nguyên tắc, bài giảng)
  if(BD.buildLevels){ try { map.levels = BD.buildLevels(map, ref, verses, chars); } catch(e){ console.error('levels', e); } }
}
function inRange(r, range){
  const [c,v] = r.includes(':') ? r.split(':').map(Number) : [0, +r];
  const m = String(range).match(/^(?:(\d+):)?(\d+)(?:[-–](?:(\d+):)?(\d+))?$/); if(!m) return false;
  const c1 = m[1]?+m[1]:c, v1=+m[2], c2 = m[3]?+m[3]:c1, v2 = m[4]?+m[4]:v1;
  const k = c*1000+v; return k >= c1*1000+v1 && k <= c2*1000+v2;
}
const has = a => Array.isArray(a) ? a.length>0 : !!a;

/* =====================================================================
   BẢN ĐỒ CẢ SÁCH: thể loại từng chương, bố cục, bối cảnh, nhân vật, địa danh,
   từ nguyên ngữ đặc trưng, câu then chốt, liên kết với các sách khác.
   ===================================================================== */
const DIVINE_COUNT = [
  ['Đức Giê-hô-va', /Đức Giê-hô-va|Giê-hô-va|\bthe LORD\b|\bJEHOVAH\b/g],
  ['Đức Chúa Trời', /Đức Chúa Trời|\bGod\b/g],
  ['Chúa Jêsus / Đấng Christ', /Jêsus|Đấng Christ|\bJesus\b|\bChrist\b/g],
  ['Đức Thánh Linh / Thần', /Thánh Linh|Thần của Đức|Thần Đức Giê-hô-va|Holy (?:Ghost|Spirit)|Spirit of (?:God|the LORD)/g],
  ['Đức Chúa Cha', /Đức Chúa Cha|\bCha (?:ta|chúng ta|các ngươi|trên trời)|\bthe Father\b|\bmy Father\b/g]
];
const BOOK_KW_STOP = new Set(['chúa','đức','giê-hô-va','lord','god','jêsus','christ','thee','thou','thy','ye','unto','hath','shall','upon','also','therefore']);
function analyzeBook(bi){
  const B = BD.lang==='en' ? window.BIBLE_EN : window.BIBLE_VI;
  const book = BD.BOOKS[bi]; const name = bookName(bi); const chs = B[bi] || [];
  const ctx = (BD.BOOKCTX||[])[bi] || []; const outline = parseOutline(ctx[5]);
  const secOf = c => outline.find(s => c>=s.a && c<=s.b);
  const X = window.XREF || {}, V = window.ORIGV || {};
  const allVerses = []; const chapters = [];
  const gCount = {}; BD.GENRE_ORDER.forEach(g=>gCount[g]=0);
  // từ khóa toàn sách để tìm từ đặc trưng của mỗi chương
  const bookTf = {};
  chs.forEach((vs, ci) => vs.forEach(t => tokens(t).forEach(w => { if(!STOP.has(w) && w.length>1 && !/^\d+$/.test(w)) bookTf[w]=(bookTf[w]||0)+1; })));
  const bookTokens = Object.values(bookTf).reduce((a,b)=>a+b,0) || 1;
  chs.forEach((vs, ci) => {
    const c = ci+1; const ps = BD.passage(B, bi, c, 1, vs.length, BD.lang); if(!ps) return;
    const ref = parseRef(ps.ref); const verses = parseVerses(ps.text, ref);
    verses.forEach(v => { v.c = c; allVerses.push(v); });
    const dg = detectGenre(ref, verses, ps.text);
    gCount[dg.genre] += vs.length;
    // từ đặc trưng của chương: xuất hiện nhiều trong chương, ít ở phần còn lại của sách
    const tf = {}; let n = 0; vs.forEach(t => tokens(t).forEach(w => { if(!STOP.has(w) && w.length>1 && !/^\d+$/.test(w) && !BOOK_KW_STOP.has(w)){ tf[w]=(tf[w]||0)+1; n++; } }));
    const kw = Object.keys(tf).filter(w => tf[w]>=2).map(w => ({ w, s: tf[w] * Math.log(bookTokens/((bookTf[w]||1))) })).sort((a,b)=>b.s-a.s).slice(0,4).map(x=>x.w);
    // câu được tham chiếu nhiều nhất trong chương
    let best = null; vs.forEach((t,vi) => { const items = String(X[`${bi}.${c}.${vi+1}`]||'').split('|').filter(Boolean); const sc = items.reduce((s,it)=>s+(+it.split('~')[1]||0),0); if(!best || sc>best.sc) best = { v: vi+1, sc, text: t }; });
    const first = vs[0].split(/\s+/).slice(0,12).join(' ') + (vs[0].split(/\s+/).length>12?'…':'');
    chapters.push({ c, verses: vs.length, genre: dg.genre, mixed: !!dg.note, keywords: kw, first, key: best, section: (secOf(c)||{}).label || '' });
  });
  const totalV = allVerses.length || 1;
  const genreShare = BD.GENRE_ORDER.filter(g=>gCount[g]).map(g=>({ genre:g, verses:gCount[g], pct: Math.round(gCount[g]/totalV*100) })).sort((a,b)=>b.verses-a.verses);
  const genre = (genreShare[0]||{}).genre || book[3];
  // --- nguyên ngữ: đếm theo câu
  const cnt = {}, chapHits = {}, firstAt = {};
  allVerses.forEach(v => { const k = `${bi}.${v.c}.${v.n}`; uniq(origOf(k)).forEach(s => { cnt[s]=(cnt[s]||0)+1; (chapHits[s]=chapHits[s]||{})[v.c]=(chapHits[s][v.c]||0)+1; if(!firstAt[s]) firstAt[s]=`${v.c}:${v.n}`; }); });
  const lemmas = Object.keys(cnt).map(s => ({ s, L: lexOf(s), n: cnt[s] })).filter(x => x.L);
  const isName = L => /^N:/.test(L[5]||'');
  const cleanDef = t => String(t||'').split(' | ').map(x=>x.trim()).filter(x => { const g = (x.match(/[\u0370-\u03FF\u1F00-\u1FFF\u0590-\u05FF]/g)||[]).length; return x && g < x.length*0.25; }).join(' | ').replace(/\b(?:[1-3]\s?)?[A-Z][a-z]{1,3}\.\d+[:.]\d+(?:[\d:.,\s\-–]|al\.)*/g,' ').replace(/\((?:AS|ML|cf\.[^)]*)\)|[†*]/g,'').replace(/\s+([,;:.])/g,'$1').replace(/\s{2,}/g,' ').trim();
  const docSet = new Set(DOCTRINE.flatMap(d=>d[2]));
  const topCh = s => Object.entries(chapHits[s]||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(e=>`${e[0]} (${e[1]})`);
  const words = lemmas.filter(x => !isName(x.L) && (x.L[4]||0) >= 3 && x.n >= 3).map(x => {
    const total = x.L[4]||x.n; const conc = Math.min(1, x.n/total);
    const sc = Math.sqrt(x.n) * Math.pow(conc, .6) * Math.log(31000/total) * (docSet.has(x.s.slice(0,5)) ? 1.6 : 1) * (BD.viDef && BD.viDef(x.s) ? 2 : 1) * (total>2500 ? .2 : 1);
    return { ...x, total, conc, sc }; }).sort((a,b)=>b.sc-a.sc).slice(0,12).map(x => ({
      strong: x.s.replace(/[A-Z]$/,''), lemma: x.L[0], translit: x.L[1], gloss: x.L[2], vi: x.L[8]||'', defVi: BD.viDef ? BD.viDef(x.s) : '', definition: cleanDef(x.L[3]).slice(0, 420),
      language: x.s[0]==='H' ? 'Hê-bơ-rơ' : 'Hy Lạp', inBook: x.n, total: x.total, pct: Math.round(x.conc*100), chapters: topCh(x.s), first: firstAt[x.s] }));
  // --- tên riêng: người, địa danh, dân tộc
  const PV = BD.PERSONS || {}; const pkeys = Object.keys(PV).sort((a,b)=>b.length-a.length);
  const nameItem = x => { const vi = x.L[8]||''; const nm = vi ? vi.replace(/(^|\s)\S/g, m=>m.toUpperCase()) : x.L[2]; const ch = Object.keys(chapHits[x.s]||{}).map(Number).sort((a,b)=>a-b);
    const pk = pkeys.find(k => vi.toLowerCase().includes(k));
    return { name: nm, gloss: x.L[2], original: `${x.L[0]} (${x.L[1]})`, verses: x.n, range: ch.length ? (ch[0]===ch[ch.length-1] ? `ch. ${ch[0]}` : `ch. ${ch[0]}–${ch[ch.length-1]}`) : '', note: pk ? PV[pk] : '' }; };
  const dedupe = a => a.filter((p,i)=>a.findIndex(q=>q.name===p.name||q.gloss===p.gloss)===i);
  const names = lemmas.filter(x => isName(x.L)).sort((a,b)=>b.n-a.n);
  const persons = dedupe(names.filter(x => /P/.test(x.L[5]) && !/L/.test(x.L[5].split('/')[0])).map(nameItem)).slice(0,14);
  const placesB = dedupe(names.filter(x => /L/.test(x.L[5])).map(nameItem)).slice(0,12);
  const groups = dedupe(names.filter(x => /G/.test(x.L[5]) && !/[PL]/.test(x.L[5]) && x.L[8] && x.L[2]!=='LORD').map(nameItem)).slice(0,6);
  // --- Đức Chúa Trời trong sách
  const allText = allVerses.map(v=>v.flat).join(' ');
  const divine = DIVINE_COUNT.map(([label, re]) => ({ label, count: (allText.match(re)||[]).length })).filter(d=>d.count>=3);
  // --- câu then chốt: được các câu khác trong Kinh Thánh tham chiếu đến nhiều nhất
  const inbound = {};
  for(const k in X){ String(X[k]).split('|').forEach(it => { if(!it) return; const [tgt, votes] = it.split('~'); const [b,c,v] = tgt.split('-')[0].split('.').map(Number); if(b===bi && +k.split('.')[0]!==bi){ const kk=`${c}.${v}`; inbound[kk]=(inbound[kk]||0)+(+votes||0); } }); }
  const keyVerses = Object.entries(inbound).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([cv,sc]) => { const [c,v] = cv.split('.').map(Number); return { ref: `${c}:${v}`, c, v, score: sc, text: bibleText(bi,c,v) }; }).sort((a,b)=>a.c-b.c||a.v-b.v);
  // --- liên kết với các sách khác (tham chiếu chéo đi ra)
  const toBook = {}, example = {};
  allVerses.forEach(v => { const k = `${bi}.${v.c}.${v.n}`; String(X[k]||'').split('|').filter(Boolean).forEach(it => { const [tgt, votes] = it.split('~'); const [b,c,vv] = tgt.split('-')[0].split('.').map(Number); if(b===bi) return; toBook[b]=(toBook[b]||0)+(+votes||0); if(!example[b] || +votes > example[b].votes) example[b] = { votes:+votes, from:`${v.c}:${v.n}`, to:`${c}:${vv}`, b, c, v:vv }; }); });
  const linkBooks = Object.entries(toBook).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([b,sc]) => { b=+b; const e = example[b]; return { book: bookName(b), b, score: sc, from: e.from, to: `${bookName(b)} ${e.to}`, text: bibleText(b, e.c, e.v) }; });
  // --- Tân Ước trích Cựu Ước
  const lab = r => { const [b,c,v] = r.split('-')[0].split('.').map(Number); return { b, ref: refLabel(b,c,v) + (r.includes('-')?'-'+r.split('-')[1]:''), text: bibleText(b,c,v) }; };
  const quotesAll = (window.OTNT||[]).filter(([ot,nt]) => +ot.split('.')[0]===bi || +nt.split('.')[0]===bi).map(([ot,nt]) => ({ ot: lab(ot), nt: lab(nt) }));
  // --- giáo lý
  const strongs = {}; lemmas.forEach(x => { const k = x.s.slice(0,5); strongs[k]=(strongs[k]||0)+x.n; });
  const lowAll = ' '+low(allText)+' ';
  const docs = DOCTRINE.map(([t,ch,ss,vw]) => ({ t, ch, n: ss.reduce((s,x)=>s+(strongs[x]||0),0) + vw.reduce((s,w)=>s+countOf(lowAll,' '+w+' '),0) })).filter(d=>d.n>=2).sort((a,b)=>b.n-a.n).slice(0,8)
    .map(d => ({ topic: d.t, count: d.n, ref: `Grudem, Systematic Theology ch.${d.ch}; Berkhof (mục “${d.t}”)` }));
  // --- loạt bài giảng theo bố cục: mỗi phần một bài, câu chìa khóa = câu được tham chiếu nhiều nhất trong phần
  const series = (outline.length ? outline : [{ a:1, b:chs.length, label: name }]).map(s => {
    let best = null; for(let c=s.a; c<=Math.min(s.b, chs.length); c++) (chs[c-1]||[]).forEach((t,vi) => { const sc = inbound[`${c}.${vi+1}`]||0; if(!best || sc>best.sc) best = { c, v:vi+1, sc, text:t }; });
    return { range: s.a===s.b ? `${s.a}` : `${s.a}–${s.b}`, label: s.label, key: best ? `${best.c}:${best.v}` : '', text: best ? best.text : '' }; });
  // --- sơ đồ kịch tính (dramatic art) cho sách tường thuật: chia sách thành ~10 đơn vị theo bố cục
  let drama = null;
  const narrShare = genreShare.filter(s => s.genre==='narrative' || s.genre==='discourse').reduce((a,s)=>a+s.pct,0);
  if((genre==='narrative' || genre==='discourse' || narrShare >= 50) && chs.length >= 2){
    const nameVerses = {}; allVerses.forEach(v => uniq(origOf(`${bi}.${v.c}.${v.n}`)).forEach(s => { const L = lexOf(s); if(L && /^N:/.test(L[5]||'') && /P/.test(L[5])) (nameVerses[s]=nameVerses[s]||new Set()).add(`${v.c}:${v.n}`); }));
    const nameOf = s => { const L = lexOf(s); const vi = L[8]||''; return vi ? vi.replace(/(^|\s)\S/g, m=>m.toUpperCase()) : L[2]; };
    // gộp tên cũ và tên mới của cùng một người (Áp-ram → Áp-ra-ham, Sa-rai → Sa-ra)
    const ALIAS = { 'Áp-ram':'Áp-ra-ham', 'Sa-rai':'Sa-ra', 'Abram':'Abraham', 'Sarai':'Sarah' };
    Object.keys(nameVerses).forEach(s => { const al = ALIAS[nameOf(s)]; if(!al) return; const tgt = Object.keys(nameVerses).find(t => t!==s && nameOf(t)===al); if(tgt){ nameVerses[s].forEach(r => nameVerses[tgt].add(r)); delete nameVerses[s]; } });
    const chapIntensity = chs.map((vs) => { const t = ' '+low(vs.join(' '))+' '; let s = 0; CONFLICT.forEach(w => { s += countOf(t, ' '+w); }); ['nầy','kìa','behold'].forEach(w=>{ s += countOf(t, w)*.5; }); return s / Math.max(8, vs.length); });
    const N = chs.length, maxLen = Math.max(1, Math.ceil(N/10));
    const secs = outline.length ? outline : [{ a:1, b:N, label: name }];
    const units = [];
    secs.forEach(s => { const b = Math.min(s.b, N); const len = b - s.a + 1; if(len < 1) return; const k = Math.ceil(len/maxLen); const step = len/k;
      for(let i=0;i<k;i++){ const a = s.a + Math.round(i*step), e = s.a + Math.round((i+1)*step) - 1; units.push({ a, b: Math.max(a,e), label: s.label, part: k>1 ? i+1 : 0, parts: k }); } });
    const scenes = units.map((u,i) => {
      const uv = allVerses.filter(v => v.c>=u.a && v.c<=u.b);
      const inten = chapIntensity.slice(u.a-1, u.b).reduce((x,y)=>x+y,0) / (u.b-u.a+1);
      const who = Object.keys(nameVerses).map(s => ({ s, n: [...nameVerses[s]].filter(r => { const c = +r.split(':')[0]; return c>=u.a && c<=u.b; }).length })).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,3).map(x=>nameOf(x.s));
      let best = null; uv.forEach(v => { const sc = inbound[`${v.c}.${v.n}`]||0; if(!best || sc>best.sc) best = { v, sc }; });
      const emo = {}; emotions(uv).forEach(e => e.hits.forEach(h => { emo[h.emo]=(emo[h.emo]||0)+1; }));
      const topEmo = Object.entries(emo).sort((a,b)=>b[1]-a[1])[0];
      const extra = who.find(w => !low(u.label).includes(low(w)));
      const title = u.part ? `${u.label}${extra ? ' · '+extra : ` (${u.part}/${u.parts})`}` : u.label;
      return { n: i+1, range: u.a===u.b ? `ch. ${u.a}` : `ch. ${u.a}–${u.b}`, title, event: best ? `${best.v.c}:${best.v.n} “${best.v.flat.split(/\s+/).slice(0,16).join(' ')}${best.v.flat.split(/\s+/).length>16?'…':''}”` : '', characters: who, place: '', intensity: inten, tension: 0, emotion: topEmo ? topEmo[0] : '' };
    });
    let ci = scenes.length>2 ? scenes.slice(1).reduce((b,s,i)=> s.intensity > scenes[b].intensity ? i+1 : b, 1) : scenes.length-1;
    scenes.forEach((s,i) => { const base = i<=ci ? 2 + 7*(i/(ci||1)) : 9 - 6*((i-ci)/((scenes.length-1-ci)||1)); s.tension = Math.max(1, Math.min(10, Math.round(base + Math.min(1.5, s.intensity*3)))); });
    scenes[ci].tension = 10;
    const plot = scenes.map((s,i) => ({ stage: i===0 ? 'Bối cảnh' : i===ci ? 'Cao trào' : i<ci ? (i===1 && ci>2 ? 'Biến cố gây xung đột' : 'Phát triển xung đột') : (i===scenes.length-1 ? 'Kết thúc' : i===ci+1 ? 'Giải quyết' : 'Kết quả'), range: s.range, text: s.title }));
    // quan hệ nhân vật: cùng xuất hiện trong một câu
    const topP = Object.keys(nameVerses).sort((a,b)=>nameVerses[b].size-nameVerses[a].size).filter((s,i,a)=>a.findIndex(t=>nameOf(t)===nameOf(s))===i).slice(0,8);
    const characters = topP.map(s => { const ch = [...nameVerses[s]].map(r=>+r.split(':')[0]); const pk = Object.keys(BD.PERSONS||{}).sort((a,b)=>b.length-a.length).find(k => (lexOf(s)[8]||'').toLowerCase().includes(k));
      return { name: nameOf(s), count: nameVerses[s].size, role: '', note: `${nameVerses[s].size} câu · ch. ${Math.min(...ch)}–${Math.max(...ch)}${pk ? ' · '+BD.PERSONS[pk] : ''}` }; });
    const relations = [];
    for(let i=0;i<topP.length;i++) for(let j=i+1;j<topP.length;j++){ const A = nameVerses[topP[i]], Bv = nameVerses[topP[j]]; let sh = 0; A.forEach(r => { if(Bv.has(r)) sh++; }); if(sh >= 2) relations.push({ from: nameOf(topP[i]), to: nameOf(topP[j]), label: `cùng xuất hiện ${sh} câu`, weak: true }); }
    drama = { scenes, plot, climaxIndex: ci, plotMode: 'conflict', characters, relations, emotionArc: scenes.filter(s=>s.emotion).map(s=>({ scene: s.n, emotion: s.emotion })) };
  }
  const group = book[5];
  const reading = [];
  const ot = bi < 39;
  reading.push(ot ? `Old Testament Survey: chương về sách ${book[2]} (tác giả, thời điểm, bố cục, thần học).` : `Carson & Moo, An Introduction to the New Testament: chương về ${book[2]}.`);
  reading.push(`IVP Bible Background Commentary (${ot?'Old':'New'} Testament): phần mở đầu sách ${book[2]} và từng chương.`);
  if(BD.CTX_SOURCES && BD.CTX_SOURCES[group]) reading.push(BD.CTX_SOURCES[group] + ' (đọc theo thể loại).');
  if(quotesAll.length) reading.push(`Beale & Carson, Commentary on the New Testament Use of the Old Testament (${quotesAll.length} chỗ trích liên quan đến sách này); Archer & Chirichigno.`);
  reading.push(ot ? 'HALOT cho các từ Hê-bơ-rơ; Waltke–O’Connor, Biblical Hebrew Syntax.' : 'Louw–Nida, Greek-English Lexicon; BDAG cho các từ Hy Lạp.');
  if(!ot) reading.push('Everett Ferguson, Backgrounds of Early Christianity / Church History vol.1.');
  return {
    kind: 'book', source: 'offline', version: 1, created: new Date().toISOString(), lang: BD.lang,
    ref: name, title: name, book: book[1], bookEn: book[2], bookIndex: bi, group, genre, genreShare,
    chapterCount: chs.length, verseCount: allVerses.length, chapters, outline,
    context: { author: ctx[0]||'', date: ctx[1]||'', setting: ctx[2]||'', purpose: ctx[3]||'', redemptive: ctx[4]||'', source: (BD.CTX_SOURCES||{})[group]||'' },
    wordStudy: words, persons, places: placesB, groups, divine, keyVerses, linkBooks, quotes: quotesAll.slice(0,14), quoteCount: quotesAll.length,
    doctrines: docs, series, readingList: reading, method: BD.methodFor(genre, BD.lang),
    ...(drama || {})
  };
}
BD.analyzeBook = analyzeBook;

BD.analyze = analyze;
BD._A = { actionsOf, DIV_RE, IMAGES, bibleText, refLabel, bookName, bookIndex, inRange, origOf, lexOf, keyParts };


/* ---------- điệp khúc (refrain) và công thức mở đầu lặp lại ---------- */
function findRepeats(verses){
  const res = { refrain:null, formula:null };
  if(verses.length < 5) return res;
  const toks = verses.map(v=>tokens(v.flat));
  for(let n=8;n>=4 && !res.refrain;n--){
    const where = {};
    toks.forEach((t,i)=>{ const seen = new Set(); for(let k=0;k+n<=t.length;k++){ if(k+n < t.length-3) continue; const g=t.slice(k,k+n).join(' '); if(seen.has(g)) continue; seen.add(g); (where[g]=where[g]||[]).push(i); } });
    let best=null; for(const g in where){ const w=where[g]; if(w.length>=3 && (!best || w.length>best.idx.length)) best={ text:g, idx:w }; }
    if(best) res.refrain = best;
  }
  const open = {};
  toks.forEach((t,i)=>{ for(let k=0;k<=1;k++){ const g=t.slice(k,k+4).join(' '); if(g.split(' ').length===4) (open[g]=open[g]||new Set()).add(i); } });
  let bf=null; for(const g in open){ const w=[...open[g]]; if(w.length>=3 && (!bf || w.length>bf.idx.length)) bf={ text:g, idx:w.sort((a,b)=>a-b) }; }
  res.formula = bf;
  // công thức ngắn 3 chữ ở đầu câu (dùng để tách phần mở đầu)
  const o3 = {}; toks.forEach((t,i)=>{ if(t.length>=3){ const g=t.slice(0,3).join(' '); (o3[g]=o3[g]||[]).push(i); } });
  let b3=null; for(const g in o3){ if(o3[g].length>=3 && (!b3 || o3[g].length>b3.idx.length)) b3={ text:g, idx:o3[g] }; }
  res.opener = b3;
  return res;
}
const ORD_VI = /ngày thứ (\S+?)[.,;:]?(?:\s|$)/i, ORD_EN = /\b(first|second|third|fourth|fifth|sixth|seventh) day/i;
const CONFLICT = ['bối rối','mưu','troubled','sợ','kinh hãi','giận','chết','giết','khóc','chống','ghét','đánh','kêu la','phạm tội','tội lỗi','cám dỗ','rủa sả','trốn','lừa','ganh','đuổi','bắt','fear','afraid','angry','wrath','kill','slew','dead','die','wept','sin','tempt','curse','fled','hid'];
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function analyzeNarrative(verses, chars, ref){
  const rep = findRepeats(verses);
  let segs = segmentScenes(verses), byRefrain = false;
  if(rep.refrain && rep.refrain.idx.length >= 3){
    byRefrain = true; segs = []; let st = 0;
    rep.refrain.idx.forEach(i => { if(i >= st){ segs.push([st,i]); st = i+1; } });
    if(st < verses.length) segs.push([st, verses.length-1]);
    // tách phần mở đầu nằm trước công thức lặp lại đầu tiên (vd. Sáng 1:1-2)
    const f = rep.opener && !rep.opener.idx.includes(0) && rep.opener.idx.find(i => i>0 && i<=segs[0][1]);
    if(f){ segs.splice(0,1,[0,f-1],[f,segs[0][1]]); }
  }
  const allText = low(verses.map(v=>v.flat).join(' '));
  const conflictHits = CONFLICT.filter(w=>hasWord(allText,w)).length;
  const pattern = byRefrain || conflictHits < 2;
  const intensity = verses.map(v => {
    const t = low(v.flat); let s = 0;
    ['nầy','kìa','behold'].forEach(w=>{ if(t.includes(w)) s+=1.2; });
    ['sợ','kinh hãi','sấp mặt','khóc','giận','la lớn','kêu lớn','chết','giết'].forEach(w=>{ if(t.includes(w)) s+=1; });
    if(/tiếng (?:từ|ở) trong đám mây|tiếng từ trời|tiếng từ trong mây|đức giê-hô-va phán|thiên sứ/.test(t)) s += 1.5;
    s += (v.flat.match(/!/g)||[]).length*.5;
    return s;
  });
  const scenes = segs.map(([a,b],i) => {
    const vs = verses.slice(a,b+1);
    const text = vs.map(v=>v.flat).join(' ');
    const who = chars.filter(c => vs.some(v=>c.refs.includes(vref(v)))).map(c=>c.name);
    const inten = vs.reduce((s,_,k)=>s+intensity[a+k],0)/vs.length;
    const first = vs[0].flat.replace(/[“”"]/g,'');
    const lead = /^(?:vả lại|vả|đoạn|vậy|nầy|kìa|bấy giờ|rồi|song|nhưng|and|then|now|behold|so)\s*,?\s*/i;
    const parts = first.replace(lead,'').split(/[,;:.]/).map(x=>x.trim()).filter(Boolean);
    let title = parts[0] || first; if(title.length < 14 && parts[1]) title += ', ' + parts[1];
    title = title.charAt(0).toUpperCase() + title.slice(1); if(title.length > 52) title = title.slice(0,50).replace(/\s+\S*$/,'') + '…';
    if(byRefrain){ const om = text.match(ORD_VI) || text.match(ORD_EN);
      if(om) title = /day/i.test(om[0]) ? 'The '+om[1].toLowerCase()+' day' : 'Ngày thứ '+om[1];
      else if(i===0 && segs.length>1) title = BD.lang==='en' ? 'Prologue' : 'Mở đầu'; }
    return { n:i+1, range: vrange(vs[0], vs[vs.length-1]), title, event: first, characters: who, place:'', time:'', intensity: inten, tension: 0, emotion:'', theology:'' };
  });
  // cao trào = cảnh có cường độ cao nhất (không phải cảnh đầu)
  let ci = scenes.length>2 ? scenes.slice(1).reduce((bi,s,i)=> s.intensity > scenes[bi].intensity ? i+1 : bi, 1) : scenes.length-1;
  if(scenes.length>3 && ci===scenes.length-1 && scenes[ci].intensity <= scenes[ci-1].intensity*1.1) ci = scenes.length-2;
  if(pattern){ // văn không có xung đột: đỉnh điểm = đơn vị được viết dài nhất (thường là điểm nhấn của người kể)
    const len = segs.map(([a,b])=>b-a+1); ci = len.reduce((bi,l,i)=> l >= len[bi] && i>0 ? i : bi, scenes.length>1?1:0); }
  scenes.forEach((s,i) => {
    const base = i<=ci ? 2 + 7*(i/(ci||1)) : 9 - 6*((i-ci)/((scenes.length-1-ci)||1));
    s.tension = Math.max(1, Math.min(10, Math.round(base + Math.min(1.5, s.intensity*.4))));
  });
  scenes[ci].tension = 10;
  const stageNames = ['Bối cảnh','Sự kiện mở đầu','Biến cố gây xung đột','Phát triển xung đột','Cao trào','Giải quyết','Kết quả','Kết thúc'];
  const plot = scenes.map((s,i) => {
    let st;
    if(pattern){ st = i===ci ? (i===scenes.length-1 ? 'Đỉnh điểm · kết thúc' : 'Đỉnh điểm') : i===0 ? 'Mở đầu' : i===scenes.length-1 ? 'Kết thúc' : 'Tiến triển'; return { stage: st, range: s.range, text: s.title }; }
    if(i===0) st = 'Bối cảnh';
    else if(i===ci) st = 'Cao trào';
    else if(i<ci) st = i===1 ? (ci>2?'Biến cố gây xung đột':'Phát triển xung đột') : 'Phát triển xung đột';
    else st = i===scenes.length-1 ? 'Kết thúc' : (i===ci+1 ? 'Giải quyết' : 'Kết quả');
    return { stage: st, range: s.range, text: s.title };
  });
  // Dramatic Art: chia cảnh theo 7 dấu hiệu (scenes.js) cho mọi văn tường thuật không chia theo điệp khúc
  let S7 = null;
  if(!byRefrain && BD.scenes7 && verses.length >= 3){ try { S7 = BD.scenes7(verses, chars, ref); } catch(e){ console.error('scenes7', e); } }
  if(S7 && S7.scenes.length){
    scenes.splice(0, scenes.length, ...S7.scenes); ci = S7.climaxIndex;
    plot.splice(0, plot.length, ...S7.scenes.map(s => ({ stage: s.func, level: s.level, range: s.range, text: s.title })));
  }
  const dlg = dialogue(verses, chars);
  if(S7 && S7.speakers){ dlg.speeches.forEach(sp => { const k = S7.speakers[sp.ref]; if(k){ sp.speaker = k.speaker; if(k.to) sp.to = k.to; } }); dlg.bySpeaker = {}; dlg.speeches.forEach(sp => { dlg.bySpeaker[sp.speaker] = (dlg.bySpeaker[sp.speaker]||0) + 1; }); }
  const characters = (S7 && S7.cast && S7.cast.length >= 2)
    ? S7.cast.slice(0,12).map(c => ({ name: cap1(c.name), role: '', note: `${c.refs.length} câu có mặt · ${c.acts} câu là chủ thể · ${c.speaks} lời nói`, speaks: c.speaks, refs: c.refs }))
    : chars.slice(0,12).map(c => ({ name:c.name, role:'', note:`${c.count} lần nhắc tên · ${dlg.bySpeaker[c.name]||0} lời nói`, speaks: dlg.bySpeaker[c.name]||0, refs:c.refs }));
  if(S7 && S7.cast && S7.cast.length >= 2){ chars = S7.cast.map(c => ({ name: cap1(c.name), count: c.refs.length, refs: c.refs })); }
  // quan hệ: cùng xuất hiện + nói với
  const relations = [];
  dlg.speeches.forEach(sp => { if(sp.speaker && sp.to){ const tgt = chars.find(c => low(sp.to).includes(low(c.name))) || chars.find(c=>sp.to.toLowerCase().includes(c.name.toLowerCase().split(' ').pop())); if(tgt && tgt.name!==sp.speaker) relations.push({ from: sp.speaker, to: tgt.name, label: 'nói với', ref: sp.ref }); } });
  const top = characters.slice(0,6).map(c=>c.name);
  for(let i=0;i<top.length;i++) for(let j=i+1;j<top.length;j++){
    const a = chars.find(c=>c.name===top[i]), b = chars.find(c=>c.name===top[j]);
    const shared = a.refs.filter(r=>b.refs.includes(r)).length;
    if(shared && !relations.some(r=>(r.from===top[i]&&r.to===top[j])||(r.from===top[j]&&r.to===top[i]))) relations.push({ from: top[i], to: top[j], label: `cùng xuất hiện ${shared} câu`, weak: true });
  }
  // lời bình của người kể (Bar-Efrat): câu giải thích
  const asides = verses.filter(v => /(\(|vì (?:họ|người|ông|các ngài)|ấy là|nghĩa là|tức là|vì chưng|bởi chưng|for they|which means)/i.test(v.flat) && !/rằng\s*:/.test(v.flat.slice(0,30))).map(v=>({ ref: vref(v), text: v.flat.slice(0,120) }));
  if(rep.refrain){ const rr = new Set(rep.refrain.idx.map(i=>vref(verses[i]))); for(let k=asides.length-1;k>=0;k--) if(rr.has(asides[k].ref)) asides.splice(k,1); }
  const techniques = [];
  if(dlg.ratio > .35) techniques.push({ name:'Đối thoại chiếm ưu thế', ref:'', note:`Khoảng ${Math.round(dlg.ratio*100)}% số chữ là lời nói trực tiếp. Alter: đối thoại là công cụ chính bày tỏ nhân vật.` });
  const behold = verses.filter(v=>/(^|\s)(nầy|kìa)[,\s]/i.test(v.flat));
  if(behold.length) techniques.push({ name:'“Nầy / Kìa” (hinneh)', ref: behold.map(vref).join(', '), note:'Người kể chuyển sang điểm nhìn của nhân vật, kéo người đọc vào khoảnh khắc (Bar-Efrat ch.1).' });
  if(asides.length) techniques.push({ name:'Lời giải thích của người kể', ref: asides.map(a=>a.ref).join(', '), note:'Người kể lộ diện để giải thích: chỗ này thường là chìa khóa hiểu câu chuyện.' });
  if(rep.refrain){ const r = rep.refrain;
    techniques.unshift({ name:'Điệp khúc (refrain)', ref: r.idx.map(i=>vref(verses[i])).join(', '), note:`“${r.text}…” lặp lại ${r.idx.length} lần. Điệp khúc chia bản văn thành từng nhịp và cho thấy trật tự người kể muốn nhấn mạnh (Bar-Efrat ch.5).` }); }
  if(rep.formula && rep.formula.idx.length>=3) techniques.push({ name:'Công thức mở đầu lặp lại', ref: rep.formula.idx.map(i=>vref(verses[i])).join(', '), note:`“${rep.formula.text}…” mở đầu ${rep.formula.idx.length} câu. Hãy để ý chỗ công thức thay đổi: đó thường là điểm nhấn.` });
  let structure = null;
  if(byRefrain){ structure = { type:'parallel', items: scenes.map((s,i)=>({ label: String.fromCharCode(65+i), range:s.range, text: s.title + ' · ' + s.event, level:0 })), note:`Bản văn được chia theo điệp khúc “${rep.refrain.text}…” (${rep.refrain.idx.length} lần). Hãy so các đơn vị với nhau để tìm cặp song song. Gợi ý tự động, cần kiểm chứng.` }; }
  const s7x = S7 ? { bigIdea: S7.focus ? S7.focus + ' (Bản nháp rút từ phản ứng của các nhân vật qua các cảnh; Mục sư hiệu đính.)' : '', sceneMethod: '7', climaxWhy: S7.climaxWhy, reactions: S7.reactions, focus: S7.focus, central: S7.central, sceneNotes: S7.notes, continuation: S7.continuation } : {};
  return { ...s7x, plotMode: S7 ? 'conflict' : (pattern ? 'pattern' : 'conflict'), structure, scenes, climaxIndex: ci, plot, characters, relations, dialogue: dlg, narratorAsides: asides, techniques, outline: scenes.map(s=>({ range:s.range, label: (pattern && !S7) ? `Đơn vị ${s.n}` : `Cảnh ${s.n}`, summary:s.title })) };
}

function analyzePoetry(verses, ref){
  const lines = verses.map(v => {
    const c = cola(v);
    const types = []; for(let i=1;i<c.length;i++) types.push(parallelType(c[i-1], c[i]));
    return { ref: vref(v), cola: c, type: types[0] ? types[0][0] : '', key: types[0] ? types[0][1] : '' };
  });
  const tally = {}; lines.forEach(l=>{ if(l.type) tally[l.type]=(tally[l.type]||0)+1; });
  // loại thơ
  let psalmType = '', psalmBasis = '';
  if(ref && ref.book.code==='PSA'){ for(const k in PSALM_TYPES){ if(PSALM_TYPES[k].includes(ref.c1)){ psalmType = k; psalmBasis = `Thi Thiên ${ref.c1} thường được xếp vào nhóm “${k}”`; break; } } }
  if(!psalmType){
    const t = low(verses.map(v=>v.flat).join(' ')); let best=null, bs=0;
    for(const k in PSALM_CUES){ const s = PSALM_CUES[k].reduce((a,w)=>a+countOf(t,w),0); if(s>bs){ bs=s; best=k; } }
    if(best){ psalmType = best; psalmBasis = 'gợi ý từ từ khóa trong bài'; }
  }
  // giọng nói / đổi ngôi
  const voice = verses.map(v => { const t=' '+low(v.flat)+' ';
    if(/chúa ôi|đức giê-hô-va ôi|lạy chúa|của chúa|chúa đã|chúa là|cầu xin chúa|xin chúa/.test(t)) return { ref:vref(v), v:'Nói với Chúa' };
    if(/\s(tôi|ta|linh hồn tôi)\s/.test(t)) return { ref:vref(v), v:'Lời người thờ phượng (tôi)' };
    if(/hỡi |hãy /.test(t)) return { ref:vref(v), v:'Kêu gọi cộng đồng' };
    return { ref:vref(v), v:'Mô tả / dạy dỗ' }; });
  const IMGX = { 'cỏ': /đồng cỏ/gi, 'cây': /cây (?:gậy|trượng|đờn)/gi }; const IMGR = { 'dầu': /xức dầu|dầu (?:ô-li-ve|thơm|xức)|bằng dầu|\boil\b/i };
  const imagery = []; verses.forEach(v => IMAGES.forEach(([w,m]) => { if(new RegExp('(^|\\s)'+w+'(\\s|,|;|\\.|$)','i').test(v.flat) && !(IMGX[w] && IMGX[w].test(v.flat) && !new RegExp('(^|\\s)'+w+'(\\s|,|;|\\.|$)','i').test(v.flat.replace(IMGX[w],''))) && (!IMGR[w] || IMGR[w].test(v.flat)) && !imagery.some(x=>x.image===w || x.image.includes(w))) imagery.push({ image:w, ref:vref(v), meaning:m }); }));
  const contrasts = lines.filter(l=>l.key==='antithetic').map(l=>({ ref:l.ref, a:l.cola[0], b:l.cola.slice(1).join(' ') }));
  const refrain = []; const seen = {}; lines.forEach(l=>l.cola.forEach(c=>{ const k=norm(c); if(k.length>12){ if(seen[k]) refrain.push({ text:c, refs:[seen[k], l.ref] }); else seen[k]=l.ref; } }));
  return { lines, parallelTally: tally, psalmType, psalmBasis, voice, imagery: imagery.slice(0,8), contrasts, refrains: refrain, outline: stanzas(verses) };
}
function stanzas(verses){
  // chia khổ theo đổi giọng / dòng trống; mặc định 2–4 khổ
  const n = verses.length; if(n<=3) return [{ range: vrange(verses[0], verses[n-1]), label:'Khổ 1', summary: verses[0].flat.slice(0,60) }];
  const k = n<=8 ? 2 : n<=16 ? 3 : 4; const size = Math.ceil(n/k); const out=[];
  for(let i=0;i<n;i+=size){ const vs = verses.slice(i,i+size); out.push({ range: vrange(vs[0], vs[vs.length-1]), label:`Khối ${out.length+1}`, summary: vs[0].flat.split(/[;:,.]/)[0].slice(0,60) }); }
  return out;
}

function analyzeProphecy(verses){
  const FORMS = [
    ['Công thức sứ giả', /đức giê-hô-va (vạn quân )?phán như vầy|lời của đức giê-hô-va|thus says the lord|đức giê-hô-va phán/i],
    ['Khốn thay (woe)', /khốn thay|woe/i],
    ['Buộc tội', /\bvì (các ngươi|chúng nó|nó|dân nầy|ngươi)|bởi (các ngươi|chúng nó) đã|because you/i],
    ['Tuyên án', /\bvậy nên|cho nên|therefore/i],
    ['Kêu gọi ăn năn', /hãy trở lại|hãy ăn năn|hãy tìm|hãy rửa|return to/i],
    ['Lời cứu rỗi / an ủi', /chớ sợ|hãy yên ủi|ta sẽ cứu|ta sẽ đem|ta sẽ phục hồi|fear not|comfort/i],
    ['Ngày của Đức Giê-hô-va', /trong ngày đó|ngày của đức giê-hô-va|những ngày sau rốt|in that day/i],
    ['Kiện tụng giao ước', /hãy nghe|hỡi các từng trời|hãy lắng tai|hear, o/i]
  ];
  const oracles = verses.map(v => ({ ref: vref(v), forms: FORMS.filter(([n,re])=>re.test(v.flat)).map(f=>f[0]), speaker: /\bta\s+(sẽ|đã|là|phán)|\bta\b/.test(low(v.flat)) ? 'Đức Chúa Trời (ngôi thứ nhất)' : 'Nhà tiên tri', text: v.flat }));
  // chia đơn vị theo công thức sứ giả
  const units=[]; let cur=null;
  oracles.forEach((o,i) => { if(!cur || o.forms.includes('Công thức sứ giả') || o.forms.includes('Khốn thay (woe)')){ cur = { start:i, end:i, forms:new Set(o.forms) }; units.push(cur); } else { cur.end=i; o.forms.forEach(f=>cur.forms.add(f)); } });
  const outline = units.map((u,k)=>({ range: vrange(verses[u.start], verses[u.end]), label:`Đơn vị ${k+1}`, summary: [...u.forms].join(' · ') || verses[u.start].flat.slice(0,60) }));
  const tally = {}; oracles.forEach(o=>o.forms.forEach(f=>tally[f]=(tally[f]||0)+1));
  return { oracles, formTally: tally, outline };
}
function analyzeWisdom(verses){
  const FORMS = [
    ['Đối nghịch', /\b(nhưng|còn|song)\b/i], ['Thà… hơn (so sánh giá trị)', /\bthà\b|hơn là|better/i], ['Số đếm', /(có (sáu|bảy|ba|bốn|hai) (điều|vật|sự))|(ba|bốn) điều/i],
    ['Lời khuyên (con ơi)', /hỡi con|con ơi|my son/i], ['Mệnh lệnh', /\b(hãy|chớ)\b/i], ['So sánh hình ảnh', /\b(như|khác nào|thể ấy)\b/i], ['Câu hỏi suy ngẫm', /\?/]
  ];
  const TYPES = [['Người khôn ngoan','khôn'],['Kẻ ngu dại','dại'],['Kẻ lười biếng','lười'],['Người siêng năng','siêng'],['Người công bình','công bình'],['Kẻ ác','ác'],['Kẻ nhạo báng','nhạo báng'],['Người nghèo','nghèo'],['Người giàu','giàu'],['Đức Giê-hô-va','đức giê-hô-va']];
  const sayings = verses.map(v => ({ ref: vref(v), forms: FORMS.filter(([n,re])=>re.test(v.flat)).map(f=>f[0]), cola: cola(v), text: v.flat }));
  const types = TYPES.map(([n,w]) => ({ name:n, refs: verses.filter(v=>low(v.flat).includes(w)).map(vref) })).filter(t=>t.refs.length);
  const tally = {}; sayings.forEach(s=>s.forms.forEach(f=>tally[f]=(tally[f]||0)+1));
  return { sayings, formTally: tally, typesOfPeople: types, outline: stanzas(verses) };
}
function analyzeApocalyptic(verses){
  const symbols = [];
  verses.forEach(v => BD.SYMBOLS.forEach(([s,m]) => { if(new RegExp('(^|[\\s,(“])'+s+'([\\s,.;:!?)”]|$)','i').test(v.flat) && !symbols.some(x=>x.symbol===s || x.symbol.includes(s))) symbols.push({ symbol:s, ref:vref(v), meaning:m, basis:'nghĩa thường gặp (gốc Cựu Ước)' }); }));
  const visions = verses.filter(v=>/tôi thấy|tôi nhìn xem|tôi nhìn|i saw|i looked|khải tượng|chiêm bao/i.test(v.flat)).map(v=>({ ref:vref(v), text:v.flat.slice(0,120) }));
  const interp = verses.filter(v=>/nghĩa là|ấy là|tức là|là (bảy|bốn|mười|các)|means|are the/i.test(v.flat)).map(v=>({ ref:vref(v), text:v.flat.slice(0,120) }));
  return { symbols: symbols.slice(0,12), visions, interpretations: interp, outline: stanzas(verses) };
}
function analyzeEpistle(verses){
  const CONN = [['vậy','Kết luận / áp dụng'],['cho nên','Kết luận'],['vì','Lý do'],['bởi','Lý do'],['nhưng','Tương phản'],['song','Tương phản'],['vả','Thêm ý'],['thật vậy','Xác nhận'],['còn','Chuyển ý'],['để','Mục đích'],['hầu cho','Mục đích'],['therefore','Kết luận'],['for','Lý do'],['but','Tương phản']];
  const flow = verses.map(v => { const t = low(v.flat).replace(/^[“"]/,''); const c = CONN.find(([w])=>t.startsWith(w+' ')||t.startsWith(w+',')); const imp = (t.match(/\b(hãy|chớ|phải)\b/g)||[]).length; return { ref:vref(v), connector: c?c[0]:'', move: c?c[1]:'', mood: imp? 'Mệnh lệnh' : 'Trình bày (chỉ định)', text:v.flat }; });
  const imperatives = flow.filter(f=>f.mood==='Mệnh lệnh').length;
  return { flow, imperatives, outline: stanzas(verses) };
}
function analyzeLaw(verses){
  const laws = verses.map(v => { const t = low(v.flat); const kind = /\bnếu\b|khi nào ai|if a/.test(t) ? 'Luật tình huống (nếu…)' : /\b(chớ|phải|you shall)\b/.test(t) ? 'Luật tuyệt đối (chớ / phải)' : 'Mô tả / nghi thức'; const motive = /vì ta là đức giê-hô-va|ta là đức giê-hô-va|vì ngươi đã|hãy nhớ|for i am the lord/.test(t); const penalty = /xử tử|bị giết|truất khỏi|phải chết|put to death/.test(t); return { ref:vref(v), kind, motive, penalty, text:v.flat }; });
  return { laws, outline: stanzas(verses) };
}
function structureGuess(verses, outline){
  if(verses.length < 4) return null;
  const words = v => new Set(tokens(v.flat.replace(/\p{Lu}\p{Ll}*(?:-\p{Ll}+)*/gu,' ')).filter(w=>!STOP.has(w) && w.length>2));
  const a = words(verses[0]), z = words(verses[verses.length-1]);
  const shared = [...a].filter(w=>z.has(w));
  const res = { type: 'linear', items: [], note: '' };
  if(shared.length){ res.type = 'inclusio'; res.note = `Câu đầu và câu cuối cùng có: “${shared.slice(0,4).join('”, “')}” – có thể là khung bao (inclusio). Gợi ý tự động, cần kiểm chứng.`; res.items = [{ label:'A', text: verses[0].flat.slice(0,90), range: vref(verses[0]) }, { label:'A′', text: verses[verses.length-1].flat.slice(0,90), range: vref(verses[verses.length-1]) }]; }
  // thử đối xứng giữa các đơn vị
  if(outline && outline.length >= 4){
    res.note += (res.note?' ':'') + 'Hãy thử so các đơn vị đầu–cuối để tìm cấu trúc đảo ngược (chiasm).';
  }
  if(res.type==='linear' && outline && outline.length){ res.items = outline.slice(0,9).map((o,i)=>({ label: o.label || String(i+1), range:o.range, text:o.summary||'', level:0 })); }
  return res;
}
})();
