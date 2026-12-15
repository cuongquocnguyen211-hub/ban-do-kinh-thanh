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
function netState(){ const on = navigator.onLine; $('net').textContent = on ? '● Có mạng' : '● Không mạng'; $('net').classList.toggle('off', !on); updateAIButton(); }
function updateAIButton(){ $('btnAI').disabled = !navigator.onLine; }
addEventListener('online', netState); addEventListener('offline', netState); netState();

function status(msg, err){ $('status').innerHTML = msg || ''; $('status').classList.toggle('err', !!err); }

// mẫu
document.querySelectorAll('[data-sample]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const s = BD_SAMPLES[a.dataset.sample]; $('ref').value = s.ref; $('text').value = s.text; status('Đã dán bản văn mẫu (bản 1926).'); }));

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
  const refit = () => { BD.fitPages($('sheetHost')); fit(); };
  refit(); document.fonts && document.fonts.ready.then(refit);
  $('inputPane').hidden = true; $('outPane').hidden = false;
  const G = BD.GENRES[map.genre];
  $('outInfo').textContent = `${map.ref} · ${G.icon} ${G.vi} · ${map.source==='ai'?'bản học thuật (AI)':'bản khung tự động'}`;
  scrollTo(0,0); requestAnimationFrame(fit); setTimeout(fit, 300);
  document.fonts && document.fonts.ready.then(fit);
}
$('btnZoom').onclick = () => { zoomed = !zoomed; $('btnZoom').textContent = zoomed ? '🔍 Thu nhỏ' : '🔍 Phóng to'; fit(); };
$('btnBack').onclick = () => { $('outPane').hidden = true; $('inputPane').hidden = false; };

function readInput(){
  const ref = $('ref').value.trim(), text = $('text').value.trim();
  if(!text){ status('Hãy dán bản văn Kinh Thánh trước.', true); return null; }
  return { ref, text, genre: $('genre').value || undefined };
}

// OFFLINE
$('btnOffline').onclick = () => {
  const inp = readInput(); if(!inp) return;
  try { const m = BD.analyze(inp.ref, inp.text, inp.genre); status(''); show(m); }
  catch(e){ console.error(e); status('Không phân tích được: '+e.message, true); }
};

function mergeAI(base, ai, forced){
  const g = forced || (BD.GENRES[ai.genre] ? ai.genre : base.genre);
  const merged = Object.assign({}, base, ai, { source:'ai', genre: g, ref: base.ref, verses: base.verses, verseCount: base.verseCount, method: BD.METHOD[g], genreScores: base.genreScores, created: new Date().toISOString() });
  if(!ai.keywords || !ai.keywords.length) merged.keywords = base.keywords;
  delete merged.id;
  return merged;
}

// MIỄN PHÍ: sao chép lời nhắc sang Claude, dán kết quả lại
let pending = null;
$('btnClaude').onclick = () => {
  const inp = readInput(); if(!inp) return;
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
  $('libList').querySelectorAll('[data-open]').forEach(b => b.onclick = () => { const m = lib().find(x=>x.id===b.dataset.open); m.method = BD.METHOD[m.genre]; $('dlgLib').close(); show(m); });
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

// cài app offline
if('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
