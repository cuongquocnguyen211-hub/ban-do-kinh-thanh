/* Giao diện app: nhập bản văn → một nút vẽ bản đồ (không cần mạng) → xem, lưu, in. */
(function(){
const BD = window.BD; const $ = id => document.getElementById(id);
const LS_LIB = 'bd.library';
try { localStorage.removeItem('bd.apiKey'); localStorage.removeItem('bd.effort'); } catch(_){}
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
  $('pkCh').innerHTML = `<option value="0">${BD.t('wholeBook')}</option>` + Array.from({length:n},(_,i)=>`<option value="${i+1}">${BD.t('chapter')} ${i+1}</option>`).join('');
  $('pkCh').value = (cur!=='' && cur!=null && +cur<=n) ? cur : 1;
  syncBookMode();
}
$('pkBook').onchange = () => { $('pkCh').value = ''; fillChapters(); $('pkFrom').value=''; $('pkTo').value=''; };
// chọn “Cả sách”: vẽ bản đồ cho toàn bộ sách
let bookPick = null;
function syncBookMode(){ const whole = $('pkCh').value==='0'; $('pkFrom').disabled = $('pkTo').disabled = whole; if(!whole) bookPick = null; }
function pickWholeBook(bi){
  bookPick = bi; const b = BD.BOOKS[bi]; const nm = BD.lang==='en' ? b[2] : b[1];
  $('ref').value = nm; $('text').value = BD.t('wholeBookText')(nm, b[4]); $('pkFrom').value=''; $('pkTo').value='';
  status(BD.t('wholeBookReady')(nm, b[4]));
}
$('pkCh').onchange = () => { syncBookMode(); if($('pkCh').value==='0') pickWholeBook(+$('pkBook').value); };
$('ref').addEventListener('input', () => { bookPick = null; }); $('text').addEventListener('input', () => { bookPick = null; });
$('btnFetch').onclick = () => $('pkCh').value==='0' ? pickWholeBook(+$('pkBook').value) : fillPassage(+$('pkBook').value, +$('pkCh').value, +$('pkFrom').value||1, +$('pkTo').value||0);

// ngôn ngữ
function applyLang(){
  document.documentElement.lang = BD.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { const v = BD.t(el.dataset.i18n); if(typeof v==='string') el.textContent = v; });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = BD.t(el.dataset.i18nPh));
  $('btnLang').innerHTML = BD.lang==='en' ? 'VI | <b>EN</b>' : '<b>VI</b> | EN';
  [...$('genre').options].slice(1).forEach(o => { const G = BD.GENRES[o.value]; o.textContent = G.icon+' '+(BD.lang==='en'?G.en:G.vi); });
  document.title = BD.t('title');
  fillBooks(); fillChapters();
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
    $('outInfo').textContent = `${map.ref} · ${G.icon} ${en?G.en:G.vi} · ${done}`;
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

// VẼ BẢN ĐỒ (một nút, không cần mạng)
$('btnOffline').onclick = async () => {
  if(bookPick !== null){
    status(`<span class="busy"></span>${BD.t('bookBusy')}`);
    await BD.ready(); await new Promise(r => setTimeout(r, 30));
    try { const m = BD.analyzeBook(bookPick); status(''); show(m); }
    catch(e){ console.error(e); status('Không phân tích được: '+e.message, true); }
    return;
  }
  const inp = readInput(); if(!inp) return;
  await BD.ready();
  try { const m = BD.analyze(inp.ref, inp.text, inp.genre); status(''); show(m); }
  catch(e){ console.error(e); status('Không phân tích được: '+e.message, true); }
};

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
if('serviceWorker' in navigator && location.protocol !== 'file:'){
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if(hadSW && !reloaded){ reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(()=>{});
}
})();
/* Khi in: khổ giấy khác màn hình, nên co lại từng trang cho vừa A4 */
(function(){ const refit = () => { const h = document.getElementById('sheetHost'); if(h && h.firstChild) BD.fitPages(h); };
  addEventListener('beforeprint', refit); addEventListener('afterprint', refit);
  try { matchMedia('print').addEventListener('change', refit); } catch(e){} })();
