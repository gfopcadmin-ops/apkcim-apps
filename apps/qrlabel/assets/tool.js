(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `
  <div class="card">
    <h2>${esc(L.t1||'')}</h2>
    <div class="field"><label>${esc(L.data||'')}</label>
      <input type="text" id="data" placeholder="${esc(L.phData||'')}" autocomplete="off" spellcheck="false"></div>
    <div class="field"><label>${esc(L.ttl||'')}</label>
      <input type="text" id="ttl" placeholder="${esc(L.phTtl||'')}" autocomplete="off"></div>
    <div class="field"><label>${esc(L.sub||'')}</label>
      <input type="text" id="sub" placeholder="${esc(L.phSub||'')}" autocomplete="off"></div>
    <div class="field"><label>${esc(L.style||'')}</label>
      <div class="seg" id="style">
        <button data-v="card" class="on">${esc(L.st1||'')}</button>
        <button data-v="box">${esc(L.st2||'')}</button>
        <button data-v="strip">${esc(L.st3||'')}</button>
      </div></div>
  </div>
  <div class="card">
    <h2>${esc(L.t2||'')}</h2>
    <div class="preview" style="background:#e9edf2;padding:8px"><canvas id="cv" style="width:100%;height:auto;max-height:none;border-radius:8px"></canvas></div>
    <div class="note" id="dim"></div>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="cp">${esc(T('copy'))}</button>
      <button class="btn grad" id="dl">${esc(T('download'))}</button>
    </div>
    <div class="err" id="err"></div>
    <div class="note">${esc(L.hint||'')}</div>
  </div>`;
  let style = 'card', value = '';
  const ACCENT = (CFG.theme && CFG.theme[0]) || '#10B981';
  function seg(id, fn){ $$('#'+id+' button').forEach(function(b){ b.onclick = function(){ $$('#'+id+' button').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); fn(b.dataset.v); }; }); }
  function wrap(ctx, text, maxW, maxLines){
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = []; let cur = '';
    for(let i=0;i<words.length;i++){
      const w = words[i];
      const test = cur ? cur + ' ' + w : w;
      if(ctx.measureText(test).width <= maxW || !cur){ cur = test; }
      else { lines.push(cur); cur = w; }
    }
    if(cur) lines.push(cur);
    if(lines.length <= maxLines) return lines;
    const out = lines.slice(0, maxLines);
    let last = out[maxLines - 1];
    while(last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
    out[maxLines - 1] = last + '…';
    return out;
  }
  function cut(ctx, text, maxW){
    let t = String(text || '');
    if(ctx.measureText(t).width <= maxW) return t;
    while(t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  function qrAt(ctx, x, y, px, text){
    const qr = qrcode(0, 'M'); qr.addData(text, 'Byte'); qr.make();
    const n = qr.getModuleCount(), quiet = 3, total = n + quiet*2;
    const s = px / total;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, px, px);
    ctx.fillStyle = '#000000';
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect(Math.floor(x + (c+quiet)*s), Math.floor(y + (r+quiet)*s), Math.ceil(s), Math.ceil(s));
  }
  function roundRect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath(); }
  function render(){
    const cv = $('#cv'), ctx = cv.getContext('2d'), err = $('#err');
    err.style.display = 'none';
    const data = $('#data').value.trim(), ttl = $('#ttl').value.trim(), sub = $('#sub').value.trim();
    value = data;
    if(!data){
      cv.width = 640; cv.height = 200;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,640,200);
      ctx.fillStyle = '#98a2b3'; ctx.font = '600 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(L.empty || '', 320, 100);
      $('#dim').textContent = '';
      return;
    }
    let W, H;
    if(style === 'card'){ W = 640; H = 260; }
    else if(style === 'box'){ W = 480; H = 520; }
    else { W = 720; H = 160; }
    cv.width = W; cv.height = H; cv.style.aspectRatio = W + ' / ' + H;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    try{
      if(style === 'card'){
        qrAt(ctx, 26, 30, 200, data);
        ctx.fillStyle = ACCENT; ctx.fillRect(252, 42, 5, 176);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#0f172a'; ctx.font = '800 34px sans-serif';
        const tl = wrap(ctx, ttl, 356, 2);
        let y = 34 + 34;
        tl.forEach(function(l){ ctx.fillText(l, 274, y); y += 40; });
        ctx.fillStyle = '#475467'; ctx.font = '600 21px sans-serif';
        const sl = wrap(ctx, sub, 356, sub ? 3 : 0);
        y += (tl.length ? 4 : -6);
        sl.forEach(function(l){ ctx.fillText(l, 274, y + 26); y += 29; });
      } else if(style === 'box'){
        qrAt(ctx, 100, 34, 280, data);
        ctx.fillStyle = ACCENT; ctx.fillRect(216, 334, 48, 5);
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#0f172a'; ctx.font = '800 34px sans-serif';
        const tl = wrap(ctx, ttl, 420, 2);
        let y = 384;
        tl.forEach(function(l){ ctx.fillText(l, 240, y); y += 40; });
        ctx.fillStyle = '#475467'; ctx.font = '600 21px sans-serif';
        const sl = wrap(ctx, sub, 420, sub ? 3 : 0);
        y += 4;
        sl.forEach(function(l){ ctx.fillText(l, 240, y + 24); y += 29; });
      } else {
        qrAt(ctx, 20, 20, 120, data);
        ctx.fillStyle = ACCENT; ctx.fillRect(156, 30, 5, 100);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#0f172a'; ctx.font = '800 30px sans-serif';
        ctx.fillText(cut(ctx, ttl, 520), 176, 72);
        ctx.fillStyle = '#475467'; ctx.font = '600 20px sans-serif';
        ctx.fillText(cut(ctx, sub, 520), 176, 110);
      }
    }catch(e){
      err.style.display = 'block'; err.textContent = L.big || T('err');
      if(style !== 'strip'){ /* keep canvas as-is */ }
      return;
    }
    $('#dim').textContent = W + ' × ' + H + ' px';
  }
  seg('style', function(v){ style = v; render(); });
  ['data', 'ttl', 'sub'].forEach(function(k){ $('#' + k).addEventListener('input', render); });
  $('#cp').onclick = function(){ if(value) copyText(value); else toast(T('err')); };
  $('#dl').onclick = function(){
    if(!value){ toast(T('err')); return; }
    const cv = $('#cv');
    cv.toBlob(function(b){ if(b) saveBlob(b, 'label-qr.png'); }, 'image/png');
  };
  const D = CFG.demo || {};
  if(isDemo()){
    $('#data').value = D.data || CFG.demoText || '';
    $('#ttl').value = D.title || '';
    $('#sub').value = D.sub || '';
    if(D.style && document.querySelector('#style button[data-v="' + D.style + '"]')){
      style = D.style;
      $$('#style button').forEach(function(x){ x.classList.toggle('on', x.dataset.v === style); });
    }
  }
  render();
})();
