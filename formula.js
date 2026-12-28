/* CÔNG THỨC GIẢI KINH CHUYÊN BIỆT THEO THỂ LOẠI (Mục sư gửi 28/12/2026)
   Tám công thức của Mục sư [MS] được giữ nguyên ký hiệu, tên và câu hỏi.
   Phần “trong phân đoạn này” do máy điền từ chính bản văn và các phân tích đã có (cảnh, cao trào 1–2 câu,
   song đối, hình ảnh, từ nối, lời sấm, biểu tượng…), luôn kèm số câu. Thành phần nào bản văn không có thì ghi rõ
   là không có, không bịa thêm (đúng nguyên tắc của Mục sư: không phải lời tiên tri nào cũng đủ năm thành phần).
   Sách học thuật chỉ được trích tên và chương, không chép nội dung. */
(function(){
const BD = window.BD;
const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const uniq = a => [...new Set(a)];
const low = s => String(s||'').toLowerCase();
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const trunc = (s, n) => { s = String(s||'').trim(); const w = s.split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : s; };
const vr = v => BD.vref(v);
const q = (v, n) => v ? `“${trunc(v.flat, n || 16)}” (${vr(v)})` : '';
const qs = (vs, n, k) => vs.slice(0, k || 2).map(v => q(v, n)).join('; ');
const clause = (t, re) => { const parts = String(t).split(/(?<=[,;:.!?])\s+/); const p = parts.find(x => re.test(x)) || parts[0]; return p.replace(/[,;:]$/,'').trim(); };
const qc = (v, re, n) => v ? `“${trunc(clause(v.flat, re), n || 16)}” (${vr(v)})` : '';

/* ---------- 8 công thức (nguyên văn của Mục sư) ---------- */
const F = {
 narrative: { name:'Văn chương tường thuật', en:'Narrative', focus:'Diễn tiến câu chuyện và cao trào', code:['S','C','T','K','R','M'],
  rows:[['S','Setting','Bối cảnh','Câu chuyện xảy ra ở đâu, khi nào, với ai?'],['C','Conflict','Xung đột','Vấn đề hoặc căng thẳng chính là gì?'],['T','Development','Diễn tiến','Xung đột phát triển như thế nào?'],['K','Climax','Cao trào','Điểm quyết định của câu chuyện là gì?'],['R','Resolution','Giải quyết','Xung đột được giải quyết ra sao?'],['M','Message','Sứ điệp','Câu chuyện bày tỏ chân lý nào?']],
  rule:'Không chỉ kể lại câu chuyện, mà phải tìm ra lý do trước giả kể câu chuyện đó và cách diễn tiến của câu chuyện bày tỏ chân lý.' },
 poetry: { name:'Văn chương thi ca', en:'Poetry', focus:'Hình ảnh, song đối và cảm xúc', code:['F','P','I','M','R'],
  rows:[['F','Form','Hình thức','Đây là ca ngợi, than khóc, cảm tạ hay cầu xin?'],['P','Parallelism','Song đối','Các dòng thơ bổ sung, đối lập hay phát triển ý tưởng thế nào?'],['I','Imagery','Hình ảnh','Ẩn dụ, so sánh và biểu tượng diễn đạt điều gì?'],['M','Movement','Chuyển động','Cảm xúc và tư tưởng phát triển theo hướng nào?'],['R','Response','Đáp ứng','Độc giả được dẫn đến thái độ nào trước Chúa?']],
  rule:'Không chỉ giải thích từng câu thơ riêng lẻ. Phải khám phá cách các hình ảnh, dòng thơ và cảm xúc kết hợp để truyền đạt một chân lý.' },
 wisdom: { name:'Văn chương khôn ngoan', en:'Wisdom', focus:'Nguyên tắc sống và sự lựa chọn', code:['O','C','P','F','A'],
  rows:[['O','Observation','Quan sát','Tác giả quan sát điều gì trong đời sống?'],['C','Comparison','Đối chiếu','Hai con đường, hai loại người hoặc hai kết quả khác nhau thế nào?'],['P','Principle','Nguyên tắc','Chân lý khôn ngoan nào được khẳng định?'],['F','Foundation','Nền tảng','Nguyên tắc ấy bắt nguồn từ sự kính sợ Chúa như thế nào?'],['A','Application','Ứng dụng','Người đọc phải lựa chọn và sống ra sao?']],
  rule:'Phải phân biệt nguyên tắc khôn ngoan với lời hứa tuyệt đối. Một câu châm ngôn thường diễn tả quy luật sống tổng quát, không nhất thiết bảo đảm mọi trường hợp đều có kết quả giống nhau.' },
 prophecy: { name:'Văn chương tiên tri', en:'Prophecy', focus:'Công bố lời Đức Chúa Trời', code:['H','I','J','C','R'],
  rows:[['H','Historical Context','Bối cảnh','Dân Chúa đang ở trong hoàn cảnh lịch sử nào?'],['I','Indictment','Cáo trách','Tội lỗi hoặc sự bất trung nào bị phơi bày?'],['J','Judgment','Phán xét','Đức Chúa Trời công bố hậu quả nào?'],['C','Call / Promise','Kêu gọi / Lời hứa','Có lời kêu gọi ăn năn hoặc lời hứa phục hồi nào?'],['R','Response','Đáp ứng','Dân Chúa phải đáp ứng thế nào?']],
  rule:'Phải phân biệt lời tiên tri phán xét, lời tiên tri cứu rỗi, lời cảnh báo và khải tượng. Không phải mọi lời tiên tri đều có đủ năm thành phần trên.' },
 epistle: { name:'Văn chương thư tín', en:'Epistles', focus:'Lập luận và kết luận thần học', code:['O','T','A','E','I'],
  rows:[['O','Occasion','Hoàn cảnh','Tại sao trước giả viết thư?'],['T','Thesis','Luận điểm','Ông muốn khẳng định điều gì?'],['A','Argument','Lập luận','Ông sử dụng lý do nào để chứng minh?'],['E','Evidence','Cơ sở','Kinh Thánh, sự kiện hoặc thần học nào hỗ trợ?'],['I','Implication','Hệ quả','Độc giả phải tin, thay đổi hoặc thực hành điều gì?']],
  rule:'Phải theo dõi mạch lập luận của toàn đoạn, đặc biệt các từ nối như vì, bởi, nhưng, vậy nên, để cho. Không nên tách một câu ra khỏi lập luận của trước giả.' },
 gospel: { name:'Văn chương Phúc Âm', en:'Gospels', focus:'Thân vị và sứ mạng Chúa Giê-xu', code:['C','A','R','I','D'],
  rows:[['C','Context','Bối cảnh','Sự kiện xảy ra trong hoàn cảnh nào?'],['A','Action / Teaching','Hành động / Lời dạy','Chúa Giê-xu làm hoặc dạy điều gì?'],['R','Reactions','Phản ứng','Môn đồ, dân chúng và đối thủ phản ứng ra sao?'],['I','Identity','Thân vị','Phân đoạn bày tỏ Chúa Giê-xu là ai?'],['D','Discipleship','Môn đồ hóa','Người theo Chúa được kêu gọi đáp ứng thế nào?']],
  rule:'Không chỉ hỏi Chúa Giê-xu đã làm gì, mà phải hỏi sự kiện này mặc khải điều gì về thân vị, thẩm quyền và sứ mạng của Ngài.' },
 apocalyptic: { name:'Văn chương khải thị', en:'Apocalyptic', focus:'Khải tượng và thực tại thiên thượng', code:['S','V','Y','C','H'],
  rows:[['S','Situation','Hoàn cảnh','Độc giả đang đối diện thử thách nào?'],['V','Vision','Khải tượng','Đức Chúa Trời bày tỏ điều gì qua khải tượng?'],['Y','Symbolism','Biểu tượng','Hình ảnh, con số và biểu tượng có ý nghĩa gì?'],['C','Conflict / Contrast','Xung đột / Tương phản','Có sự đối lập nào giữa quyền lực trần gian và quyền tể trị của Chúa?'],['H','Hope','Hy vọng','Khải tượng đem lại sự bảo đảm và lời kêu gọi nào?']],
  rule:'Giải thích biểu tượng dựa trên văn mạch, các hình ảnh Cựu Ước và chức năng của khải tượng; không tùy tiện gán ý nghĩa cho từng con số hoặc hình ảnh.' },
 law: { name:'Văn chương luật pháp và giao ước', en:'Law & Covenant', focus:'Giao ước và bổn phận của dân Chúa', code:['C','S','R','G','A'],
  rows:[['C','Covenant Context','Bối cảnh giao ước','Luật pháp được ban cho ai và trong mối quan hệ nào?'],['S','Stipulation','Điều khoản','Đức Chúa Trời truyền dạy điều gì?'],['R','Rationale','Lý do','Vì sao luật này được ban hành?'],['G','Ground / Consequence','Cơ sở / Hậu quả','Lời hứa, chế tài hoặc nguyên tắc nào đi kèm?'],['A','Application','Ứng dụng','Dân Chúa phải hiểu và thực hành thế nào?']],
  rule:'Phải xác định luật thuộc loại nào: luật đạo đức, luật nghi lễ, luật dân sự hay quy định giao ước; đồng thời nghiên cứu vị trí của luật ấy trong giao ước và sự hoàn tất trong Đấng Christ.' }
};
BD.FORMULAS = F;

/* Nguồn học thuật cho từng thành phần (tên sách và chương trong kho tài liệu dự án) */
const SRC = {
 narrative: { S:'Bar-Efrat ch.4 (thời gian, nơi chốn)', C:'Bar-Efrat ch.3 (cốt truyện)', T:'Bar-Efrat ch.3', K:'Bar-Efrat ch.3, tr.121–123; quy tắc 1–2 câu [MS]', R:'Bar-Efrat ch.3', M:'Chisholm ch.5 (Proclaiming Narrative Texts)' },
 gospel: { C:'Carson–Moo–Morris, “The Gospels as Works of Literature”', A:'Powell, “Narrative Criticism”', R:'Powell, “Narrative Criticism” (nhân vật)', I:'Carson–Moo–Morris; Powell', D:'Moloney, Mark as Story' },
 poetry: { F:'Futato ch.4 (sáu loại thánh thi)', P:'Futato ch.1 (Penetrating the Parallelism)', I:'Futato ch.1 (Seeing the Pictures)', M:'Futato ch.1 (Following the Patterns)', R:'Futato ch.5' },
 wisdom: { O:'Curtis ch.1', C:'Curtis ch.1 (hai con đường)', P:'Curtis ch.4', F:'Curtis ch.1 (kính sợ Đức Giê-hô-va)', A:'Curtis ch.5 (châm ngôn không phải lời hứa)' },
 prophecy: { H:'Smith ch.3 (Know the Historical Setting)', I:'Smith ch.1 (Judgment Speech)', J:'Smith ch.1', C:'Smith ch.1 (Summons to Repent, Salvation Oracle)', R:'Smith ch.5' },
 epistle: { O:'Carson–Moo–Morris, mục “Purpose” của từng thư', T:'Carson–Moo–Morris, “Paul’s Letters (and New Testament Letters Generally)”', A:'Phân tích mệnh đề trên bản văn', E:'Beale–Carson, Commentary on the NT Use of the OT', I:'Phân tích mệnh đề trên bản văn' },
 apocalyptic: { S:'Pate (Historical Background); Taylor ch.2', V:'Taylor ch.2', Y:'Taylor ch.3; Pate (Figures of Speech)', C:'Taylor ch.2 (hai cõi)', H:'Taylor ch.4; Pate (Communicating a Passage)' },
 law: { C:'Berkhof, giao ước Si-nai', S:'Phân loại hình thức trên bản văn', R:'Phân tích mệnh đề', G:'Phân tích mệnh đề', A:'Berkhof (luật đạo đức, dân sự, nghi lễ)' }
};

const DIVN = /(Đức Giê-hô-va|Đức Chúa Trời|Giê-hô-va|Đức Chúa Jêsus|Chúa Jêsus|Đấng Christ|Chúa|Ngài|the LORD|God|Jesus)/;
const IMPV = /(^|[\s:;,“])(hãy|chớ|đừng|let us|thou shalt|ye shall)\s/i;
const CONN = /(^|[\s,;“])(vì|bởi vì|bởi|nhưng|song|vậy nên|vậy|cho nên|để cho|hầu cho|đặng|để|ấy là|vả|for|but|therefore|that)\s/i;
const none = (t) => ({ ans: t || 'Phân đoạn này không có thành phần này; không thêm vào cho đủ công thức.', tag:'TH', empty: true });

/* ---------- chọn công thức theo thể loại ---------- */
function keyOf(map, bi){
  const g = map.genre, st = String(map.subtype||'');
  // Mục sư (28/12/2026): Phúc Âm và tường thuật là một thể loại → mọi văn tường thuật, kể cả Phúc Âm, dùng S → C → T → K → R → M
  if(g === 'narrative') return 'narrative';
  if(g === 'discourse'){ if(bi >= 39 && bi <= 43) return 'narrative'; if(bi >= 1 && bi <= 4) return 'law'; return 'epistle'; }
  return F[g] ? g : 'narrative';
}

/* ---------- điền từng công thức ---------- */
function fillNarrative(map, vs, L, ctx){
  const sc = map.scenes||[], ci = Number.isInteger(map.climaxIndex) ? map.climaxIndex : -1, pk = map.peak;
  const inR = r => vs.filter(v => BD._A.inRange(vr(v), r));
  const s0 = sc[0];
  const R = {};
  R.S = s0 ? { ans: `Cảnh 1 (${s0.range}): ${s0.markers.setting}; nhân vật: ${s0.markers.characters}${s0.markers.participants && s0.markers.participants !== s0.markers.characters ? `; người tham gia: ${s0.markers.participants}` : ''}. ${q(inR(s0.range)[0], 14)}`, tag:'AI' }
    : { ans: q(vs[0], 18), tag:'AI' };
  // xung đột: lời truyền / vấn đề nêu trong các cảnh trước cao trào
  const pre = sc.slice(0, Math.max(1, ci)).flatMap(s => inR(s.range));
  const PROB = /(thử|hãy bắt|hãy dâng|giết|son sẻ|chẳng có con|đói kém|bão|sóng|gần đầy nước|chết|sợ|bối rối|giận|ghen|kẻ thù|đánh|bắt|tempt|storm|perish|afraid|troubled|barren)/i;
  const cv = pre.filter(v => PROB.test(v.flat));
  R.C = cv.length ? { ans: `${qs(cv, 16, 2)}.`, tag:'AI' } : none('Bản văn không nêu một xung đột rõ; câu chuyện tiến triển theo lối trình bày (Bar-Efrat ch.3: không phải truyện nào cũng có cốt truyện xung đột).');
  const mid = ci > 1 ? sc.slice(1, ci) : [];
  R.T = mid.length ? { ans: mid.map(s => `${s.sym ? '[' + s.sym + '] ' : ''}Cảnh ${s.n} (${s.range}): ${s.title}`).join('; ') + '.', tag:'AI' } : (ci === 1 ? { ans: `Câu chuyện đi thẳng từ cảnh mở đầu tới cảnh cao trào (${sc[1].range}).`, tag:'AI' } : none());
  R.K = pk ? { ans: `${pk.label}: câu ${pk.range} ${q({ flat: pk.text, c: 0, n: 0 }, 22).replace(/ \(0:0\)$|\s\([^)]*\)$/, '')}${pk.scene ? `, trong cảnh ${pk.sceneN} (${pk.scene})` : ''}. Tiêu chí: ${pk.why.slice(0,3).join('; ')}.${pk.outside ? ' Câu đỉnh nằm ngoài cảnh cao trào của đường cong, Mục sư kiểm lại.' : ''}`, tag:'AI', hi: true } : none();
  const post = ci >= 0 ? sc.slice(ci + 1) : [];
  R.R = post.length ? { ans: post.map(s => `${s.sym ? '[' + s.sym + '] ' : ''}Cảnh ${s.n} (${s.range}): ${s.title}`).join('; ') + '.', tag:'AI' } : none('Phân đoạn dừng ngay ở cao trào; phần giải quyết nằm ở đoạn kế tiếp, Mục sư đọc tiếp văn mạch.');
  const P = L.sermon && L.sermon.p3;
  const gosp = /Phúc Âm|Gospel/i.test(String(map.subtype||'')) || /Ma-thi-ơ|Mác|Lu-ca|Giăng|Matthew|Mark|Luke|John/.test(String(map.book||'')) && !/^(I|II|III|1|2|3) /.test(String(map.book||''));
  const IDQ = /(là ai(?=[\s,?])|là Đấng nào|[Ww]ho is this|what manner of man|Con Đức Chúa Trời|Đấng Christ|Đấng Mê-si|Vua dân Giu-đa|Son of God|the Christ|King of the Jews)/;
  const idv = gosp ? vs.filter(v => IDQ.test(v.flat)) : [];
  const idTxt = gosp ? ` Câu hỏi riêng của Phúc Âm: sự kiện này bày tỏ Chúa Jêsus là ai?${idv.length ? ` Bản văn: ${idv.slice(0,1).map(v => qc(v, IDQ, 14)).join('')}.` : ''}` : '';
  R.M = P && P.bigIdea && P.bigIdea.exe ? { ans: `${P.bigIdea.exe} Vì sao trước giả kể câu chuyện này: ${ctx.purpose ? lc(ctx.purpose) : 'xem mục đích của cả sách'}.${idTxt}`, tag:'AI', note:'Big Idea ở phần VI; Mục sư hiệu đính' } : none(idTxt.trim() || undefined);
  return R;
}
const lc = s => !s ? '' : /^(Chúa|Đức|Đấng|Thánh|Hội Thánh|Y-sơ-ra-ên|\p{Lu}\p{Ll}*-)/u.test(s) ? s : s[0].toLowerCase() + s.slice(1);

function fillGospel(map, vs, L, ctx){
  const R = {}; const sc = map.scenes||[];
  const s0 = sc[0];
  R.C = { ans: `${ctx.section ? `Phần “${ctx.section}” của sách. ` : ''}${s0 ? `Cảnh mở đầu (${s0.range}): ${s0.markers.setting}; ${q(vs[0], 14)}` : q(vs[0], 18)}`, tag:'AI' };
  const JACT = /(Đức Chúa Jêsus|Chúa Jêsus|Ngài|Jesus)[^.;:]{0,40}?(phán|quở|chữa|rờ|truyền|dạy|đáp|làm|thức dậy|rebuked|said|healed|taught)/;
  const acts = vs.filter(v => JACT.test(v.flat));
  R.A = acts.length ? { ans: acts.slice(0,3).map(v => q(v, 18)).join('; ') + '.', tag:'AI' } : none('Chúa Jêsus không hành động hay phán trực tiếp trong phân đoạn này.');
  const rx = (map.reactions||[]).filter(r => !/Chúa Jêsus|Jesus/.test(r.who));
  const EMO = /(kinh hãi|sợ|lấy làm lạ|ngợi khen|thờ lạy|tin|bàn luận|giận|amazed|afraid|marvelled|worshipped)/i;
  const ev = vs.filter(v => EMO.test(v.flat) && !JACT.test(v.flat.slice(0, 30)));
  R.R = rx.length ? { ans: rx.map(r => `${r.who}: ${r.acts.slice(0,3).join(', ')} (${r.refs.slice(0,3).join(', ')})`).join('; ') + '.', tag:'AI' }
    : ev.length ? { ans: qs(ev, 16, 2) + '.', tag:'AI' } : none('Bản văn không thuật lại phản ứng của người nghe.');
  const IDQ = /(là ai(?=[\s,?])|là Đấng nào|who is this|what manner of man|Con Đức Chúa Trời|Đấng Christ|Con người|Son of God|the Christ|Son of man)/i;
  const idv = vs.filter(v => IDQ.test(v.flat));
  const pk = map.peak;
  R.I = idv.length ? { ans: `${idv.slice(0,2).map(v => qc(v, IDQ, 18)).join('; ')}${pk ? `. Bản văn trả lời bằng việc làm ở câu ${pk.range}` : ''}.`, tag:'AI', hi: true }
    : pk ? { ans: `Bản văn không nêu danh xưng; thân vị được bày tỏ qua việc làm ở câu ${pk.range} ${q({ flat: pk.text }, 14).replace(/\s\([^)]*\)$/, '')}.`, tag:'AI' } : none();
  const DQ = /(hãy theo|theo ta|chưa có đức tin|sao các ngươi|hãy tin|đừng sợ|chớ sợ|hãy đi|follow me|have ye not faith|why are ye|fear not)/i;
  const dq = vs.filter(v => DQ.test(v.flat)); const dv = dq.length ? dq : vs.filter(v => /(môn đồ|disciples)/i.test(v.flat) && IMPV.test(v.flat) && !/(chúng ta hãy qua|let us pass)/i.test(v.flat));
  const P = L.sermon && L.sermon.p3;
  R.D = dv.length ? { ans: dv.slice(0,2).map(v => qc(v, DQ.test(v.flat) ? DQ : IMPV, 16)).join('; ') + '.', tag:'AI' }
    : (P && P.bigIdea && P.bigIdea.hom ? { ans: P.bigIdea.hom, tag:'AI' } : none());
  // tóm tắt diễn tiến câu chuyện (công thức tường thuật) vì Phúc Âm cũng là văn tường thuật
  const N = fillNarrative(map, vs, L, ctx);
  return { rows: R, extra: map.scenes && map.scenes.length ? `Phúc Âm cũng là văn tường thuật, nên diễn tiến S → C → T → K → R vẫn áp dụng: ${[['Xung đột: ', N.C], ['', N.K]].filter(x => !x[1].empty).map(x => `${x[0]}${x[1].ans.split('. Tiêu chí')[0]}`).join(' · ')}.` : '' };
}

function fillPoetry(map, vs, L){
  const R = {};
  R.F = map.psalmType ? { ans: `${map.psalmType}. ${map.psalmBasis||''}`.trim(), tag:'AI', note:'Futato ch.4 nêu sáu loại: Ngợi khen, Than thở, Cảm tạ, Tin cậy, Vương quyền của Đức Chúa Trời, Khôn ngoan' } : none('Chưa xác định được loại thánh thi; Mục sư đối chiếu với sáu loại của Futato ch.4.');
  const T = map.parallelTally || {}; const lines = map.lines || [];
  const ex = lines.filter(l => l.cola && l.cola.length >= 2).slice(0, 2);
  R.P = Object.keys(T).length ? { ans: `${Object.entries(T).map(([k,n]) => `${k}: ${n} câu`).join('; ')}. Ví dụ: ${ex.map(l => `“${trunc(l.cola[0],10)}” / “${trunc(l.cola[1],10)}” (${l.ref}, ${l.type})`).join('; ')}.`, tag:'AI' } : none();
  const im = (map.imagery||[]).slice(0,6);
  R.I = im.length ? { ans: im.map(i => `${i.image} (${i.ref}): ${i.meaning}`).join('; ') + '.', tag:'AI', note:'nghĩa hình ảnh là nghĩa thường gặp; Mục sư kiểm trong văn mạch' } : none();
  const st = map.structure || {}; const items = (st.items||[]).filter(i => i.range);
  const voice = map.voice || []; const shift = voice.find((v, i) => i > 0 && v.v !== voice[i-1].v);
  const pk = map.peak;
  R.M = { ans: `${items.length ? items.map(i => `${i.range}: “${trunc(i.text, 9)}”`).join(' → ') + '. ' : ''}${shift ? `Đổi giọng ở câu ${shift.ref} (${low(shift.v)}). ` : ''}${pk ? `Điểm chuyển của bài thơ: câu ${pk.range}.` : ''}`.trim() || 'Chưa xác định.', tag:'AI', hi: !!pk };
  const PS = BD.PSRESP || {};
  R.R = PS[map.psalmType] ? { ans: `Theo loại “${map.psalmType}”, người đọc được dẫn đến chỗ ${PS[map.psalmType]}${pk ? `, như lời ${q(vs.find(v => vr(v) === pk.range.split('-')[0]), 14)}` : ''}.`, tag:'AI' } : none();
  return R;
}

function fillWisdom(map, vs, L){
  const R = {};
  const OBS = vs.filter(v => !IMPV.test(v.flat) && !/(kính sợ Đức Giê-hô-va|fear of the LORD)/i.test(v.flat) && !/^(Châm ngôn của|Lời của|The proverbs of|The words of)/i.test(v.flat));
  R.O = OBS.length ? { ans: qs(OBS, 16, 2) + '.', tag:'AI' } : { ans: q(vs[0], 16), tag:'AI' };
  const tp = (map.typesOfPeople||[]).filter(t => !/Giê-hô-va|LORD/.test(t.name));
  const CONTR = /(nhưng|song|còn|but)\s/i;
  const cv = vs.filter(v => CONTR.test(v.flat));
  R.C = (tp.length >= 2 || cv.length) ? { ans: `${tp.length >= 2 ? `Các kiểu người: ${tp.slice(0,4).map(t => `${t.name} (${t.refs.slice(0,3).join(', ')})`).join('; ')}. ` : ''}${cv.length ? `Tương phản: ${qc(cv[0], CONTR, 16)}.` : ''}`.trim(), tag:'AI' } : none();
  const pk = map.peak;
  R.P = pk ? { ans: `Câu ${pk.range}: ${q({ flat: pk.text }, 22).replace(/\s\([^)]*\)$/, '')}. Tiêu chí: ${pk.why.slice(0,2).join('; ')}.`, tag:'AI', hi: true } : none();
  const fv = vs.filter(v => /(kính sợ Đức Giê-hô-va|Đức Giê-hô-va|fear of the LORD|the LORD)/i.test(v.flat));
  R.F = fv.length ? { ans: qs(fv, 16, 2) + '.', tag:'AI' } : none('Phân đoạn không nhắc trực tiếp sự kính sợ Đức Giê-hô-va; nền tảng này đến từ khung của cả sách (Châm 1:7; 9:10), Curtis ch.1.');
  const av = vs.filter(v => IMPV.test(v.flat));
  R.A = { ans: `${av.length ? qs(av, 14, 2) + '. ' : ''}Lưu ý: châm ngôn là nguyên tắc tổng quát, không phải lời hứa bảo đảm cho mọi trường hợp (Curtis ch.5).`, tag: av.length ? 'AI' : 'HT' };
  return R;
}

function fillProphecy(map, vs, L, ctx){
  const R = {};
  R.H = { ans: `${ctx.author ? ctx.author + '; ' : ''}${ctx.date ? ctx.date + '; ' : ''}${ctx.setting || 'chưa có dữ liệu bối cảnh'}.`, tag:'TH', note:'bối cảnh của cả sách; Mục sư xác định thêm thời điểm của lời sấm này' };
  const SIN = /(tội|gian ác|bội nghịch|phản nghịch|ô uế|huyết|chẳng nghe|lìa bỏ|làm điều ác|hư không|giả hình|sin|iniquity|rebel|blood)/i;
  const JUD = /(phán xét|hủy diệt|tiêu diệt|gươm|nuốt|ta sẽ (?:che|chẳng|lánh|phạt|đổ|giáng)|chẳng nghe|ghét|gớm ghét|cơn giận|thạnh nộ|khốn thay|bị (?:đánh|thương|hành hạ|cắt đứt|giết|đè nén)|chịu sự sửa phạt|devour|sword|judg|wrath|woe|stricken|wounded|bruised)/i;
  const CALL = /(hãy (?:rửa|làm|học|tìm|bỏ|trở lại|đến|ăn năn|nghe)|trở lại cùng|dầu tội|sẽ trở nên trắng|ta sẽ (?:cứu|phục hồi|tha|ban)|phục hồi|cứu rỗi|được lành|được bình an|xưng công bình|sẽ thấy dòng dõi|wash|return|repent|restore|are healed|justify)/i;
  const iv = vs.filter(v => SIN.test(v.flat)), jv = vs.filter(v => JUD.test(v.flat)), cv = vs.filter(v => CALL.test(v.flat));
  R.I = iv.length ? { ans: iv.slice(0,2).map(v => qc(v, SIN, 16)).join('; ') + '.', tag:'AI' } : none('Phân đoạn không có lời cáo trách; có thể là lời sấm cứu rỗi (Smith ch.1).');
  R.J = jv.length ? { ans: jv.slice(0,2).map(v => qc(v, JUD, 16)).join('; ') + '.', tag:'AI' } : none('Phân đoạn không công bố hậu quả phán xét.');
  R.C = cv.length ? { ans: cv.slice(0,2).map(v => qc(v, CALL, 16)).join('; ') + '.', tag:'AI', hi: true } : none('Phân đoạn không có lời kêu gọi ăn năn hay lời hứa phục hồi.');
  const CONDV = vs.filter(v => /(nếu (?:các ngươi|ngươi)|if ye)/i.test(v.flat));
  R.R = CONDV.length ? { ans: CONDV.slice(0,2).map(v => qc(v, /nếu|if/i, 18)).join('; ') + '.', tag:'AI' }
    : cv.length ? { ans: `Đáp ứng gắn với lời kêu gọi hoặc lời hứa ở câu ${uniq(cv.map(vr)).slice(0,3).join(', ')}.`, tag:'AI' } : none();
  const ft = map.formTally || {};
  const sub = Object.keys(ft).filter(k => k !== 'Công thức sứ giả');
  let extra = sub.length ? `Thể lời sấm nhận ra: ${sub.join(', ')} (theo danh sách thể loại của Smith ch.1).` : '';
  if(ft['Kiện tụng giao ước']) extra += ' Lưu ý học thuật: Smith ch.1 viết rằng một số học giả tìm thấy “kiện tụng giao ước” trong Ê-sai 1 và Ô-sê 2 vì có ngôn ngữ pháp lý, nhưng các đoạn này không theo nhiều phần của cấu trúc ấy; ông xem đó là cuộc thương lượng trước phiên tòa (Ê-sai 1:18-20: “hãy đến, cho chúng ta biện luận”). Nhãn “kiện tụng giao ước” của máy chỉ là ứng viên.';
  return { rows: R, extra };
}

function fillEpistle(map, vs, L, ctx, bi){
  const R = {};
  const OCC = { 48: 'Carson–Moo–Morris (mục “Purpose” của Ê-phê-sô) cho biết khó thấy một hoàn cảnh cụ thể nào khiến thư được viết; thư trình bày chân lý Cơ Đốc cho nhiều hội thánh hơn là giải quyết một vấn đề riêng.' };
  R.O = { ans: `${ctx.setting ? ctx.setting + '. ' : ''}${ctx.purpose ? 'Mục đích cả thư: ' + lc(ctx.purpose) + '. ' : ''}${OCC[bi] || ''}`.trim() || 'Chưa có dữ liệu.', tag: OCC[bi] ? 'HT' : 'TH', note:'hoàn cảnh là của cả thư, không phải nội dung của đoạn' };
  const pk = map.peak;
  R.T = pk ? { ans: `Câu ${pk.range}: ${q({ flat: pk.text }, 22).replace(/\s\([^)]*\)$/, '')}. Tiêu chí: ${pk.why.slice(0,2).join('; ')}.`, tag:'AI', hi: true } : none();
  const fl = (map.flow||[]).filter(f => f.connector && !/^(và|and)$/i.test(f.connector));
  R.A = fl.length ? { ans: fl.slice(0,6).map(f => `${f.ref} “${f.connector}”${f.move ? ` (${low(f.move)})` : ''}`).join(' → ') + '.', tag:'AI' }
    : { ans: (L.connectors||[]).slice(0,5).map(c => `“${c.word}” (${c.refs.slice(0,2).join(', ')}): ${low(c.fn)}`).join('; ') || 'Chưa xác định.', tag:'AI' };
  const quotes = ((map.intertext||{}).quotes||[]).slice(0,2);
  const GR = /(bởi|vì|nhờ|ấy là|bởi ân điển|bởi đức tin|theo|có chép|by grace|through faith|for|as it is written)\s/i;
  const gv = vs.filter(v => /có chép|it is written/i.test(v.flat) || (DIVN.test(v.flat) && GR.test(v.flat.replace(/vì (?:tội|lầm lỗi|sự)[^,;.]*/g, ''))));
  R.E = (quotes.length || gv.length) ? { ans: `${quotes.map(x => `${x.ot.ref} → ${x.nt.ref}`).join('; ')}${quotes.length && gv.length ? '. ' : ''}${gv.slice(0,2).map(v => qc(v, /(nhờ|bởi|vì cớ|có chép|by grace|through|it is written)/i, 14)).join('; ')}.`, tag:'AI' } : none();
  const IMP = vs.filter(v => IMPV.test(v.flat) || /(hầu cho|để cho|đặng|để|in order that|that we should)\s/i.test(v.flat));
  R.I = IMP.length ? { ans: IMP.slice(-2).map(v => qc(v, /(hãy|chớ|hầu cho|để cho|đặng|để|that)\s/i, 16)).join('; ') + '.', tag:'AI' } : none('Phân đoạn trình bày giáo lý, chưa ra mệnh lệnh; hệ quả thực hành đến ở phần sau của thư.');
  return R;
}

function fillApocalyptic(map, vs, L, ctx){
  const R = {};
  R.S = { ans: `${ctx.setting || 'Chưa có dữ liệu.'}${ctx.date ? ` (${ctx.date})` : ''}.`, tag:'TH', note:'hoàn cảnh của độc giả, khác với khung cảnh bên trong khải tượng' };
  const vis = map.visions || vs.filter(v => /(tôi thấy|tôi nhìn xem|I saw|I beheld)/i.test(v.flat)).map(v => ({ ref: vr(v), text: v.flat }));
  R.V = vis.length ? { ans: vis.slice(0,3).map(x => `“${trunc(x.text, 14)}” (${x.ref})`).join('; ') + '.', tag:'AI' } : none();
  const sy = (map.symbols||[]).slice(0,6);
  R.Y = sy.length ? { ans: sy.map(s => `${s.symbol} (${s.ref}): ${s.meaning}`).join('; ') + '.', tag:'AI', note:'nghĩa thường gặp; ưu tiên lời giải trong chính bản văn và hình ảnh Cựu Ước (Taylor ch.3)' } : none();
  const CT = /(không ai|chẳng ai|khóc|nhưng|song|đã thắng|bị giết|con thú|chiến tranh|no man|wept|but|prevailed|slain|beast)/i;
  const cv = vs.filter(v => CT.test(v.flat));
  R.C = cv.length ? { ans: cv.slice(0,3).map(v => qc(v, CT, 14)).join('; ') + '.', tag:'AI' } : none();
  const HP = /(đáng|ngợi khen|vinh hiển|đã thắng|trị vì|cai trị|đời đời|nước|worthy|glory|reign|for ever)/i;
  const hv = vs.filter(v => HP.test(v.flat));
  R.H = hv.length ? { ans: hv.slice(-2).map(v => qc(v, HP, 16)).join('; ') + '.', tag:'AI', hi: !!map.peak } : none();
  return R;
}

function fillLaw(map, vs, L, ctx, bi){
  const R = {};
  const CV = vs.filter(v => /(ta là (?:Đức )?Giê-hô-va|Giê-hô-va Đức Chúa Trời (?:ngươi|chúng ta)|hỡi Y-sơ-ra-ên|giao ước|I am the LORD|O Israel|covenant)/i.test(v.flat));
  const CV2 = CV.filter(v => !IMPV.test(v.flat) && !/ngươi phải/i.test(v.flat)); const CVx = CV2.length ? CV2 : CV.slice(0,1);
  R.C = { ans: `${CVx.length ? qs(CVx, 16, 2) + '. ' : ''}${ctx.setting ? 'Bối cảnh sách: ' + lc(ctx.setting) + '.' : ''}`.trim() || 'Chưa có dữ liệu.', tag:'AI' };
  const LAWI = /(^|[\s:;,“])(hãy|chớ|đừng|phải|khá|thou shalt|ye shall)\s/i;
  const SV = vs.filter(v => LAWI.test(v.flat));
  R.S = SV.length ? { ans: SV.slice(0,3).map(v => qc(v, LAWI, 14)).join('; ') + '.', tag:'AI', hi: true } : none();
  const RV = vs.filter(v => /(vì|bởi vì|ấy là|là Giê-hô-va có một|đã rút|đã đem|ra khỏi xứ|for|brought thee out|is one LORD)/i.test(v.flat));
  R.R = RV.length ? { ans: RV.slice(0,2).map(v => qc(v, /(vì|ấy là|có một|đã rút|đã đem|for|one LORD|brought)/i, 16)).join('; ') + '.', tag:'AI' } : none();
  const GV = vs.filter(v => /(hầu cho|để|kẻo|thì ngươi sẽ|được phước|phước|rủa sả|sống lâu|sẽ bị|that thy days|lest|blessed|cursed)/i.test(v.flat));
  const GRE = /(hầu cho|kẻo|thì ngươi sẽ|được phước|rủa sả|sống lâu|that thy days|lest|blessed|cursed)/i;
  let near = '';
  if(!GV.length && bi >= 0 && BD._A && BD._A.bibleText){ const v0 = vs[0], vZ = vs[vs.length-1], c0 = v0.c || (map.verses && map.verses.c1), out = [];
    for(let j = 1; j <= 6; j++){ [[vZ.c || c0, vZ.n + j], [v0.c || c0, v0.n - j]].forEach(([c, n]) => { if(n < 1 || out.length >= 2) return; const t = BD._A.bibleText(bi, c, n); if(t && GRE.test(t)) out.push(`“${trunc(clause(t, GRE), 14)}” (${c}:${n})`); }); }
    near = out.join('; '); }
  R.G = GV.length ? { ans: GV.slice(0,2).map(v => qc(v, /(hầu cho|để|kẻo|phước|rủa|sống lâu|lest|that)/i, 16)).join('; ') + '.', tag:'AI' }
    : near ? { ans: `Không có trong chính phân đoạn. Văn mạch kề bên có: ${near}.`, tag:'AI', note:'lời hứa / chế tài nằm ngoài phân đoạn; Mục sư cân nhắc mở rộng phân đoạn' } : none('Phân đoạn không nêu lời hứa hay chế tài; Mục sư đọc tiếp văn mạch kế bên.');
  const all = vs.map(v => v.flat).join(' ');
  const kinds = [];
  if(/(của lễ|sinh tế|tinh sạch|ô uế|thầy tế lễ|lễ (?:vượt qua|lều tạm)|huyết|offering|sacrifice|unclean)/i.test(all)) kinds.push('nghi lễ');
  if(/(nếu (?:ai|người nào)|quan xét|đền bồi|phạt|bị xử tử|if a man|judges|restore)/i.test(all)) kinds.push('dân sự');
  if(/(yêu mến|hết lòng|chớ giết|chớ trộm|chớ phạm|thờ|hiếu kính|làm chứng dối|tham|love|kill|steal|honour)/i.test(all)) kinds.push('đạo đức');
  if(/(giao ước|ta là (?:Đức )?Giê-hô-va|covenant)/i.test(all)) kinds.push('quy định giao ước');
  const nt = ((map.intertext||{}).quotes||[]).filter(x => x.nt && x.ot).slice(0,2);
  R.A = { ans: `Loại luật (máy đề xuất): ${kinds.length ? kinds.join(', ') : 'chưa xác định'}. ${nt.length ? `Tân Ước trích lại: ${nt.map(x => `${x.ot.ref} → ${x.nt.ref}`).join('; ')}.` : 'Mục sư tìm sự hoàn tất trong Đấng Christ qua các câu Tân Ước tham chiếu.'}`, tag:'AI',
    note:'Berkhof (giao ước Si-nai) chia luật thành đạo đức, dân sự, nghi lễ; cách chia này là truyền thống Cải chánh, có học giả khác chia theo cách khác' };
  return R;
}

/* ---------- ghi chú đối chiếu học thuật cho từng công thức (hiện trong panel) ---------- */
const NOTE = {
 narrative: 'Theo quyết định của Mục sư (28/12/2026), Phúc Âm và tường thuật là một thể loại; mọi văn tường thuật dùng ký hiệu S → C → T → K → R → M, và các ký hiệu này được gắn vào từng cảnh trên đường cong (trang 1). M là sứ điệp rút ra sau khi đọc trọn câu chuyện, không phải một cảnh. Cao trào luôn là 1–2 câu [MS].',
 gospel: 'Phúc Âm vừa là văn tường thuật vừa là văn tiểu sử thần học (Carson–Moo–Morris, “The Gospels as Works of Literature”), nên bản đồ giữ cả đường cong cảnh (trang 1) và công thức C → A → R → I → D.',
 poetry: 'Futato ch.1 tách hai việc: song đối (quan hệ giữa các dòng A và B) và hình ảnh. Vì vậy ô P chỉ ghi quan hệ giữa các dòng; các hình ảnh nằm ở ô I.',
 wisdom: 'Curtis ch.5: châm ngôn không phải lời hứa hay điều luật, nhưng vẫn là mặc khải có thẩm quyền.',
 prophecy: 'Smith ch.1 phân biệt ba loại theo thời gian (sự kiện hiện tại, thời kỳ tương lai, khải thị biểu tượng) và mười thể lời sấm (phán xét, kiện tụng giao ước, xét xử, tranh luận, lời về các nước, khốn thay, kêu gọi ăn năn, lời sấm cứu rỗi, công bố cứu rỗi, hành động biểu tượng).',
 epistle: 'Carson–Moo–Morris, “Paul’s Letters (and New Testament Letters Generally)”: thư Tân Ước giống thư cổ đại về hình thức nhưng phần lớn viết cho hoàn cảnh cụ thể; vì vậy ô O lấy hoàn cảnh của cả thư, không lấy nội dung của đoạn.',
 apocalyptic: 'Taylor ch.2 và Pate: văn khải thị viết cho dân Chúa giữa khủng hoảng; ô S là hoàn cảnh của độc giả ban đầu, còn khung cảnh trong khải tượng (cuộn sách, ngôi) thuộc ô V.',
 law: 'Ô G tách lời hứa / chế tài (hầu cho, kẻo, phước, rủa sả) khỏi chính điều khoản (ô S). Phân loại luật đạo đức, dân sự, nghi lễ theo Berkhof là đề xuất của máy, Mục sư kiểm lại.'
};

BD.genreFormula = function(map, verses, L, bix){
  if(!verses || !verses.length) return null;
  const ctx = map.context || {};
  const fk = keyOf(map, bix);
  const f = F[fk];
  let out;
  if(fk === 'narrative') out = fillNarrative(map, verses, L, ctx);
  else if(fk === 'gospel') out = fillGospel(map, verses, L, ctx);
  else if(fk === 'poetry') out = fillPoetry(map, verses, L);
  else if(fk === 'wisdom') out = fillWisdom(map, verses, L);
  else if(fk === 'prophecy') out = fillProphecy(map, verses, L, ctx);
  else if(fk === 'epistle') out = fillEpistle(map, verses, L, ctx, bix);
  else if(fk === 'apocalyptic') out = fillApocalyptic(map, verses, L, ctx);
  else out = fillLaw(map, verses, L, ctx, bix);
  const rows = out.rows || out; const extra = out.extra || '';
  return { key: fk, name: f.name, en: f.en, focus: f.focus, code: f.code, rule: f.rule, note: NOTE[fk], extra,
    rows: f.rows.map(([k, en, vi, qn]) => ({ k, en, vi, q: qn, src: (SRC[fk]||{})[k] || '', ...(rows[k] || none()) })),
    filled: f.rows.filter(([k]) => rows[k] && !rows[k].empty).length };
};

const TAGT = { HT:'học thuật, có trong kho', MS:'công thức của Mục sư', AI:'máy điền từ bản văn, Mục sư hiệu đính', TH:'tổng hợp', CKC:'cần kiểm chứng' };
BD.formulaPanel = function(Fm, ph, panel){
  if(!Fm) return '';
  const tag = t => `<span class="p3tag" title="${esc(TAGT[t]||'')}">[${t}]</span>`;
  return panel('s12 c-navy fmx', `${ph('Công thức giải kinh chuyên biệt', `${Fm.name} · ${Fm.en}`)}
    <div class="fmhead"><div class="fmbox">${Fm.code.map(c => `<b>${esc(c)}</b>`).join('<span>→</span>')}</div><div><div class="fmfocus">Trọng tâm: ${esc(Fm.focus)} ${tag('MS')}</div><div class="fmcount">Phân đoạn này có ${Fm.filled}/${Fm.code.length} thành phần trong bản văn</div></div></div>
    <table class="fmt"><tr><th>Ký hiệu</th><th>Thành phần</th><th>Câu hỏi giải kinh ${tag('MS')}</th><th>Trong phân đoạn này</th></tr>
    ${Fm.rows.map(r => `<tr class="${r.hi ? 'hi' : ''}${r.empty ? ' na' : ''}"><td class="k">${esc(r.k)}</td><td class="n"><b>${esc(r.vi)}</b><i>${esc(r.en)}</i></td><td class="qq">${esc(r.q)}</td><td>${esc(r.ans)} ${tag(r.tag)}${r.note ? `<div class="fmn">${esc(r.note)}</div>` : ''}${r.src ? `<div class="fms">Nguồn: ${esc(r.src)}</div>` : ''}</td></tr>`).join('')}</table>
    ${Fm.extra ? `<p class="fmx2">${esc(Fm.extra)}</p>` : ''}
    <div class="fmrule"><b>Nguyên tắc ${tag('MS')}</b> ${esc(Fm.rule)}</div>
    <div class="fmnote"><b>Đối chiếu học thuật ${tag('TH')}</b> ${esc(Fm.note)}</div>`);
};
})();
