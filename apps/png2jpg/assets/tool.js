(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="drop" id="drop"><b>🔄 ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
    <div class="note" id="name"></div>
    <div class="field" style="margin-top:12px"><label>${esc(L.quality||'')}: <b id="qv">85%</b></label><input type="range" id="q" min="30" max="100" step="1" value="85"></div>
    <label class="switch"><span>${esc(L.white||'')}</span><input type="checkbox" id="bg" checked></label>
  </div>
  <div class="card">
    <div class="preview" id="prev"><span class="note">${esc(L.wait||'')}</span></div>
    <div class="stat" style="margin-top:11px"><div class="tile"><b id="dim">—</b><span>${esc(L.dimensions||'')}</span></div><div class="tile"><b id="oldS">—</b><span>PNG</span></div><div class="tile"><b id="newS">—</b><span>JPG</span></div></div>
    <button class="btn grad" id="dl" disabled style="margin-top:11px">${esc(L.saveJpg||'')}</button>
    <div class="err" id="err"></div>
  </div>`;
  let state = null, q = 85, timer;
  function run(){
    if(!state) return;
    const {cv: src, w, h} = state;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    if($('#bg').checked){ c.fillStyle = '#ffffff'; c.fillRect(0,0,w,h); }
    c.drawImage(src, 0, 0);
    cv.toBlob(function(b){
      if(!b){ $('#err').style.display='block'; $('#err').textContent=T('err'); return; }
      state.blob = b; $('#newS').textContent = bytes(b.size); $('#dim').textContent = w + '×' + h;
      const prev = $('#prev'); prev.innerHTML = ''; const im = new Image(); im.src = URL.createObjectURL(b); im.style.maxHeight='210px'; prev.appendChild(im);
      $('#dl').disabled = false; $('#err').style.display='none';
    }, 'image/jpeg', q/100);
  }
  function accept(img, name, size){
    const w = img.naturalWidth||img.width, h = img.naturalHeight||img.height;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0);
    state = {cv, name, w, h, oldSize: size};
    $('#name').textContent = name + ' · ' + bytes(size); $('#oldS').textContent = bytes(size); run();
  }
  $('#q').oninput = function(){ q = +this.value; $('#qv').textContent = q + '%'; clearTimeout(timer); timer = setTimeout(run, 150); };
  $('#bg').onchange = run;
  $('#drop').onclick = function(){ pickFiles('image/png,image/*', false).then(function(fs){ if(!fs.length) return; const f = fs[0]; readImage(f).then(img => accept(img, f.name, f.size)).catch(()=>toast(T('err'))); }); };
  $('#dl').onclick = function(){ if(state && state.blob) saveBlob(state.blob, (state.name||'imagem').replace(/\.[^.]+$/, '') + '.jpg'); };
  if(isDemo()){ const cv = sampleCanvas(1200, 800, 'PNG → JPG'); cv.toBlob(function(b){ readImage(b).then(img => accept(img, 'captura.png', b.size)); }, 'image/png'); }
})();
