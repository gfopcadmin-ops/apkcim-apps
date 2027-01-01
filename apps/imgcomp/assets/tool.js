(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="drop" id="drop"><b>🖼️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
    <div class="note" id="name"></div>
    <div class="field" style="margin-top:12px"><label>${esc(L.quality||'')}: <b id="qv">72%</b></label><input type="range" id="q" min="20" max="95" step="1" value="72"></div>
    <div class="field"><label>${esc(L.maxw||'')}</label><div class="seg" id="mw"><button data-v="0" class="on">${esc(L.orig||'')}</button><button data-v="1920">1920</button><button data-v="1280">1280</button><button data-v="800">800</button></div></div>
  </div>
  <div class="card">
    <div class="result"><div class="lbl">${esc(L.savedPct||'')}</div><div class="big" id="big">—</div><div class="sub" id="sub"></div></div>
    <div class="stat" style="margin-top:10px"><div class="tile"><b id="oldS">—</b><span>${esc(L.originalSize||'')}</span></div><div class="tile"><b id="newS">—</b><span>${esc(L.newSize||'')}</span></div><div class="tile"><b id="dim">—</b><span>${esc(L.dimensions||'')}</span></div></div>
    <div class="preview" id="prev" style="margin-top:11px"></div>
    <button class="btn grad" id="dl" disabled>${esc(T('download'))}</button>
    <div class="err" id="err"></div>
  </div>`;
  let state = null, maxW = 0, outBlob = null, outCv = null, q = 72;
  $$('#mw button').forEach(b => b.onclick = function(){ $$('#mw button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); maxW = +b.dataset.v; run(); });
  $('#q').oninput = function(){ q = +this.value; $('#qv').textContent = q + '%'; debounceRun(); };
  let t; function debounceRun(){ clearTimeout(t); t = setTimeout(run, 180); }
  function accept(img, name, size){
    state = {img, name, size, w: img.naturalWidth||img.width, h: img.naturalHeight||img.height};
    $('#name').textContent = name + ' · ' + state.w + '×' + state.h + ' · ' + bytes(size);
    $('#err').style.display = 'none'; run();
  }
  function run(){
    if(!state) return;
    try{
      let w = state.w, h = state.h;
      if(maxW && w > maxW){ h = Math.round(h * maxW / w); w = maxW; }
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0,0,w,h); c.imageSmoothingQuality = 'high'; c.drawImage(state.img, 0, 0, w, h);
      outCv = cv;
      cv.toBlob(function(blob){
        if(!blob){ $('#err').style.display='block'; $('#err').textContent = T('err'); return; }
        outBlob = blob; const saved = Math.max(0, (1 - blob.size / state.size) * 100);
        $('#big').innerHTML = (saved >= 0 ? '' : '−') + num(Math.abs(saved), 1) + '<small>%</small>';
        $('#oldS').textContent = bytes(state.size); $('#newS').textContent = bytes(blob.size); $('#dim').textContent = w + '×' + h;
        $('#sub').textContent = state.w + '×' + state.h + ' → ' + w + '×' + h + ' · JPEG ' + q + '%';
        const prev = $('#prev'); prev.innerHTML = ''; cv.style.maxHeight = '220px'; prev.appendChild(cv);
        $('#dl').disabled = false;
      }, 'image/jpeg', q/100);
    }catch(e){ $('#err').style.display='block'; $('#err').textContent = String(e.message||e); }
  }
  $('#drop').onclick = function(){ pickFiles('image/*', false).then(function(fs){ if(!fs.length) return; const f = fs[0]; readImage(f).then(img => accept(img, f.name, f.size)).catch(()=>{ toast(T('err')); }); }); };
  $('#dl').onclick = function(){ if(outBlob){ const base = (state.name||'imagem').replace(/\.[^.]+$/, ''); const b2 = outBlob; saveBlob(b2, base + '-comprimida.jpg'); } };
  if(isDemo()){
    const cv = sampleCanvas(1600, 1067, 'APK'); cv.toBlob(function(b){ readImage(b).then(img => accept(img, 'foto-paisagem.jpg', b.size)); }, 'image/jpeg', 0.92);
  }
})();
