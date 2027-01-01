(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <div class="drop" id="drop"><b>🖼️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
    <div class="row" style="margin-top:11px">
      <button class="btn ghost" id="rotL" style="margin-top:0;padding:10px 4px;font-size:13px">${esc(L.rotL||'')}</button>
      <button class="btn ghost" id="r180" style="margin-top:0;padding:10px 4px;font-size:13px">${esc(L.r180||'')}</button>
      <button class="btn ghost" id="rotR" style="margin-top:0;padding:10px 4px;font-size:13px">${esc(L.rotR||'')}</button>
    </div>
    <div class="field" style="margin-top:12px;margin-bottom:0">
      <label style="display:flex;justify-content:space-between;align-items:center"><span>${esc(L.fine||'')}</span><b id="fdeg" style="color:var(--p)">0°</b></label>
      <input type="range" id="fine" min="-45" max="45" step="0.5" value="0">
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
  let src = null, srcW = 0, srcH = 0, quarter = 0, fine = 0;

  function angle(){ return quarter * 90 + fine; }
  function box(w, h, deg){
    const r = deg * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
    return {w: w * c + h * s, h: w * s + h * c};
  }
  function total(){
    let a = ((angle() % 360) + 360) % 360;
    return a;
  }
  function renderInto(cv, k){
    const deg = angle(), r = deg * Math.PI / 180;
    const b = box(srcW, srcH, deg);
    const W = Math.max(1, Math.round(b.w * k)), H = Math.max(1, Math.round(b.h * k));
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.save();
    x.translate(W / 2, H / 2);
    x.rotate(r);
    x.drawImage(src, -srcW * k / 2, -srcH * k / 2, srcW * k, srcH * k);
    x.restore();
    return {w: W, h: H};
  }
  function draw(){
    if(!src) return;
    const b = box(srcW, srcH, angle());
    const k = Math.min(1, 680 / Math.max(b.w, b.h));
    const o = renderInto($('#pv'), k);
    $('#fine').value = fine;
    $('#fdeg').textContent = (fine > 0 ? '+' : '') + fine.toFixed(fine % 1 === 0 ? 0 : 1) + '°';
    const full = box(srcW, srcH, angle());
    $('#info').textContent = (L.out || '') + ': ' + Math.round(full.w) + ' × ' + Math.round(full.h) + ' px · ' + (L.angle || '') + ' ' + Math.round(total()) + '°';
  }
  function setSource(st, name){
    src = st; srcW = st.naturalWidth || st.width; srcH = st.naturalHeight || st.height;
    quarter = 0; fine = 0;
    draw();
  }
  $('#drop').onclick = function(){
    pickFiles('image/*', false).then(function(fs){
      if(!fs.length) return;
      const f = fs[0];
      readImage(f).then(function(img){ setSource(img, f.name); }).catch(function(){ toast(T('err')); });
    });
  };
  $('#rotL').onclick = function(){ if(!src) return; quarter -= 1; draw(); };
  $('#rotR').onclick = function(){ if(!src) return; quarter += 1; draw(); };
  $('#r180').onclick = function(){ if(!src) return; quarter += 2; draw(); };
  $('#fine').oninput = function(){ fine = parseFloat(this.value) || 0; if(src) draw(); };
  $('#reset').onclick = function(){ if(!src) return; quarter = 0; fine = 0; draw(); };
  function save(kind){
    if(!src){ toast(T('err')); return; }
    const b = box(srcW, srcH, angle());
    const cv = document.createElement('canvas');
    const k = 1;
    renderInto(cv, k);
    const w = cv.width, h = cv.height;
    const deg = Math.round(total());
    if(kind === 'jpg'){
      const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
      const x2 = c2.getContext('2d'); x2.fillStyle = '#ffffff'; x2.fillRect(0, 0, w, h); x2.drawImage(cv, 0, 0);
      c2.toBlob(function(bl){ if(bl) saveBlob(bl, 'rotate-' + deg + 'deg-' + w + 'x' + h + '.jpg'); }, 'image/jpeg', 0.92);
    } else {
      cv.toBlob(function(bl){ if(bl) saveBlob(bl, 'rotate-' + deg + 'deg-' + w + 'x' + h + '.png'); }, 'image/png');
    }
  }
  $('#png').onclick = function(){ save('png'); };
  $('#jpg').onclick = function(){ save('jpg'); };
  const D = CFG.demo || {};
  if(isDemo()){
    const st = sampleCanvas(1200, 800, D.label || 'APK');
    setSource(st, 'demo-1200x800.jpg');
    quarter = (parseInt(D.step, 10) || 0) + (parseInt(D.turn, 10) || 0);
    fine = parseFloat(D.fine) || 0;
    draw();
  } else {
    $('#info').textContent = L.noimg || '';
  }
})();
