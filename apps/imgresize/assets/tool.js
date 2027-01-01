(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="drop" id="drop"><b>🖼️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
    <div class="note" id="name"></div>
    <div class="row" style="margin-top:12px">
      <div class="field"><label>${esc(L.width||'W')} (px)</label><input type="number" id="w" inputmode="numeric" min="1" max="10000"></div>
      <div class="field"><label>${esc(L.height||'H')} (px)</label><input type="number" id="h" inputmode="numeric" min="1" max="10000"></div>
    </div>
    <label class="switch"><span>${esc(L.lock||'')}</span><input type="checkbox" id="lock" checked></label>
    <div class="seg" id="pct" style="margin-top:4px"><button data-v="100" class="on">100%</button><button data-v="75">75%</button><button data-v="50">50%</button><button data-v="25">25%</button></div>
  </div>
  <div class="card">
    <div class="preview" id="prev"></div>
    <div class="result" style="margin-top:11px"><div class="lbl">${esc(L.newDim||'')}</div><div class="big" id="big">—</div><div class="sub" id="sub"></div></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="png">PNG</button><button class="btn grad" id="jpg">JPG</button></div>
    <div class="err" id="err"></div>
  </div>`;
  let state = null, ratio = 1, lock = true, silent = false, outBlob = null;
  function setDims(w,h){ silent = true; $('#w').value = w; $('#h').value = h; silent = false; }
  function accept(img, name, size){
    state = {img, name, size, w: img.naturalWidth||img.width, h: img.naturalHeight||img.height}; ratio = state.w / state.h;
    $('#name').textContent = name + ' · ' + state.w + '×' + state.h + ' · ' + bytes(size);
    setDims(state.w, state.h); render(); $('#err').style.display='none';
  }
  $('#w').oninput = function(){ if(silent || !state) return; clearOn(); const w = parseInt(this.value)||0; if(lock && w>0) setDims(w, Math.max(1, Math.round(w / ratio))); render(); };
  $('#h').oninput = function(){ if(silent || !state) return; clearOn(); const h = parseInt(this.value)||0; if(lock && h>0) setDims(Math.max(1, Math.round(h * ratio)), h); render(); };
  $('#lock').onchange = function(){ lock = this.checked; };
  $$('#pct button').forEach(b => b.onclick = function(){ $$('#pct button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); if(!state) return; clearOn(); const p = +b.dataset.v/100; setDims(Math.max(1,Math.round(state.w*p)), Math.max(1,Math.round(state.h*p))); render(); });
  function clearOn(){ $$('#pct button').forEach(x=>x.classList.remove('on')); outBlob = null; }
  function render(){
    if(!state) return;
    const w = Math.max(1, Math.min(10000, parseInt($('#w').value)||state.w)), h = Math.max(1, Math.min(10000, parseInt($('#h').value)||state.h));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(state.img, 0, 0, w, h);
    const prev = $('#prev'); prev.innerHTML = ''; cv.style.maxHeight = '210px'; prev.appendChild(cv); const pv = cv;
    $('#big').innerHTML = w + ' × ' + h; $('#sub').textContent = state.w + '×' + state.h + ' → ' + w + '×' + h + ' (' + num(w/state.w*100,0) + '%)';
    cv.toBlob(function(b){ if(b){ outBlob = {jpg: b, cv: pv, w, h}; $('#err').style.display='none'; } }, 'image/jpeg', 0.92);
    pv.dataset.w = w;
  }
  $('#drop').onclick = function(){ pickFiles('image/*', false).then(function(fs){ if(!fs.length) return; const f = fs[0]; readImage(f).then(img => accept(img, f.name, f.size)).catch(()=>toast(T('err'))); }); };
  function save(type){
    if(!state) return; const w = Math.max(1, parseInt($('#w').value)||state.w), h = Math.max(1, parseInt($('#h').value)||state.h);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    if(type === 'jpg'){ c.fillStyle = '#fff'; c.fillRect(0,0,w,h); }
    c.imageSmoothingQuality = 'high'; c.drawImage(state.img, 0, 0, w, h);
    const base = (state.name||'imagem').replace(/\.[^.]+$/, '');
    downloadCanvas(cv, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.92, base + '-' + w + 'x' + h + '.' + (type==='jpg'?'jpg':'png'));
  }
  $('#png').onclick = () => save('png'); $('#jpg').onclick = () => save('jpg');
  if(isDemo()){ const cv = sampleCanvas(1200, 800, 'APK'); cv.toBlob(function(b){ readImage(b).then(img => { accept(img, 'banner-1200x800.png', b.size); setDims(800, Math.round(800*800/1200*0+533)); $('#w').value = 800; $('#h').value = 533; $$('#pct button').forEach(x=>x.classList.remove('on')); render(); }); }, 'image/png'); }
})();
