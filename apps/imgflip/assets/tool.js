(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <div class="drop" id="drop"><b>🖼️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
    <div class="field" style="margin-top:12px;margin-bottom:0"><label>${esc(L.mode||'')}</label>
      <div class="seg" id="seg">
        <button id="fh">${esc(L.h||'')}</button>
        <button id="fv">${esc(L.v||'')}</button>
      </div>
    </div>
    <div class="note" id="info"></div>
  </div>
  <div class="card">
    <h2>${esc(L.t2||'')}</h2>
    <div class="preview" style="background:#141c2b;padding:6px;min-height:140px"><canvas id="pv" style="width:100%;height:auto;max-height:none;border-radius:10px"></canvas></div>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="reset" style="font-size:13px;padding:11px 6px">${esc(L.reset||'')}</button>
      <button class="btn ghost" id="png">PNG</button>
      <button class="btn grad" id="jpg">JPG</button>
    </div>
    <div class="note">${esc(L.hint||'')}</div>
  </div>`;
  let src = null, srcW = 0, srcH = 0, fh = false, fv = false;

  function drawTo(cv, w, h){
    cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    x.clearRect(0, 0, w, h);
    x.save();
    x.translate(fh ? w : 0, fv ? h : 0);
    x.scale(fh ? -1 : 1, fv ? -1 : 1);
    x.drawImage(src, 0, 0, w, h);
    x.restore();
  }
  function stateWord(){
    if(fh && fv) return L.hv || 'H+V';
    if(fh) return L.h || 'H';
    if(fv) return L.v || 'V';
    return L.plain || '';
  }
  function paint(){
    if(!src) return;
    const k = Math.min(1, 720 / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * k)), h = Math.max(1, Math.round(srcH * k));
    drawTo($('#pv'), w, h);
    $('#fh').classList.toggle('on', fh);
    $('#fv').classList.toggle('on', fv);
    $('#info').textContent = (L.out || '') + ': ' + srcW + ' × ' + srcH + ' px · ' + stateWord();
  }
  function setSource(st){
    src = st; srcW = st.naturalWidth || st.width; srcH = st.naturalHeight || st.height;
    fh = false; fv = false;
    paint();
  }
  $('#drop').onclick = function(){
    pickFiles('image/*', false).then(function(fs){
      if(!fs.length) return;
      const f = fs[0];
      readImage(f).then(function(img){ setSource(img); }).catch(function(){ toast(T('err')); });
    });
  };
  $('#fh').onclick = function(){ if(!src) return; fh = !fh; paint(); };
  $('#fv').onclick = function(){ if(!src) return; fv = !fv; paint(); };
  $('#reset').onclick = function(){ if(!src) return; fh = false; fv = false; paint(); };
  function save(kind){
    if(!src){ toast(T('err')); return; }
    const cv = document.createElement('canvas');
    drawTo(cv, srcW, srcH);
    const tag = (fh ? 'h' : '') + (fv ? 'v' : '') || 'x';
    const base = 'flip-' + tag + '-' + srcW + 'x' + srcH;
    if(kind === 'jpg'){
      const c2 = document.createElement('canvas'); c2.width = srcW; c2.height = srcH;
      const x2 = c2.getContext('2d'); x2.fillStyle = '#ffffff'; x2.fillRect(0, 0, srcW, srcH); x2.drawImage(cv, 0, 0);
      c2.toBlob(function(bl){ if(bl) saveBlob(bl, base + '.jpg'); }, 'image/jpeg', 0.92);
    } else {
      cv.toBlob(function(bl){ if(bl) saveBlob(bl, base + '.png'); }, 'image/png');
    }
  }
  $('#png').onclick = function(){ save('png'); };
  $('#jpg').onclick = function(){ save('jpg'); };
  const D = CFG.demo || {};
  if(isDemo()){
    const st = sampleCanvas(1200, 800, D.label || 'APK');
    setSource(st);
    fh = D.h !== false; fv = !!D.v;
    paint();
  } else {
    $('#info').textContent = L.noimg || '';
  }
})();
