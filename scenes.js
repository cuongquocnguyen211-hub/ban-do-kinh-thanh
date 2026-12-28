/* =====================================================================
   CHIA CẢNH TƯỜNG THUẬT THEO 7 DẤU HIỆU (Dramatic Art)
   bối cảnh · nhân vật · người tham gia · hành động · tình huống · đối thoại · dấu hiệu ngôn ngữ
   Nền học thuật:
   - Bar-Efrat, Narrative Art in the Bible, ch.3: cảnh được xác định bởi các nhân vật tham gia;
     “khi tất cả hoặc một số nhân vật thay đổi, một cảnh mới bắt đầu” (khoảng tr. 96–97);
     cốt truyện thường đi lên cao trào rồi đi xuống (tr. 94–95); phần mở đầu (exposition, tr. 111–112).
   - Bar-Efrat ch.4: cảnh là một sự kiện ở thời điểm và nơi chốn xác định; các đoạn tóm lược
     nối các cảnh với nhau (tr. 149–154).
   - Powell, “Narrative Criticism”: sự kiện, nhân vật, bối cảnh; xung đột là động lực của cốt truyện.
   - Sơ đồ “Cấu trúc thể loại văn chương”: bối cảnh → biến cố khởi phát → phức tạp hóa → cao trào
     → giải quyết → kết quả → kết thúc.
   Nguyên tắc: chia cảnh từ bản văn trước, rồi mới vẽ đường cong. Không chia theo số câu.
   ===================================================================== */
(function(){
const low = s => String(s||'').toLowerCase();
const uniq = a => [...new Set(a)];
const vref = v => (v.c ? v.c+':' : '') + v.n;
const vrange = (a,b) => !a ? '' : (a===b || !b) ? vref(a) : (a.c===b.c ? `${vref(a)}-${b.n}` : `${vref(a)}–${vref(b)}`);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const en0 = q => /^(?:the|all)/i.test(q);
const isEN = verses => !/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(verses.map(v=>v.flat).join(' '));

/* ---------- từ vựng ---------- */
const VI = {
  // nhóm người (người tham gia); thứ tự: cụm dài trước
  groups: ['thầy tế lễ thượng phẩm','thầy tế lễ cả','thầy tế lễ','thầy thông giáo','thầy bác sĩ','người pha-ri-si','người sa-đu-sê','người hê-rốt','các trưởng lão','trưởng lão','môn đồ','sứ đồ','đoàn dân','dân chúng','dân sự','cả thành','quân lính','lính','thiên sứ','con trẻ','hài nhi','người đàn bà','người đờn bà','đàn bà','đờn bà','đờn ông','người nữ','người nam','tôi tớ','đầy tớ','kẻ chăn chiên','người chăn chiên','con rắn','người bịnh','kẻ phung','người mù','người què','thầy đội','quan tổng đốc','quan án','quan','người làm ruộng','người con','người em','người anh','con út','con cả','con trai','con gái','anh em','người cha','người mẹ','kẻ trộm','người thâu thuế','tội nhân','dân y-sơ-ra-ên','dân phi-li-tin','người phi-li-tin','người ai-cập','người ma-đi-an','người am-môn','người mô-áp'],
  // danh xưng có thể đi kèm tên riêng: “vua Hê-rốt” → sau này “vua” = Hê-rốt
  titles: ['vua','hoàng hậu','quan','tiên tri','thầy tế lễ','thầy đội','quan tổng đốc'],
  quant: /^(?:mấy|các|những|một|hai|ba|bốn|năm|bảy|mười|mười hai|cả|hết thảy|mọi)\s+/,
  strong: [/^(?:khi|lúc|đang khi|sau khi|vừa khi|bấy giờ|lúc ấy|khi ấy|kế đó|sau đó|sau các việc|đoạn|xảy có|xảy ra|đến ngày|ngày sau|sáng|chiều|ban đêm|đêm ấy|trong lúc|trong ngày|cách|qua \S+ ngày|(?:sáu|tám|ba|hai|bảy|mấy|mười|bốn|năm|một)\s+ngày)/i, /^(?:vả|vả lại|nhưng|song)\s*,?\s*(?:khi|lúc|sau khi|bấy giờ|có)/i],
  perceive: /^(?:nghe|thấy|vừa nghe|vừa thấy)(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))/iu,
  weak: /^(?:rồi|đoạn|kế|vậy|vả|vả lại|nầy|kìa|thình lình|bỗng)(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))/iu,
  cont: /^(?:\S+(?:\s\S+){0,3}\s)?(?:bèn|liền|cũng|lại)\s/i,
  contStart: /^(?:mà|và|cũng|lại|rồi lại)\s/i,
  answer: /^(?:tâu|đáp|thưa|trả lời|người đáp|họ đáp|họ thưa|ngài đáp|ngài phán)\s*(?:rằng)?\s*[:,]?/i,
  done: /^[^,.;]{0,60}(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))(?:xong|rồi)\s*[,;]/iu,
  motion: /(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))(đi|đến|lên|xuống|vào|ra|trở về|trở lại|về|qua|chạy|theo|dời|lánh)(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))/iu,
  speechOpen: /(?:rằng\s*:|như vầy\s*:|:\s*$|(?:nói|phán|hỏi|đáp|thưa|tâu|dặn|truyền|kêu|bảo)[^:.]{0,40}:)/i,
  speechVerb: /(?:^|\s)(nói|phán|hỏi|tra hỏi|đáp|thưa|tâu|dặn|truyền|kêu|la|bảo|mách bảo|cầu nguyện|hát)(?=[\s,:]|$)/i,
  pron2: /(?:^|\s)(?:ta|ngươi|các ngươi|chúng ta|chúng tôi|tôi|mầy|bay|hỡi)(?=[\s,.;:!?]|$)/i,
  vocative: /^(?:hỡi|ôi|lạy|thưa|kìa|nầy)(?:(?<=\p{L})(?!\p{L})|(?<!\p{L})(?=\p{L}))/iu,
  time: /(giấc chiêm bao|chiêm bao|ban đêm|ban ngày|sáng sớm|ban mai|buổi chiều|chiều tối|ngày sa-bát|ngày sau|sáng mai|bữa sau|qua \S+ ngày|\S+ ngày sau|đêm ấy|ngày ấy|năm thứ|tháng thứ|lúc ấy)/i,
  placeWords: ['nhà','đền thờ','nhà hội','núi','đồng vắng','bờ biển','biển','thuyền','vườn','đồng ruộng','ngoài đồng','cửa thành','giếng','hang','sông','đường','chuồng','lều','trại','cung điện','sân','tòa án','mồ','phần mộ'],
  placePrep: /(?:^|\s)(?:tại|ở|đến|vào|lên|xuống|từ|qua|khỏi|nơi|thành|xứ|miền|núi|biển|sông|đất|nước|hạt|dân|đường)\s+(\p{Lu}\p{Ll}*(?:-\p{Ll}+)*)/gu,
  emo: [['bối rối','bối rối'],['sợ','sợ hãi'],['kinh hãi','kinh hãi'],['run','run sợ'],['giận','giận dữ'],['tức giận','tức giận'],['mừng','vui mừng'],['vui','vui mừng'],['khóc','đau buồn'],['buồn','buồn rầu'],['lấy làm lạ','kinh ngạc'],['kinh ngạc','kinh ngạc'],['kín nhiệm','bí mật'],['lén','bí mật'],['lừa','lừa dối'],['ganh','ganh ghét'],['ghét','ganh ghét'],['giết','đe dọa sự sống'],['chết','sự chết'],['tranh cạnh','tranh chấp'],['cãi','tranh chấp'],['cám dỗ','cám dỗ'],['thờ lạy','thờ phượng'],['sấp mình','thờ phượng']],
  intense: ['nầy','kìa','thình lình','bỗng','sấp mình','sấp mặt','thờ lạy','kêu lớn','la lớn','giết','chết','sống lại','chữa lành','hết bịnh','khóc','mừng rỡ','kinh hãi','sợ','vinh hiển','sáng rực','tiếng từ','thiên sứ','mở mắt','đứng dậy'],
  stopTitle: /^(?:rằng|mà|và|thì|khi|đặng|vì|nên|cùng|với|của|là|đều|bèn|liền|cũng|đã|sẽ|chăng|ấy|đó)$/i,
  verbs: ['sấp mình xuống','sấp mình','thờ lạy','dâng','bày','đến','đi','vào','ra','lên','xuống','trở về','trở lại','hỏi','tra hỏi','hỏi kỹ càng','nhóm','vời','sai','dặn','tâu','đáp','thưa','nói','phán','kêu','thấy','nghe','nghe tin','mừng rỡ','bối rối','sợ','giận','khóc','chạy','theo','bắt','giết','đánh','chữa lành','sờ','cầm','rờ','cầu nguyện','ăn','uống','ngồi','đứng','nằm','dựng','lấy','đem','dẫn','gọi','vâng','tin','chối','bán','mua','trốn','lánh','chịu','mách bảo','đuổi','ném','xé','ôm','hôn','mặc','cởi','rửa','tắm','dâng của lễ','lập','ban','chúc phước','rủa','biến hóa','hiện ra','sáng rực','ngủ','thức dậy','chờ dậy','trốn qua'],
  react: ['thờ lạy','sấp mình','dâng','mừng rỡ','vui mừng','bối rối','sợ','giận','tức giận','khóc','tìm','tìm kiếm','hỏi','tra hỏi','vâng','tin','chối','ghét','lừa','giết','mưu','trả lời','tâu','vời','sai','dặn','theo','chạy trốn','trốn','nhạo','ngợi khen','cầu nguyện','đi đường khác','mách bảo','đến','dâng của lễ','chối','bán']
};
const EN = {
  groups: ['wise men','chief priests','scribes','pharisees','sadducees','elders','disciples','apostles','multitude','people','soldiers','angel','young child','woman','women','servants','servant','shepherds','serpent','brethren','sons','daughters','publicans','sinners'],
  titles: ['king','queen','priest','prophet','governor','captain'],
  quant: /^(?:the|a|an|his|her|their|all the|certain)\s+/i,
  strong: [/^(?:(?:and\s+)?(?:when|after|now when|and it came to pass|it came to pass|in those days|on the|the next day|in the morning|at evening|then when|after these things|and after)\b)/i],
  perceive: /^(?:(?:and\s+)?when\s+\S+\s+(?:had\s+)?(?:heard|saw|seen))/i,
  weak: /^(?:then|so|and behold|behold|now|lo)\b/i,
  cont: /^(?:and\s+)?(?:he|she|they)\s/i,
  contStart: /^(?:and\s+(?:he|she|they)\s+said)/i,
  answer: /^(?:and\s+)?(?:they|he|she|jesus)?\s*(?:answered|said unto him|said unto her|said unto them)/i,
  done: /^[^,.;]{0,60}\bwhen\s+\S+\s+had\b/i,
  motion: /\b(went|came|departed|entered|returned|arose|fled|followed|passed)\b/i,
  speechOpen: /(?:saying,|said,|said unto \S+,|answered,|:\s*$)/i,
  speechVerb: /(said|saith|answered|asked|commanded|cried|warned|spake|demanded)/i,
  pron2: /(?:^|\s)(?:I|we|ye|thou|thee|you|me|us|my)(?=[\s,.;:!?]|$)/,
  vocative: /^(?:o\b|lord,|behold)/i,
  time: /(in a dream|by night|in the morning|at evening|on the sabbath|the next day|after \S+ days|that night|that day)/i,
  placeWords: ['house','temple','synagogue','mountain','wilderness','sea','ship','garden','field','gate','well','cave','river','way','tent','palace','court','tomb','sepulchre'],
  placePrep: /(?:^|\s)(?:in|at|to|into|unto|from|out of|of)\s+([A-Z][a-z]+)/g,
  emo: [['troubled','troubled'],['afraid','afraid'],['feared','afraid'],['wroth','angry'],['angry','angry'],['rejoiced','joy'],['joy','joy'],['wept','grief'],['marvelled','amazement'],['privily','secrecy'],['mocked','deceived'],['slay','threat of death'],['kill','threat of death'],['worshipped','worship']],
  intense: ['behold','lo','fell down','worshipped','loud voice','slew','dead','died','arose','healed','wept','exceeding','afraid','glory','angel','voice'],
  stopTitle: /^(?:saying|that|and|the|of|to|unto|him|them|her|was|were|had|he|they|she)$/i,
  verbs: ['fell down','worshipped','presented','came','went','entered','departed','returned','asked','demanded','gathered','called','sent','said','answered','saw','heard','rejoiced','troubled','feared','wept','ran','followed','took','slew','smote','healed','touched','prayed','ate','sat','stood','arose','fled','warned','dreamed','commanded','brought','led','believed','denied','sold','bought'],
  react: ['worshipped','fell down','presented','rejoiced','troubled','afraid','feared','wroth','wept','sought','asked','demanded','obeyed','believed','denied','hated','mocked','slew','called','sent','followed','fled','praised','prayed','departed']
};

/* ---------- tách lời nói khỏi lời kể ---------- */
function narrationOf(verses, L, parable, actorStart){
  let open = false;
  const res = verses.map((v, i) => {
    let t = v.flat.replace(/[“”"]/g, '');
    if(parable && i === 0){ const m0 = t.match(L.speechOpen); if(m0){ const k = t.indexOf(m0[0]) + m0[0].length; return { v, narr: t.slice(k), speech: '', inSpeech: false, frame: t.slice(0, k) }; } }
    if(parable) { return { v, narr: t, speech: '', inSpeech: false, parable: true, _open: L.speechOpen.test(t) }; }
    const startsNarr = L.answer.test(t) || L.strong.some(r=>r.test(t)) || L.perceive.test(t);
    // câu nằm trọn (hoặc mở đầu) trong lời nói đang tiếp diễn (vd. Mat 2:6 trích Mi-chê)
    if(open && !startsNarr && !L.speechVerb.test(t.slice(0, 40)) && !(actorStart && actorStart(t))){
      const head = t.split(/\s+/).slice(0,10).join(' ');
      if(L.vocative.test(t) || L.pron2.test(head) || /^(?:con người|vì|nhưng|song|và|sẽ|\S+ sẽ|ai|hãy|chớ|phải)(?=[\s,]|$)/i.test(t) || /(?:^|\s)(?:là|phải|sẽ|hãy|chớ|đừng)\s/i.test(head.split(/\s+/).slice(0,5).join(' '))){
        const dot = t.search(/[.!?]\s+\p{Lu}/u);
        if(dot > 0 && /(?:^|\s)(?:bèn|liền|đều|đi|đến|thưa|nói|hỏi)(?=[\s,.]|$)/.test(t.slice(dot))){ const rest = t.slice(dot + 1).trim(); const m = rest.match(L.speechOpen); open = !!m; return { v, narr: m ? rest.slice(0, rest.indexOf(m[0]) + m[0].length) : rest, speech: t.slice(0, dot + 1) + (m ? rest.slice(rest.indexOf(m[0]) + m[0].length) : ''), inSpeech: false }; }
        return { v, narr: '', speech: t, inSpeech: true };
      }
    }
    const m = t.match(L.speechOpen);
    let narr = t, speech = '';
    if(m){ const k = t.indexOf(m[0]) + m[0].length; narr = t.slice(0, k); speech = t.slice(k); open = true; }
    else open = false;
    return { v, narr, speech, inSpeech: false };
  });
  return res;
}
// truyện kể nằm trong lời nói (ẩn dụ, vd. Lu 15:11-32; II Sa 12:1-4): phân tích câu chuyện bên trong
function isParable(verses, L){
  const t0 = verses[0] ? verses[0].flat : '';
  const m = t0.match(L.speechOpen); if(!m) return false;
  const inner = t0.slice(t0.indexOf(m[0]) + m[0].length) + ' ' + verses.slice(1, 4).map(v=>v.flat).join(' ');
  return /(?:^|\s)(?:có một người|một người kia|một người|trong một thành kia|có hai người|a certain man|there was a)/i.test(inner.slice(0, 120));
}

/* ---------- địa danh từ nguyên ngữ (STEP Bible: loại L) ---------- */
function placeSet(verses, ref){
  const S = new Set();
  const A = BD._A; const bi = A && ref ? A.bookIndex(ref) : -1;
  if(bi >= 0 && window.ORIGV && window.ORIGLEX) verses.forEach(v => (window.ORIGV[`${bi}.${v.c||ref.c1}.${v.n}`]||'').split(' ').forEach(sid => {
    const L = window.ORIGLEX[sid]; if(!L || !/^N:/.test(L[5]||'') || !/L|G/.test((L[5]||'').split('-').pop())) return;
    (String(L[8]||'').match(/\S+(?:-\S+)+|\S+/g)||[]).forEach(w => { if(/-/.test(w)) S.add(low(w)); });
    if(L[2]) S.add(low(L[2]));
  }));
  return S;
}

/* ---------- nhân vật trong một câu (chỉ phần lời kể) ---------- */
function actorsIn(text, ctx){
  const t = ' ' + text + ' ', tl = low(t), out = [];
  const take = (key, display, pos, len, kind) => { if(!out.some(o => pos >= o.pos && pos < o.pos + o.len)) out.push({ key, display, pos, len, kind }); };
  // danh xưng thần thượng
  (ctx.divine).forEach(([p, name]) => { let i = -1; while((i = t.indexOf(p, i+1)) >= 0) take(name, name, i, p.length, 'divine'); });
  // tên riêng (không phải địa danh)
  ctx.names.forEach(n => { let i = -1; while((i = t.indexOf(n, i+1)) >= 0){ const pre = low(t.slice(Math.max(0,i-8), i)); if(/(?:thành|xứ|đất|nước|miền|núi|sông|biển|tại|hạt|dân|in|at|of|to|unto)\s+$/.test(pre)) continue; take(n, ctx.display[n] || n, i, n.length, 'person'); } });
  // danh xưng có gắn tên: vua Hê-rốt → “vua” = Hê-rốt
  ctx.titles.forEach(ti => { const re = new RegExp(`(^|[^\\p{L}])(${ti})(?=[^\\p{L}-]|$)`, 'giu'); let m; while((m = re.exec(tl))){ const pos = m.index + m[1].length; const after = t.slice(pos + ti.length + 1, pos + ti.length + 30); const nm = ctx.names.find(n => after.startsWith(n)); if(nm){ ctx.titleOf[ti] = nm; ctx.display[nm] = cap(ti) + ' ' + nm; } else if(ctx.titleOf[ti]) take(ctx.titleOf[ti], ctx.display[ctx.titleOf[ti]] || ctx.titleOf[ti], pos, ti.length, 'person'); } });
  // nhóm người
  ctx.groups.forEach(g => { let i = -1; while((i = tl.indexOf(' ' + g, i+1)) >= 0){ const end = tl[i + g.length + 1]; if(end && /\p{L}/u.test(end)) continue;
    const pre = tl.slice(Math.max(0, i-14), i+1); const qm = pre.match(/(?:mấy|các|những|cả|the|all the)\s$/i);
    const key = ctx.groupKey(g); take(key, qm && !/^cả/i.test(qm[0]) ? (en0(qm[0]) ? cap(key) : 'Các ' + key) : cap(key), i + 1, g.length, 'group'); if(qm) ctx.lastHead[(qm[0].trim()+' '+g.split(' ')[0]).toLowerCase()] = key; } });
  // “mấy thầy”, “các thầy” trơn → nhóm “thầy …” được nói tới gần nhất
  Object.keys(ctx.lastHead).forEach(h => { let i = -1; while((i = tl.indexOf(' ' + h, i+1)) >= 0){ const nxt = tl.slice(i + h.length + 1, i + h.length + 14); if(ctx.groups.some(g => (h.split(' ').slice(1).join(' ') + nxt).startsWith(g))) continue; take(ctx.lastHead[h], /^(?:the|all)/i.test(h) ? cap(ctx.lastHead[h]) : 'Các ' + ctx.lastHead[h], i + 1, h.length, 'group'); } });
  return out.sort((a,b) => a.pos - b.pos);
}
// chủ thể của câu: nhân vật đứng đầu mệnh đề chính (không phải tân ngữ, không ở mệnh đề “khi …”)
function agentOf(text, acts, L, en){
  if(!acts.length) return null;
  const tl = low(text);
  let best = null, bs = -9;
  acts.forEach(a => {
    const before = tl.slice(0, a.pos - 1);
    const clause = before.split(/[,;.:]/).pop().trim();
    const clauseNo = before.split(/[,;.:]/).length - 1;
    let s;
    const lead = en ? /^(?:(?:and|then|now|when|so|but|behold|the|a|an|certain|all|there|came|king|governor)\s*)*$/i : /^(?:(?:khi|lúc|rồi|kế đó|bấy giờ|đoạn|vả|vả lại|nhưng|song|và|nên|thì|có|mấy|các|những|một|hai|ba|cả|hết thảy|nầy|kìa|vua|quan|hoàng hậu|tiên tri|thầy)\s*)*$/i;
    if(/(?:^|\s)có(?:\s+(?:mấy|các|những|một|hai|ba))?\s*$/.test(clause) || /there came\s*(?:the|a)?\s*$/i.test(clause)) s = 3;
    else if(lead.test(clause)) s = /^(?:khi|lúc|sau khi|when|after)\b/i.test(before.split(/[,;.:]/).pop().trim()) || (clauseNo === 0 && /^(?:khi|lúc|sau khi|when|after)\b/i.test(tl.trim())) ? 1 : 2;
    else s = 0;
    s -= clauseNo * 0.05;
    if(s > bs){ bs = s; best = a; }
  });
  return bs >= 1 ? best : null;
}

/* ---------- động từ trong lời kể → cụm hành động ---------- */
function actionPhrases(narr, L){
  const orig = ' ' + String(narr).replace(/[,;.:!?]/g, ' , ') + ' ';
  const tl = low(orig);
  const out = [];
  L.verbs.slice().sort((a,b)=>b.length-a.length).forEach(vb => { let i = -1; while((i = tl.indexOf(' ' + vb + ' ', i+1)) >= 0){ if(out.some(o => i >= o.pos && i < o.pos + o.len)) continue;
    if(/(?:đừng|chớ|chẳng|không|chưa|not|no)\s+$/.test(tl.slice(Math.max(0,i-8), i+1))) { out.push({ verb: vb, phrase: '', pos: i, len: vb.length + 1, neg: true }); continue; }
    if(vb === 'tin' && /nghe\s+$/.test(tl.slice(Math.max(0,i-6), i+1))) continue;
    if(/^(?:phán|nói|dặn|truyền|said|spake)$/.test(vb) && /(?:nghe|heard)\s+(?:\S+\s+){0,2}$/.test(tl.slice(Math.max(0,i-22), i+1))) continue;
    const rest = orig.slice(i + vb.length + 2).trim().split(/\s+/); const obj = [];
    for(const w of rest){ if(w === ',' || L.stopTitle.test(w) || obj.length >= 4) break; obj.push(w); }
    out.push({ verb: vb, phrase: (orig.slice(i+1, i+1+vb.length) + (obj.length ? ' ' + obj.join(' ') : '')).trim(), pos: i, len: vb.length + 1 }); } });
  for(let k = out.length - 1; k >= 0; k--) if(out[k].neg) out.splice(k, 1);
  return out.sort((a,b) => a.pos - b.pos);
}

/* ---------- chương trình chính ---------- */
BD._actorsIn = (t, ctx) => actorsIn(t, ctx);
BD.scenes7 = function(verses, chars, ref){
  const en = isEN(verses); const L = en ? EN : VI;
  const places = placeSet(verses, ref);
  const A = BD._A;
  const parable = isParable(verses, L);
  // từ điển tên
  const rawNames = (chars||[]).map(c => c.name).filter(n => /^\p{Lu}/u.test(n) && !/^(Chúa Jêsus|Đức|Tiếng|Giê-hô-va$)/.test(n));
  const placeLike = n => places.has(low(n)) || verses.some(v => new RegExp(`(?:thành|xứ|đất|nước|miền|núi|sông|biển|tại|hạt|dân)\\s+${n}`, 'u').test(v.flat));
  const names = rawNames.filter(n => !placeLike(n) && !L.groups.includes(low(n)) && !VI.titles.includes(low(n)) && !['Vua','Mẹ','Cha','Con','Tiên tri','Christ','Đấng Christ'].includes(n));
  const DIV = [['Giê-hô-va Đức Chúa Trời','Giê-hô-va Đức Chúa Trời'],['Đức Chúa Jêsus','Chúa Jêsus'],['Jêsus','Chúa Jêsus'],['Jesus','Jesus'],['Đức Giê-hô-va','Đức Giê-hô-va'],['Đức Chúa Trời','Đức Chúa Trời'],['Giê-hô-va','Đức Giê-hô-va'],['the LORD','the LORD'],['God','God'],['Đức Thánh Linh','Đức Thánh Linh'],['thiên sứ của Chúa','Thiên sứ của Chúa'],['tiếng từ trong mây','Tiếng từ trong mây'],['tiếng từ trời','Tiếng từ trời']];
  const ctx = { divine: DIV, names: names.sort((a,b)=>b.length-a.length), display: {}, titles: L.titles, titleOf: {}, groups: L.groups, lastHead: {},
    groupKey: g => g.replace(/^thầy tế lễ thượng phẩm$/,'thầy tế lễ cả') };
  const reE = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const actorRe = new RegExp('^(?:(?:vả|vả lại|nhưng|song|rồi|đoạn|bấy giờ|kế đó|and|then|but|now)[,\\s]+)?(?:(?:mấy|các|những|một|hai|ba|cả|vua|quan|the|a|an)\\s+)*(?:' + [...DIV.map(d=>d[0]), ...ctx.names, ...ctx.groups].map(reE).join('|') + ')(?=[\\s,]|$)', 'iu');
  const pronStart = en ? /^(?:and\s+)?(?:he|she|they)\s+(?!is\b|are\b)/i : /^(?:người|họ|ngài|nàng|hắn|chúng|ông|bà|kẻ)\s+(?!là(?=[\s,]|$)|ấy là)/i;
  BD._ctx = ctx;
  const N = narrationOf(verses, L, parable, t => { const m = t.match(actorRe); if(m && !/^\s*(?:là|ấy là|is|was)(?=[\s,]|$)/i.test(t.slice(m[0].length))) return true; return pronStart.test(t); });
  const allT = verses.map(v => v.flat).join(' ');
  const centralPre = DIV.map(([p, nm]) => [nm, allT.split(p).length - 1]).sort((a,b) => b[1]-a[1]).find(x => x[1] > 0);
  const PRON = en ? /^(?:(?:and|then|now|but|so|when)\s+)*(he|she|they)\b/i : /^(?:(?:khi|rồi|kế đó|bấy giờ|đoạn|vả|nhưng|song|và|nên|thì|đang khi)\s+)*(ngài|người|hắn|nàng|họ|chúng nó|ông|bà|ta)(?=[\s,]|$)/i;
  // --- đặc điểm từng câu
  const F = N.map((x, i) => {
    const t = x.v.flat.replace(/[“”"]/g, '').trim();
    const acts = x.inSpeech ? [] : actorsIn(x.narr, ctx);
    let ag = x.inSpeech ? null : agentOf(x.narr, acts, L, en);
    if(!ag && !x.inSpeech){ const lastClause = x.narr.split(/[,;]/).find(c => PRON.test(c.trim())); const pm = lastClause && lastClause.trim().match(PRON);
      if(pm && /^(?:ngài)$/i.test(pm[1]) && centralPre) ag = { key: centralPre[0], display: centralPre[0], pron: true }; }
    const tl = low(t), nl = low(x.narr);
    const pls = []; let m; L.placePrep.lastIndex = 0;
    while((m = L.placePrep.exec(x.narr))){ if(places.has(low(m[1])) || (!en && /^\p{Lu}/u.test(m[1]) && !ctx.names.includes(m[1]))) pls.push(m[1]); }
    L.placeWords.forEach(w => { if(new RegExp(`(?:^|\\s)(?:vào|đến|tại|ở|trên|trong|ra|khỏi|into|in|to|at|on)\\s+(?:\\S+\\s+)?${w}(?=[\\s,.;:]|$)`, 'iu').test(x.narr)) pls.push(w); });
    const tm = (x.narr.match(L.time) || [])[1] || '';
    const emos = L.emo.filter(([w]) => new RegExp(`(^|[^\\p{L}])${w}(?=[^\\p{L}]|$)`, 'iu').test(nl)).map(e => e[1]);
    const speaks = !x.inSpeech && L.speechVerb.test(x.narr) && !!x.speech.trim();
    const answer = L.answer.test(t);
    let mk = '', mkScore = 0;
    if(x.inSpeech){ mk = 'lời nói còn tiếp diễn'; mkScore = -8; }
    else if(answer){ mk = 'lời đáp nối tiếp'; mkScore = -3.5; }
    else if(L.strong.some(r => r.test(t))){ mk = 'trạng ngữ chuyển cảnh'; mkScore = 3; }
    else if(L.perceive.test(t)){ mk = 'động từ cảm nhận mở phản ứng mới'; mkScore = 2; }
    else if(L.contStart.test(t)){ mk = 'liên từ nối tiếp'; mkScore = -2; }
    else if(L.weak.test(t)){ mk = 'từ nối chuyển tiếp'; mkScore = 1; }
    if(!x.inSpeech && !answer && L.done.test(t)){ mkScore += 1.5; mk = mk || 'hành động trước đã xong'; }
    if(!x.inSpeech && !answer && L.cont.test(t) && mkScore < 3){ mkScore -= 1.5; mk = mk || 'trợ từ nối tiếp (bèn / liền)'; }
    const intense = L.intense.filter(w => tl.includes(w)).length + (t.match(/!/g)||[]).length * .3;
    return { i, x, t, acts, agent: ag ? ag.key : null, agentDisp: ag ? ag.display : null, cast: uniq(acts.map(a => a.key)), places: uniq(pls), time: tm, emos: uniq(emos), speaks, answer, mk, mkScore, motion: L.motion.test(x.narr.split(/[,;]/)[0]), intense, words: uniq(t.split(/\s+/).map(w=>low(w).replace(/[^\p{L}-]/gu,'')).filter(w=>w.length>1)) };
  });
  // chủ thể ngầm: tiếp nối chủ thể trước (lời đáp: người được hỏi)
  const kindOf = {}; F.forEach(f => f.acts.forEach(a => { kindOf[a.key] = a.kind; }));
  for(let i = 0; i < F.length; i++){
    const f = F[i], p = F[i-1];
    if(!f.agent && p){
      if(f.answer){ const obj = p.acts.find(a => a.key !== p.agent); f.agent = obj ? obj.key : p.agent; f.agentDisp = obj ? obj.display : p.agentDisp; f.implicit = true; }
      else {
        const pm = (f.x.narr || '').trim().match(PRON); const pl = pm && /^(?:họ|chúng nó|they)$/i.test(pm[1]); const sg = pm && !pl;
        let src = null;
        if(pl){ for(let j = i-1; j >= 0 && j >= i-10 && !src; j--){ const g = F[j].acts.filter(a => a.kind === 'group'); if(g.length){ const gg = g[g.length-1]; src = { agent: gg.key, agentDisp: gg.display }; } } }
        if(sg){ for(let j = i-1; j >= 0 && j >= i-10; j--){ const kind = kindOf[F[j].agent] || ''; if(F[j].agent && ((pl && kind === 'group') || (sg && kind !== 'group'))){ src = F[j]; break; } } }
        src = src || p; f.agent = src.agent; f.agentDisp = src.agentDisp; f.implicit = true; }
    }
    if(f.x.inSpeech && p){ f.cast = p.cast.slice(); }
    if(!f.cast.length && p) f.cast = p.cast.slice();
    if(f.agent && !f.cast.includes(f.agent)) f.cast.unshift(f.agent);
  }
  // lời đáp có tên người nói ở đầu câu (“Người đờn bà thưa rằng”) cũng là đối thoại tiếp diễn
  F.forEach(f => { if(!f.answer && !f.x.inSpeech && /^[^,.;:]{0,40}?(?:thưa|đáp|tâu|trả lời|answered)(?=[\s,:]|$)/i.test(f.t) && f.speaks) f.answerNamed = true; });
  // --- điểm ranh giới: đọc tuần tự, so câu mới với CẢNH ĐANG DIỄN RA (Bar-Efrat: cảnh = nhóm nhân vật đang hoạt động)
  const scoreAt = (i, sc) => {
    const f = F[i], p = F[i-1];
    const sig = []; let s = f.mkScore;
    if(f.mk) sig.push(['ngôn ngữ', f.mk]);
    const nextCast = uniq([...(f.cast||[]), ...((F[i+1] && F[i+1].cast) || []), ...((F[i+2] && F[i+2].cast) || [])]);
    const enter = (f.cast||[]).filter(k => !sc.seen.has(k));
    const exit = [...sc.active].filter(k => !nextCast.includes(k));
    const dlgCont = f.answer || f.answerNamed || f.x.inSpeech;
    const repl = enter.length && exit.length;
    if(repl){ s += 3.5; sig.push(['người tham gia', `vào: ${enter.join(', ')} · ra: ${exit.join(', ')}`]); if(f.mkScore < 0 && !f.x.inSpeech && !f.answer) s -= f.mkScore; }
    else if(enter.length){ s += 1; sig.push(['người tham gia', `xuất hiện: ${enter.join(', ')}`]); }
    if(f.agent && p.agent && f.agent !== p.agent && !dlgCont && !p.answer && !p.answerNamed){
      const w = sc.active.has(f.agent) ? 1.5 : 2; s += w; sig.push(['nhân vật', `chủ thể đổi: ${f.agentDisp}`]); }
    const newPl = f.places.filter(x => !sc.places.has(x));
    if(newPl.length && !f.x.inSpeech){ s += 1.5; sig.push(['bối cảnh', `nơi chốn: ${newPl.join(', ')}`]); }
    if(f.time && !sc.times.has(f.time)){ s += 2; sig.push(['bối cảnh', `thời gian: ${f.time}`]); }
    if(f.speaks && !p.speaks && !p.x.inSpeech && !dlgCont){ s += .5; sig.push(['đối thoại', 'lời nói mới bắt đầu']); }
    if(!f.speaks && !f.x.inSpeech && (p.speaks || p.x.inSpeech) && !f.answer){ s += .5; sig.push(['đối thoại', 'từ đối thoại sang hành động']); }
    const ev = !f.x.inSpeech && f.x.narr.match(en ? /(?:there (?:arose|came|was) (?:a )?(?:great )?(storm|famine|earthquake|wind|tempest))/i : /(?:^|[,\s])có\s+(?:một\s+)?(?:cơn|trận|sự|nạn)\s+(\S+(?:\s\S+)?)/i);
    if(ev){ s += 2; sig.push(['tình huống', `sự kiện mới: ${ev[1]}`]); }
    const newEmo = f.emos.filter(e => !p.emos.includes(e));
    if(newEmo.length){ s += .5; sig.push(['tình huống', newEmo.join(', ')]); }
    if(f.motion && !p.motion && !f.x.inSpeech){ s += .5; sig.push(['hành động', 'di chuyển']); }
    return { score: s, sig, enter, exit };
  };
  const activeOf = f => [f.agent, ...(f.speaks || f.answer || f.answerNamed ? (f.cast||[]).slice(0,2) : [])].filter(Boolean);
  const runSeq = T => {
    const B = [{ score: 99, sig: [], enter: [], exit: [] }]; const cuts = [];
    const fresh = f => ({ seen: new Set(f.cast||[]), active: new Set(activeOf(f)), places: new Set(f.places), times: new Set([f.time].filter(Boolean)) });
    let sc = fresh(F[0]);
    for(let i = 1; i < F.length; i++){
      const r = scoreAt(i, sc); B[i] = r;
      if(r.score >= T){ cuts.push(i); sc = fresh(F[i]); }
      else { const f = F[i]; (f.cast||[]).forEach(k => sc.seen.add(k)); activeOf(f).forEach(k => sc.active.add(k)); f.places.forEach(x => sc.places.add(x)); if(f.time) sc.times.add(f.time); }
    }
    return { B, cuts };
  };
  let T = 4, R = runSeq(T);
  while(R.cuts.length > 11 && T < 12){ T += 0.5; R = runSeq(T); }
  const B = R.B; let cuts = R.cuts;
  const segsOf = cs => { const out = []; let st = 0; cs.forEach(c => { out.push([st, c-1]); st = c; }); out.push([st, F.length-1]); return out; };
  let segs = segsOf(cuts);
  // đoạn chuyển tiếp (tóm lược, di chuyển, không đối thoại, cùng chủ thể với cảnh sau) gắn vào cảnh nó dẫn tới (Bar-Efrat ch.4)
  const merged = [];
  for(let k = 0; k < segs.length; k++){
    const [a,b] = segs[k], nx = segs[k+1];
    const vsF = F.slice(a, b+1);
    const noDlg = vsF.every(f => !f.speaks && !f.x.inSpeech);
    const travel = vsF.some(f => f.motion) || vsF.some(f => /(thấy|nghe|saw|heard)/i.test(f.x.narr));
    if(nx && k > 0 && b - a <= 1 && noDlg && travel && F[nx[0]].agent && F[nx[0]].agent === F[b].agent && !B[nx[0]].exit.length && !F[nx[0]].time){
      segs[k+1] = [a, nx[1]]; B[nx[0]].mergedTransition = true; continue; }
    merged.push(segs[k]);
  }
  segs = merged;
  // cảnh một câu ở giữa: chỉ giữ khi cả hai ranh giới đều mạnh
  for(let guard = 0; guard < 20; guard++){
    const k = segs.findIndex(([a,b], k) => a === b && k > 0 && k < segs.length - 1 && !(B[a].score >= 6 && B[segs[k+1][0]].score >= 6));
    if(k < 0) break;
    const left = B[segs[k][0]].score, right = B[segs[k+1][0]].score;
    if(left <= right){ segs[k-1] = [segs[k-1][0], segs[k][1]]; } else { segs[k+1] = [segs[k][0], segs[k+1][1]]; }
    segs.splice(k, 1);
  }
  // cảnh một câu ở đầu (không phải mở đầu/exposition có ranh giới mạnh) gộp vào sau
  if(segs.length > 2 && segs[0][0] === segs[0][1] && B[segs[1][0]].score < 6){ segs[1] = [0, segs[1][1]]; segs.shift(); }
  if(segs.length > 2){ const z = segs.length - 1; if(segs[z][0] === segs[z][1] && B[segs[z][0]].score < 5){ segs[z-1] = [segs[z-1][0], segs[z][1]]; segs.pop(); } }

  // cảnh quá dài: tách tại ranh giới nội bộ mạnh nhất (vẫn phải có dấu hiệu văn bản, điểm ≥ 2)
  const maxLen = Math.max(5, Math.ceil(F.length / 4));
  for(let guard = 0; guard < 12; guard++){
    const k = segs.findIndex(([a,b]) => b - a + 1 > maxLen); if(k < 0) break;
    const [a,b] = segs[k]; let bi = -1, bs = 1.49;
    for(let i = a + 2; i <= b - 1; i++){ if(B[i].score > bs && B[i].sig.some(x => /người tham gia|bối cảnh|nhân vật|tình huống/.test(x[0]))){ bs = B[i].score; bi = i; } }
    if(bi < 0) break;
    segs.splice(k, 1, [a, bi-1], [bi, b]);
  }
  // --- mô tả từng cảnh bằng 7 dấu hiệu
  const all = n => n.map(x => x).join(', ');
  const centralKey = (() => { const c = {}; F.forEach(f => f.acts.forEach(a => { if(a.kind === 'divine') c[a.key] = (c[a.key]||0) + 1; })); return Object.keys(c).sort((a,b)=>c[b]-c[a])[0] || ''; })();
  const scenes = segs.map(([a,b], k) => {
    const fs = F.slice(a, b+1), vs = verses.slice(a, b+1);
    const casts = {}; fs.forEach(f => f.acts.forEach(x => { casts[x.key] = casts[x.key] || { key: x.key, display: x.display, kind: x.kind, n: 0 }; casts[x.key].n++; if(x.display.length > casts[x.key].display.length) casts[x.key].display = x.display; }));
    fs.forEach(f => { if(f.agent && !casts[f.agent]) casts[f.agent] = { key: f.agent, display: f.agentDisp || f.agent, kind: 'implied', n: 1 }; });
    const ag = {}; fs.forEach(f => { if(f.agent) ag[f.agent] = (ag[f.agent]||0) + (f.implicit ? .6 : 1); });
    const agent = Object.keys(ag).sort((x,y)=>(ag[y]-ag[x]) || ((y===centralKey)-(x===centralKey)))[0] || '';
    const agentDisp = (casts[agent] && casts[agent].display) || agent;
    const people = Object.values(casts).filter(c => c.kind !== 'group').map(c => c.display);
    const groups = Object.values(casts).filter(c => c.kind === 'group').map(c => c.display);
    const narr = fs.map(f => f.x.narr).join(' ');
    const acts = actionPhrases(narr, L);
    const agActs = actionPhrases(fs.filter(f => !agent || f.agent === agent).map(f => f.x.narr).join(' , '), L);
    const actW = x => (L.react.some(r => x.verb.startsWith(r)) ? 2 : 1) + (L.intense.some(w => x.phrase.includes(w)) ? 1 : 0) - (/^(?:nói|phán|thưa|đáp|tâu|said|answered)$/.test(x.verb) ? 1.2 : 0);
    const seenV = new Set(); const keyActs = agActs.map((x,i) => ({ ...x, w: actW(x) - i*.01 })).sort((x,y)=>y.w-x.w).filter(x => { const k = x.verb.split(' ')[0]; if(seenV.has(k) || x.verb === 'nghe' || x.verb === 'heard' || [...seenV].some(p => p.length > 3 && (x.phrase.includes(p) || p.includes(x.phrase)))) return false; seenV.add(k); seenV.add(x.phrase); return true; }).slice(0,3).sort((x,y)=>x.pos-y.pos);
    const verbsList = uniq(acts.map(x => x.verb)).slice(0, 6);
    const pl = uniq(fs.flatMap(f => f.places)); const tms = uniq(fs.map(f => f.time).filter(Boolean));
    const setting = [pl.length ? pl.join(', ') : '', tms.join(', ')].filter(Boolean).join(' · ') || (k === 0 ? (en ? 'not stated' : 'không nêu rõ') : (en ? 'continues the previous setting' : 'tiếp nối bối cảnh trước'));
    // đối thoại
    const D = [];
    fs.forEach((f, j) => { if(f.speaks){ const vb = (f.x.narr.match(L.speechVerb)||[])[1] || ''; const who = f.agentDisp || ''; const to = f.acts.find(x => x.key !== f.agent); D.push(`${who} ${low(vb)}${to ? (en ? ' ' : ' ') + to.display : ''}`.trim()); }
      else if(f.answer){ D.push(`${f.agentDisp || ''} ${en ? 'answer' : 'trả lời'}`.trim()); } });
    const dialogue = D.length ? uniq(D).join('; ') : (en ? 'No recorded dialogue' : 'Không có đối thoại được ghi lại');
    const emos = uniq(fs.flatMap(f => f.emos));
    const first = fs[0].t;
    const opener = first.split(/\s+/).slice(0, 5).join(' ').replace(/[,;:]$/, '');
    const lang = `“${opener}…”` + (fs[0].mk && k > 0 ? ` (${fs[0].mk})` : '');
    // tên cảnh = chủ thể + hành động / sự kiện
    let title = cap(agentDisp || '') + (keyActs.length ? ' ' + keyActs.map(x => x.phrase.replace(new RegExp('\\s+' + (agentDisp||'#').replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '.*$', 'i'), '')).join(', ') : '');
    if(!agentDisp && !keyActs.length) title = first.split(/[,;:.]/)[0];
    title = cap(title.trim()); if(title.length > 70) title = title.slice(0, 68).replace(/\s+\S*$/, '') + '…';
    const intensity = fs.reduce((s,f)=>s+f.intense, 0) / fs.length + fs.reduce((s,f)=>s+f.emos.length*.4, 0) / fs.length;
    return { n: k+1, a, b, range: vrange(vs[0], vs[vs.length-1]), title, event: fs.map(f=>f.t).join(' ').slice(0, 200), characters: uniq(people.concat(groups)), agent, agentDisp,
      markers: { setting, characters: people.join(', ') || (en ? '(implied)' : '(ngầm hiểu)'), participants: groups.join(', ') || (people.length > 1 ? people.slice(0,3).join(', ') : agentDisp), actions: verbsList.join(', '), situation: emos.length ? emos.join(', ') : '', dialogue, language: lang },
      boundary: k === 0 ? null : { score: Math.round(B[a].score*10)/10, signals: B[a].sig }, transition: B[a] && false, place: pl.join(', '), time: tms.join(', '), intensity, emotion: emos.slice(0,2).map(cap).join(', '), narr, fs };
  });

  // --- cao trào: cảnh đạt mục tiêu được nêu ở đầu (lời nói/mục đích của cảnh 1) + cường độ (Bar-Efrat ch.3)
  const n = scenes.length;
  const STOPG = /^(?:làm|đi|đến|có|được|ra|vào|nàng|hai|ba|đây|đó|kia|đặng|để|hầu|cho|ngài|người|họ|chúng|ta|tôi|mình|nó|các|những|một|là|của|và|mà|thì|đã|sẽ|với|cùng|trong|ngoài|nầy|này|ấy|đó|rằng|đức|chúa|trời|the|to|and|him|his|her|them|that|this|of|in|unto|for|be|was|were)$/i;
  const noPurpose = t => t.replace(/(?:đặng|để|hầu cho|in order to)\s+[^,.;?!]{0,40}/gi, ' ');
  const goalWords = (() => {
    const f0 = scenes[0].fs; const txt = low(f0.map(f => f.x.speech + ' ' + f.x.narr).join(' '));
    const m = txt.match(/(?:đặng|để|hầu cho|in order to)\s+([^,.;?!]{3,40})/g) || [];
    return uniq(m.join(' ').split(/\s+/).map(w => w.replace(/[^\p{L}-]/gu, '')).filter(w => w.length > 2 && !STOPG.test(w)));
  })();
  let ci = 0, why = '';
  // mục tiêu “thử” (Sáng 22:1): ý định của cuộc thử được bày tỏ khi Đức Chúa Trời phán “bây giờ ta biết” (Chisholm, Interpreting the Historical Books, bàn về Sáng 22:1, 12; Bar-Efrat tr. 55: lời Đức Chúa Trời nhận định nhân vật có giá trị tuyệt đối)
  const testGoal = /(^|[^\p{L}])(thử|tempt|prove)(?=[^\p{L}]|$)/iu.test(low(scenes[0].fs.map(f => f.t).join(' ')));
  const TESTOK = /(bây giờ ta biết|ta biết rằng ngươi|now I know)/i;
  // điểm chuyển (D.A.M.: Turning Point / Outcome shift): Đức Chúa Trời hoặc Chúa Jêsus hành động và tình thế đổi chiều
  const OUTC = /(bèn dứt|yên lặng|lặng như tờ|được lành|lành bịnh|liền sạch|ceased|great calm|was healed|made whole|was cleansed)/i;
  if(n >= 3){
    let best = -1;
    const lastOK = scenes[n-1].b - scenes[n-1].a + 1 >= 3 && (n <= 3 || scenes[n-1].fs.some(f => OUTC.test(f.t)));
    for(let k = 1; k < (lastOK ? n : n - 1); k++){
      const sc = scenes[k], nt = low(noPurpose(sc.narr));
      const echo = goalWords.filter(w => new RegExp(`(^|[^\\p{L}])${w}(?=[^\\p{L}]|$)`, 'iu').test(nt));
      if(testGoal && sc.fs.some(f => TESTOK.test(f.t))) echo.push(en ? 'now I know' : 'bây giờ ta biết');
      const div = sc.fs.some(f => f.acts.some(a => a.kind === 'divine') && (f.speaks || /phán|hiện|nói|quở|said|spake|rebuked/.test(low(f.x.narr))));
      const turn = sc.fs.some(f => OUTC.test(f.t) && (f.acts.some(a => a.kind === 'divine') || (f.agent && f.agent === centralKey) || /(^|\s)(ngài|he)(\s|,)/i.test(f.x.narr)));
      const v = sc.intensity + (echo.length ? 3 + echo.length * .5 : 0) + (div ? 1.5 : 0) + (turn ? 2.5 : 0) + k * .05 - (k === n - 1 ? .5 : 0);
      sc._cl = { echo, div, turn, v };
      if(v > best){ best = v; ci = k; }
    }
    const c = scenes[ci]._cl;
    why = c.echo.length ? (en ? `the goal stated at the opening (“${c.echo.slice(0,3).join(' ')}”) is reached here in the narration` : `mục tiêu nêu ở cảnh mở đầu (“${c.echo.slice(0,3).join(' ')}”) được thực hiện ngay trong lời kể của cảnh này`)
      : c.turn ? (en ? 'God / Jesus acts and the situation is reversed (turning point, outcome shift)' : 'Đức Chúa Trời / Chúa Jêsus hành động và tình thế đổi chiều (điểm chuyển, kết quả đổi hướng)')
      : c.div ? (en ? 'God speaks or intervenes; the tension turns here' : 'Đức Chúa Trời phán hoặc can thiệp; căng thẳng đổi chiều tại đây')
      : (en ? 'densest markers of tension (behold, emotion, decisive action)' : 'dấu hiệu căng thẳng dày nhất (“kìa/nầy”, cảm xúc, hành động quyết định)');
  } else ci = n - 1;
  // --- đường cong (dựng SAU khi đã chia cảnh)
  const LV = en ? ['Opening','Rising','Higher','Peak','Falling','Close'] : ['Khởi đầu','Tăng','Cao hơn','Đỉnh điểm','Hạ xuống','Kết thúc'];
  scenes.forEach((s, k) => {
    if(k === ci){ s.level = LV[3]; s.tension = 10; }
    else if(k < ci){ s.level = k === 0 ? LV[0] : (k === ci - 1 && ci > 2 ? LV[2] : LV[1]); s.tension = Math.round(3 + 6 * (k / Math.max(1, ci))); }
    else { s.level = k === n - 1 ? LV[4] : LV[4]; s.tension = Math.max(2, Math.round(8 - 5 * ((k - ci) / Math.max(1, n - 1 - ci)))); }
  });
  // chức năng của cảnh trong cốt truyện
  const after = (() => { // nhân vật đối nghịch còn xuất hiện ngay sau phân đoạn?
    if(!A || !ref) return null; const bi = A.bookIndex(ref); const lv = verses[verses.length-1];
    const nx = []; for(let j = 1; j <= 6; j++){ const t = A.bibleText(bi, lv.c || ref.c1, lv.n + j); if(t) nx.push({ n: lv.n + j, t }); }
    if(!nx.length) return null;
    const pre = scenes.slice(0, ci).flatMap(s => s.fs.filter(f => f.emos.length || f.speaks).map(f => f.agent)).filter(Boolean);
    const cand = uniq(pre).filter(k => k !== scenes[ci].agent && !scenes[ci].fs.some(f => f.agent === k) && k !== centralKey);
    for(const k of cand){ const hit = nx.find(x => x.t.includes(k)); if(hit) return { who: (scenes.find(s=>s.fs.some(f=>f.agent===k))||{}).fs.find(f=>f.agent===k).agentDisp || k, at: `${lv.c || ref.c1}:${hit.n}` }; }
    return { who: '', at: `${lv.c || ref.c1}:${nx[0].n}` };
  })();
  scenes.forEach((s, k) => {
    let fn;
    if(n === 1) fn = en ? 'Single scene' : 'Một cảnh duy nhất';
    else if(k === 0) fn = en ? 'Opens the story (exposition and inciting question)' : 'Khởi phát câu chuyện (mở đầu, nêu vấn đề)';
    else if(k === ci) fn = en ? 'Climax' : 'Cao trào';
    else if(k < ci) fn = k === 1 ? (en ? 'Develops the conflict' : 'Phát triển xung đột') : (en ? 'Raises the conflict' : 'Đẩy xung đột lên cao');
    else if(k === n - 1) fn = after ? (en ? 'Closes and transitions' : 'Kết thúc và chuyển tiếp') : (en ? 'Conclusion' : 'Kết thúc');
    else fn = en ? 'Resolution' : 'Giải quyết';
    s.func = fn;
  });
  // ký hiệu công thức tường thuật của Mục sư (28/12/2026): S → C → T → K → R → M (M = sứ điệp, rút ra sau, không phải một cảnh)
  const PROB = /(thử|hãy bắt|hãy dâng|giết|son sẻ|chẳng có con|đói kém|bão|gần đầy nước|bối rối|ghen|tìm giết|tempt|storm|barren|troubled)/i;
  const c0 = n > 1 && ci > 0 && scenes[0].fs.some(f => PROB.test(f.t));
  scenes.forEach((s, k) => {
    s.sym = n === 1 ? 'K' : k === 0 ? (c0 ? 'S·C' : 'S') : k === ci ? 'K' : k > ci ? 'R' : (k === 1 && !c0 ? 'C' : 'T');
  });
  // --- phản ứng của các nhóm nhân vật (Powell: nhân vật được nhận biết qua hành động và lời nói)
  const reac = {};
  scenes.forEach(s => s.fs.forEach(f => { if(!f.agent || f.agent === centralKey || f.x.inSpeech) return;
    const ph = actionPhrases(f.x.narr, L).filter(x => L.react.some(r => x.verb.startsWith(r)));
    const r = reac[f.agent] = reac[f.agent] || { who: f.agentDisp || f.agent, acts: [], refs: [] };
    if((f.agentDisp||'').length > r.who.length) r.who = f.agentDisp;
    ph.forEach(x => { if(!r.acts.includes(x.verb)) r.acts.push(x.verb); });
    if(ph.length || f.emos.length || f.speaks || f.answer){ r.refs.push(vref(f.x.v)); f.emos.forEach(e => { if(!r.acts.includes(e)) r.acts.push(e); }); if(f.answer && !r.acts.includes('trả lời')) r.acts.push(en ? 'answer' : 'trả lời'); }
  }));
  const SPK = /^(?:tâu|trả lời|đáp|thưa|hỏi|nói|answer|answered|said|asked)$/;
  const wt = a => (L.intense.some(w => a.includes(w)) ? 3 : 0) + (L.emo.some(e => e[1] === a) ? 2 : 0) + (SPK.test(a) ? 0 : 1);
  const reactions = Object.values(reac).filter(r => r.acts.length).map(r => {
    const acts = uniq(r.acts.map(a => a === 'mừng rỡ' ? 'vui mừng' : a)).sort((x,y) => wt(y) - wt(x));
    const onlySpeech = acts.every(a => SPK.test(a));
    return { who: cap(r.who), acts: acts.slice(0,5), refs: uniq(r.refs), note: onlySpeech ? (en ? 'only speech is reported; no further action toward the central figure is narrated' : 'chỉ có lời nói được thuật lại; không có hành động nào khác hướng về nhân vật trung tâm') : '' }; });
  const centralDisp = centralKey || '';
  let focus = '';
  if(reactions.length >= 2) focus = en ? `Before ${centralDisp || 'the central figure'}, the characters respond differently: ${reactions.map(r => `${r.who} (${r.acts.slice(0,2).join(', ')})`).join('; ')}.`
    : `Trước ${centralDisp || 'nhân vật trung tâm'}, các nhân vật bày tỏ những phản ứng khác nhau: ${reactions.map(r => `${r.who} (${r.note ? r.acts[0] + ', ' + r.note.split(';')[0] : r.acts.slice(0,2).join(', ')})`).join('; ')}.`;
  // ghi chú phương pháp
  const notes = [];
  notes.push(en ? 'The curve shows relative tension, not an objective measurement. Scene boundaries were fixed first from the text; the curve was drawn afterwards.' : 'Đường cong minh họa mức độ căng thẳng tương đối, không phải số liệu đo lường khách quan. Ranh giới cảnh được xác định từ bản văn trước, sau đó mới dựng đường cong.');
  if(after && after.who) notes.push(en ? `Climax note: scene ${ci+1} is the climax of this unit, but the thread of ${after.who} is not fully resolved; it continues at ${after.at}.` : `Lưu ý về cao trào: cảnh ${ci+1} là cao trào của phân đoạn này, nhưng tuyến của ${after.who} chưa được giải quyết hoàn toàn; câu chuyện còn tiếp tục từ câu ${after.at} trở đi.`);
  if(scenes.some(s => /Không có|No recorded/.test(s.markers.dialogue))) notes.push(en ? 'Not every scene has dialogue; a scene without dialogue is still a complete scene when its event, action and situation change.' : 'Không phải cảnh nào cũng có đối thoại. Cảnh không có đối thoại vẫn là cảnh hoàn chỉnh khi có sự kiện, hành động và tình huống thay đổi rõ ràng.');
  if(Object.values(B).some(b => b.mergedTransition)) notes.push(en ? 'Short travel/summary verses were joined to the scene they lead into (Bar-Efrat ch.4: summary passages link scenes).' : 'Các câu chuyển tiếp ngắn (di chuyển, tóm lược) được gắn vào cảnh mà chúng dẫn tới (Bar-Efrat ch.4: đoạn tóm lược nối các cảnh).');
  notes.push(en ? 'Scene boundaries are the result of textual analysis, not a single answer marked in Scripture; check them against the 7 markers.' : 'Ranh giới cảnh là kết quả phân tích văn bản, không phải một đáp án duy nhất được Kinh Thánh đánh dấu sẵn; hãy kiểm chứng bằng 7 dấu hiệu.');
  // dàn nhân vật (không gồm địa danh) + người nói theo từng câu
  const castM = {}; const speakers = {};
  F.forEach(f => { const r = vref(f.x.v);
    f.acts.forEach(a => { const c = castM[a.key] = castM[a.key] || { name: a.display, refs: [], speaks: 0, acts: 0, kind: a.kind }; if(a.display.length > c.name.length) c.name = a.display; if(!c.refs.includes(r)) c.refs.push(r); });
    if(f.agent){ const c = castM[f.agent] = castM[f.agent] || { name: f.agentDisp || f.agent, refs: [], speaks: 0, acts: 0, kind: 'implied' }; c.acts++; if(!c.refs.includes(r)) c.refs.push(r);
      if(f.speaks || f.answer || f.answerNamed){ c.speaks++; const to = f.answer ? F[f.i-1] && F[f.i-1].agent : (f.acts.find(a => a.key !== f.agent) || {}).key; speakers[r] = { speaker: c.name, to: to && castM[to] ? castM[to].name : (to || '') }; } } });
  const cast = Object.values(castM).sort((a,b) => (b.acts*2 + b.refs.length) - (a.acts*2 + a.refs.length));
  scenes.forEach(s => { delete s.fs; delete s._cl; delete s.narr; delete s.a; delete s.b; });
  return { scenes, climaxIndex: ci, climaxWhy: why, reactions, focus, central: centralDisp, notes, continuation: after, cast, speakers };
};

/* ---------- PANEL: kiểm chứng ranh giới bằng 7 dấu hiệu + thẻ cảnh + phản ứng ---------- */
const ROWS = [['setting','Bối cảnh','Setting'],['characters','Nhân vật','Characters'],['participants','Người tham gia','Participants'],['actions','Hành động','Action'],['situation','Tình huống','Situation'],['dialogue','Đối thoại','Dialogue'],['language','Ngôn ngữ','Linguistic marker']];
BD.sevenPanel = function(m, panel, ph){
  const S = m.scenes || []; if(!S.length || !S[0].markers) return '';
  const en = BD.lang === 'en';
  const per = S.length <= 6 ? 6 : Math.ceil(S.length / Math.ceil(S.length / 5));
  const out = [];
  for(let a = 0; a < S.length; a += per){
    const C = S.slice(a, a + per); const pk = s => s.n - 1 === m.climaxIndex ? 'pk' : '';
    const head = `<tr><th>${en?'Marker':'Dấu hiệu'}</th>${C.map(s=>`<th class="${pk(s)}">${en?'Scene':'Cảnh'} ${s.n}${pk(s)?' ★':''}<br><span>${esc(s.range)}</span></th>`).join('')}</tr>`;
    const rows = ROWS.map(([k, vi, e]) => `<tr><td class="lb">${en?e:vi}</td>${C.map(s=>`<td class="${pk(s)}">${esc(s.markers[k] || (k==='situation' ? (en?'the action develops':'diễn tiến của hành động') : '—'))}</td>`).join('')}</tr>`).join('');
    const bnd = C.filter(s => s.boundary).map(s => `<div><b>${en?'Boundary before scene':'Ranh giới trước cảnh'} ${s.n} (${esc(s.range)})</b>: ${s.boundary.signals.map(x=>`${esc(x[0])}: ${esc(x[1])}`).join(' · ')}</div>`).join('');
    out.push(panel('s12 c-navy', `${ph(en?'Verifying scene boundaries by the 7 markers':'Kiểm chứng ranh giới cảnh bằng 7 dấu hiệu', (S.length > per ? (en?`scenes ${C[0].n}–${C[C.length-1].n} · `:`cảnh ${C[0].n}–${C[C.length-1].n} · `) : '') + (en?'setting · characters · participants · action · situation · dialogue · language':'bối cảnh · nhân vật · người tham gia · hành động · tình huống · đối thoại · ngôn ngữ'))}
    <table class="sev">${head}${rows}</table><div class="sevb">${bnd}</div>`));
  }
  return out.join('');
};
BD.reactPanel = function(m, panel, ph){
  const R = m.reactions || []; if(!R.length) return '';
  const en = BD.lang === 'en';
  return panel('s12 c-gold', `${ph(en?'Theological focus through the scenes':'Trọng tâm thần học qua các cảnh', en?'how each character responds':'mỗi nhóm người phản ứng thế nào')}
    <table class="sev rc"><tr><th>${en?'Character / group':'Nhóm người'}</th><th>${en?'Response (verbs in the text)':'Phản ứng (động từ trong bản văn)'}</th><th>${en?'Text':'Bản văn'}</th></tr>${R.map(r=>`<tr><td class="lb">${esc(r.who)}</td><td>${esc(r.acts.join(', '))}${r.note?` <i class="note">(${esc(r.note)})</i>`:''}</td><td class="vs">${esc(r.refs.join(', '))}</td></tr>`).join('')}</table>
    ${m.focus?`<div class="big" style="margin-top:1mm">${esc(m.focus)}</div>`:''}
    <p class="note">${en?'The contrast between responses is a key to the author’s message (Powell: characters are known by what they do and say). Draft — the pastor should refine the wording.':'Sự tương phản giữa các phản ứng là chìa khóa tìm thông điệp của tác giả (Powell: nhân vật được nhận biết qua hành động và lời nói). Bản nháp, Mục sư hiệu đính câu chữ.'}</p>`);
};
BD.dramaMethodPanel = function(m, panel, ph){
  if(!m.scenes || !m.scenes[0] || !m.scenes[0].markers) return '';
  const en = BD.lang === 'en';
  const steps = en ? ['Fix scene boundaries and verses.','Show the textual markers that prove each boundary.','Name each scene by its action or event.','State the function of each scene in the plot.','Draw the plotline and identify the climax.','Find the theological focus across the whole story.']
    : ['Xác định ranh giới cảnh và câu Kinh Thánh.','Chỉ ra dấu hiệu văn bản chứng minh ranh giới.','Đặt tên cảnh bằng hành động hoặc sự kiện.','Xác định chức năng của cảnh trong cốt truyện.','Vẽ đường cong diễn tiến và xác định cao trào.','Tìm trọng tâm thần học qua toàn bộ câu chuyện.'];
  const src = en ? ['Bar-Efrat, Narrative Art in the Bible, ch.3: a scene is defined by its participants; when all or some characters change, a new scene begins (c. pp. 96–97); the plot rises to a climax and descends (pp. 94–95); exposition (pp. 111–112).','Bar-Efrat ch.4: a scene presents one event at a defined time and place; summary passages link scenes (pp. 149–154).','Chisholm, Interpreting the Historical Books, ch.1, “Dramatic Structure”: transitions are signalled by a change of time or place, by markers such as וַיְהִי, by offline clauses and by inclusio.','Powell, “Narrative Criticism”: events, characters, settings; conflict drives the plot.','Plot diagram (project file): setting → inciting incident → complication → climax → resolution → outcome → conclusion.']
    : ['Bar-Efrat, Narrative Art in the Bible, ch.3: cảnh được xác định bởi các nhân vật tham gia; khi tất cả hoặc một số nhân vật thay đổi thì một cảnh mới bắt đầu (khoảng tr. 96–97); cốt truyện đi lên cao trào rồi đi xuống (tr. 94–95); phần mở đầu (tr. 111–112).','Bar-Efrat ch.4: cảnh trình bày một sự kiện ở thời điểm và nơi chốn xác định; đoạn tóm lược nối các cảnh (tr. 149–154).','Chisholm, Interpreting the Historical Books, ch.1, mục Dramatic Structure: chuyển cảnh được báo bằng đổi thời gian hoặc nơi chốn, tín hiệu chuyển tiếp như וַיְהִי (“xảy ra”), mệnh đề tách rời, khung bao.','Powell, “Narrative Criticism”: sự kiện, nhân vật, bối cảnh; xung đột là động lực của cốt truyện.','Sơ đồ “Cấu trúc thể loại văn chương” (tài liệu dự án): bối cảnh → biến cố khởi phát → phức tạp hóa → cao trào → giải quyết → kết quả → kết thúc.'];
  return panel('s12 c-teal', `${ph(en?'Method and scholarly basis':'Phương pháp và nền tảng học thuật', 'Dramatic Art')}
    <div class="two"><div><ol class="dm">${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="note"><b>${en?'Core rule':'Nguyên tắc cốt lõi'}:</b> ${en?'do not let the curve decide the scenes; read and fix the scenes from the text first, then build the curve from the actual course of the story.':'không để đường cong quyết định cách chia cảnh; phải đọc và xác định cảnh từ bản văn trước, rồi mới xây dựng đường cong dựa trên diễn tiến thực tế của câu chuyện.'}</p></div>
    <div>${src.map(s=>`<div class="rl">• ${esc(s)}</div>`).join('')}${(m.sceneNotes||[]).map(s=>`<div class="rl note">※ ${esc(s)}</div>`).join('')}</div></div>`);
};
})();
