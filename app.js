/* Giao diện app: nhập bản văn → bản đồ offline hoặc AI → xem, lưu, in. */
(function(){
const BD = window.BD; const $ = id => document.getElementById(id);
const LS_KEY = 'bd.apiKey', LS_EFF = 'bd.effort', LS_LIB = 'bd.library';
let current = null, zoomed = false;

// danh sách thể loại
BD.GENRE_ORDER.forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = BD.GENRES[g].icon+' '+BD.GENRES[g].vi; $('genre').appendChild(o); });

// lần đầu mở app: nạp hai bản đồ mẫu đầy đủ vào Thư viện
if(!localStorage.getItem('bd.seeded') && window.BD_FULL_SAMPLES){
  const L = JSON.parse(localStorage.getItem(LS_LIB)||'[]');
  BD_FULL_SAMPLES.forEach(f => { const key = f.genre==='poetry'?'ps1':'mat17'; const base = BD.analyze(BD_SAMPLES[key].ref, BD_SAMPLES[key].text);
    const m = Object.assign({}, base, f, { verses: base.verses, verseCount: base.verseCount, genreScores: base.genreScores }); delete m.method; L.push(m); });
  localStorage.setItem(LS_LIB, JSON.stringify(L)); localStorage.setItem('bd.seeded','1');
}
// trạng thái mạng
function netState(){ const on = navigator.onLine; $('net').textContent = on ? BD.t('online') : BD.t('offline'); $('net').classList.toggle('off', !on); updateAIButton(); }
function updateAIButton(){ $('btnAI').disabled = !navigator.onLine; }
addEventListener('online', netState); addEventListener('offline', netState);

function status(msg, err){ $('status').innerHTML = msg || ''; $('status').classList.toggle('err', !!err); }

// mẫu: lấy từ Kinh Thánh đóng gói theo ngôn ngữ đang chọn
document.querySelectorAll('[data-sample]').forEach(a => a.addEventListener('click', async e => { e.preventDefault();
  const [bi, ch, v1, v2] = a.dataset.sample==='ps1' ? [18,1,1,6] : [39,17,1,13];
  await fillPassage(bi, ch, v1, v2);
}));

// bộ chọn Kinh Thánh
async function fillPassage(bi, ch, v1, v2){
  status(BD.t('loading'));
  try { const bible = await BD.loadBible(BD.lang); const p = BD.passage(bible, bi, ch, v1, v2, BD.lang);
    if(!p){ status(BD.t('badRef'), true); return; }
    $('ref').value = p.ref; $('text').value = p.text; status(BD.t('loaded')(p.ref, p.count));
    $('pkBook').value = bi; await fillChapters(); $('pkCh').value = ch; $('pkFrom').value = v1||''; $('pkTo').value = v2||'';
  } catch(err){ status('Không mở được Kinh Thánh: '+err, true); }
}
function fillBooks(){
  const cur = $('pkBook').value;
  $('pkBook').innerHTML = BD.BOOKS.map((b,i)=>`<option value="${i}">${BD.lang==='en'?b[2]:b[1]}</option>`).join('');
  $('pkBook').value = cur || 0;
}
async function fillChapters(){
  const bi = +$('pkBook').value; const n = BD.BOOKS[bi][4]; const cur = $('pkCh').value;
  $('pkCh').innerHTML = Array.from({length:n},(_,i)=>`<option value="${i+1}">${BD.t('chapter')} ${i+1}</option>`).join('');
  $('pkCh').value = (cur && +cur<=n) ? cur : 1;
}
$('pkBook').onchange = () => { $('pkCh').value = ''; fillChapters(); $('pkFrom').value=''; $('pkTo').value=''; };
$('btnFetch').onclick = () => fillPassage(+$('pkBook').value, +$('pkCh').value, +$('pkFrom').value||1, +$('pkTo').value||0);

// ngôn ngữ
function applyLang(){
  document.documentElement.lang = BD.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { const v = BD.t(el.dataset.i18n); if(typeof v==='string') el.textContent = v; });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = BD.t(el.dataset.i18nPh));
  $('btnLang').innerHTML = BD.lang==='en' ? 'VI | <b>EN</b>' : '<b>VI</b> | EN';
  [...$('genre').options].slice(1).forEach(o => { const G = BD.GENRES[o.value]; o.textContent = G.icon+' '+(BD.lang==='en'?G.en:G.vi); });
  document.title = BD.t('title');
  fillBooks(); fillChapters(); netState();
}
$('btnLang').onclick = () => { BD.lang = BD.lang==='en' ? 'vi' : 'en'; localStorage.setItem('bd.lang', BD.lang); $('text').value=''; $('ref').value=''; status(''); applyLang(); };

// hiển thị
function fit(){
  const host = $('sheetHost'); if(!host.firstChild) return;
  const pageW = 793.7; const avail = $('viewport').clientWidth;
  const s = zoomed ? 1 : Math.min(1.25, avail / pageW);
  $('viewport').style.overflowX = zoomed ? 'auto' : 'hidden';
  host.style.transform = `scale(${s})`; host.style.width = pageW+'px';
  $('viewport').style.height = (host.scrollHeight * s) + 'px';
}
addEventListener('resize', fit);
function show(map){
  current = map;
  $('sheetHost').innerHTML = BD.render(map);
  if(map.lang==='en') BD.translateDom($('sheetHost'));
  $('inputPane').hidden = true; $('outPane').hidden = false;
  const G = BD.GENRES[map.genre];
  const en = map.lang==='en';
  const info = () => {
    const rep = map._report || []; const blanks = rep.filter(r=>!r.filled).length;
    const pages = $('sheetHost').querySelectorAll('.page').length;
    const done = en ? `✓ all ${rep.length} sections · ${pages} pages${blanks?` · ${blanks} left for you to fill in`:''}` : `✓ đủ ${rep.length}/${rep.length} phần · ${pages} trang${blanks?` · ${blanks} phần có chỗ để tự ghi`:''}`;
    $('outInfo').textContent = `${map.ref} · ${G.icon} ${en?G.en:G.vi} · ${map.source==='ai'?(en?'full scholarly map':'bản học thuật đầy đủ'):(en?'automatic outline':'bản khung tự động')} · ${done}`;
  };
  const refit = () => { BD.fitPages($('sheetHost')); fit(); info(); };
  refit(); document.fonts && document.fonts.ready.then(refit);
  scrollTo(0,0); requestAnimationFrame(fit); setTimeout(fit, 300);
  document.fonts && document.fonts.ready.then(fit);
}
$('btnZoom').onclick = () => { zoomed = !zoomed; $('btnZoom').textContent = zoomed ? BD.t('zoomOut') : BD.t('zoomIn'); fit(); };
$('btnBack').onclick = () => { $('outPane').hidden = true; $('inputPane').hidden = false; };

function readInput(){
  const ref = $('ref').value.trim(), text = $('text').value.trim();
  if(!text){ status(BD.t('noText'), true); return null; }
  return { ref, text, genre: $('genre').value || undefined };
}

// OFFLINE
$('btnOffline').onclick = async () => {
  const inp = readInput(); if(!inp) return;
  await BD.ready();
  try { const m = BD.analyze(inp.ref, inp.text, inp.genre); status(''); show(m); }
  catch(e){ console.error(e); status('Không phân tích được: '+e.message, true); }
};

function mergeAI(base, ai, forced){
  const g = forced || (BD.GENRES[ai.genre] ? ai.genre : base.genre);
  const merged = Object.assign({}, base, ai, { source:'ai', genre: g, ref: base.ref, verses: base.verses, verseCount: base.verseCount, method: BD.methodFor(g, base.lang), genreScores: base.genreScores, created: new Date().toISOString(), context: Object.assign({}, base.context||{}, ai.context||{}), intertext: Object.assign({}, base.intertext||{}, ai.intertext||{}), wordStudy: (ai.wordStudy&&ai.wordStudy.length)?ai.wordStudy:base.wordStudy, people: (ai.people&&ai.people.length)?ai.people:base.people });
  if(!ai.keywords || !ai.keywords.length) merged.keywords = base.keywords;
  delete merged.id;
  return merged;
}

// MIỄN PHÍ: sao chép lời nhắc sang Claude, dán kết quả lại
let pending = null;
$('btnClaude').onclick = async () => {
  const inp = readInput(); if(!inp) return;
  await BD.ready();
  const base = BD.analyze(inp.ref, inp.text, inp.genre);
  pending = { inp, base };
  $('promptBox').value = BD.buildPrompt(base.ref, inp.text, base);
  $('answerBox').value = ''; $('claudeStatus').textContent = '';
  $('dlgClaude').showModal();
};
$('btnCopy').onclick = async () => {
  const t = $('promptBox').value;
  try { await navigator.clipboard.writeText(t); }
  catch(_){ $('promptBox').focus(); $('promptBox').select(); document.execCommand('copy'); }
  $('btnCopy').textContent = '✓ Đã sao chép'; setTimeout(()=>$('btnCopy').textContent='📋 Sao chép lời nhắc', 2500);
};
$('btnDrawAnswer').onclick = () => {
  if(!pending) return;
  try {
    const ai = BD.extractJson($('answerBox').value);
    const merged = mergeAI(pending.base, ai, pending.inp.genre);
    saveToLib(merged, true); $('dlgClaude').close(); status('Đã vẽ bản đồ đầy đủ và lưu vào Thư viện.'); show(merged);
  } catch(e){
    $('claudeStatus').textContent = 'Chưa đọc được: ' + e.message + ' Hãy chắc là đã dán TRỌN câu trả lời (bấm nút Copy của khối mã). Nếu câu trả lời bị cắt ngang, nhắn Claude “tiếp tục” rồi dán cả hai phần.';
    $('claudeStatus').classList.add('err');
  }
};

// AI bằng khóa API (nâng cao)
let aborter = null;
$('btnAI').onclick = async () => {
  const inp = readInput(); if(!inp) return; $('dlgClaude').open && $('dlgClaude').close();
  const key = localStorage.getItem(LS_KEY);
  if(!key){ $('dlgSet').showModal(); status('Hãy nhập khóa API trong Cài đặt trước.', true); return; }
  await BD.ready();
  const base = BD.analyze(inp.ref, inp.text, inp.genre);
  $('btnAI').disabled = true; aborter = new AbortController();
  const t0 = Date.now();
  status(`<span class="busy"></span>AI đang đọc và phân tích ${base.ref}… (thường 1–3 phút)`);
  try {
    const { aiAnalyze } = await window.loadAI();
    const ai = await aiAnalyze({ apiKey: key, ref: base.ref, text: inp.text, hint: base, effort: localStorage.getItem(LS_EFF)||'high', signal: aborter.signal,
      onProgress: n => status(`<span class="busy"></span>AI đang viết bản đồ… ${Math.round(n/100)/10}k ký tự · ${Math.round((Date.now()-t0)/1000)} giây`) });
    const merged = mergeAI(base, ai, inp.genre);
    status(`Xong sau ${Math.round((Date.now()-t0)/1000)} giây. Bản đồ đã được lưu tự động vào Thư viện.`);
    saveToLib(merged, true); show(merged);
  } catch(e){
    console.error(e);
    let msg = e.message;
    try { const mod = await window.loadAI(); msg = mod.errorText(e); } catch(_){}
    status('AI chưa làm được: '+msg+' Anh vẫn có thể bấm “Vẽ bản đồ (không cần mạng)”.', true);
  } finally { updateAIButton(); }
};

// cài đặt
$('btnSet').onclick = () => { $('apiKey').value = localStorage.getItem(LS_KEY)||''; $('effort').value = localStorage.getItem(LS_EFF)||'high'; $('dlgSet').showModal(); };
$('btnSaveKey').onclick = () => { const k = $('apiKey').value.trim(); if(k) localStorage.setItem(LS_KEY, k); else localStorage.removeItem(LS_KEY); localStorage.setItem(LS_EFF, $('effort').value); status(k?'Đã lưu khóa API trên máy này.':'Đã xóa khóa API.'); };

// thư viện
const lib = () => { try { return JSON.parse(localStorage.getItem(LS_LIB)||'[]'); } catch(_){ return []; } };
function saveToLib(m, quiet){
  const L = lib(); const id = m.id || ('m'+Date.now()); m.id = id;
  const i = L.findIndex(x=>x.id===id); const entry = JSON.parse(JSON.stringify(m)); delete entry.method;
  if(i>=0) L[i] = entry; else L.unshift(entry);
  try { localStorage.setItem(LS_LIB, JSON.stringify(L.slice(0,200))); if(!quiet) flash('Đã lưu vào Thư viện.'); }
  catch(e){ flash('Bộ nhớ máy đầy; hãy xóa bớt bản đồ cũ.'); }
}
function flash(t){ $('outInfo').textContent = t; setTimeout(()=>current&&show(current), 1800); }
$('btnSave').onclick = () => current && saveToLib(current);
function renderLib(){
  const L = lib();
  $('libList').innerHTML = L.length ? L.map(m => `<div class="it"><div style="flex:1"><b>${m.ref}</b> <span>${BD.GENRES[m.genre]?.icon||''} ${BD.GENRES[m.genre]?.vi||''} · ${m.sample?'bản mẫu':m.source==='ai'?'AI':'khung'} · ${new Date(m.created).toLocaleDateString('vi-VN')}</span></div><button class="primary" data-open="${m.id}">Mở</button><button class="ghost" data-del="${m.id}">Xóa</button></div>`).join('') : '<p class="small">Chưa có bản đồ nào. Bản đồ AI được lưu tự động; bản khung thì bấm 💾 Lưu.</p>';
  $('libList').querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const m = lib().find(x=>x.id===b.dataset.open); m.method = BD.methodFor(m.genre, m.lang); $('dlgLib').close(); show(m); });
  $('libList').querySelectorAll('[data-del]').forEach(b => b.onclick = (e) => { e.preventDefault(); if(confirm('Xóa bản đồ này?')){ localStorage.setItem(LS_LIB, JSON.stringify(lib().filter(x=>x.id!==b.dataset.del))); renderLib(); } });
}
$('btnLib').onclick = () => { renderLib(); $('dlgLib').showModal(); };
$('importFile').onchange = async (e) => {
  const f = e.target.files[0]; if(!f) return;
  try { const data = JSON.parse(await f.text()); const arr = Array.isArray(data) ? data : [data];
    arr.forEach(m => { if(!m.genre || !BD.GENRES[m.genre]) throw new Error('tệp không phải bản đồ'); m.id = m.id || ('m'+Date.now()+Math.random().toString(36).slice(2,6)); m.source = m.source || 'ai'; saveToLib(m, true); });
    renderLib(); } catch(err){ alert('Không nhập được: '+err.message); }
  e.target.value = '';
};

// in & xuất
$('btnPrint').onclick = () => { const host = $('sheetHost'); const t = host.style.transform; host.style.transform = 'none'; print(); host.style.transform = t; };
addEventListener('afterprint', fit);
$('btnExport').onclick = () => {
  if(!current) return; const data = JSON.parse(JSON.stringify(current)); delete data.method;
  const blob = new Blob([JSON.stringify(data, null, 1)], { type:'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'ban-do-' + BD.util.norm(current.ref).slice(0,40) + '.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
};

applyLang();

// cài app offline
if('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
/* Khi in: khổ giấy khác màn hình, nên co lại từng trang cho vừa A4 */
(function(){ const refit = () => { const h = document.getElementById('sheetHost'); if(h && h.firstChild) BD.fitPages(h); };
  addEventListener('beforeprint', refit); addEventListener('afterprint', refit);
  try { matchMedia('print').addEventListener('change', refit); } catch(e){} })();
