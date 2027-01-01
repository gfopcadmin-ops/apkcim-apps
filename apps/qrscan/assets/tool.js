(function(){
  const L = CFG.labels || {};
  const m = boot();
  let stream = null, timer = null, scanning = false;
  m.innerHTML = `<div class="card">
    <div class="preview" id="prev" style="min-height:0;background:transparent"></div>
    <div class="result" id="res" style="display:none"><div class="lbl">${esc(L.found||'')}</div><div class="big" id="resText" style="font-size:22px;word-break:break-all"></div><div class="sub" id="resType"></div></div>
    <div class="note" id="tip">${esc(L.tip||'')}</div>
  </div>
  <div class="card">
    <h2>${esc(L.scanImg||'')}</h2>
    <div class="drop" id="pick"><b>🖼️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
  </div>
  <div class="card">
    <h2>${esc(L.scanCam||'')}</h2>
    <video id="vid" class="cam" autoplay playsinline muted style="display:none"></video>
    <div class="row" style="margin-top:8px"><button class="btn grad" id="cam">📷 ${esc(T('camera'))}</button><button class="btn ghost" id="stop" style="display:none">${esc(T('stop'))}</button></div>
    <div class="note" id="camNote"></div>
  </div>`;
  function showResult(text){
    $('#res').style.display = 'block'; $('#resText').textContent = text;
    $('#resType').textContent = /^https?:\/\//i.test(text) ? (L.link||'URL') : (/^[0-9+()\s-]{6,}$/.test(text) ? (L.textType||'') : (L.code||''));
    copyText(text);
  }
  function decodeCanvas(cv){
    const c = cv.getContext('2d'); const d = c.getImageData(0, 0, cv.width, cv.height);
    return jsQR(d.data, cv.width, cv.height, {inversionAttempts:'attemptBoth'});
  }
  function decodeImage(img){
    const max = 1200; let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    const s = Math.min(1, max / Math.max(w, h)); w = Math.round(w*s); h = Math.round(h*s);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
    return decodeCanvas(cv);
  }
  function decodeBlob(blob, name, preview){
    return readImage(blob).then(function(img){ if(preview){ const p = $('#prev'); p.innerHTML = ''; img.style.maxHeight='190px'; img.style.borderRadius='12px'; p.appendChild(img); } const r = decodeImage(img); if(r && r.data){ showResult(r.data); } else { toast(L.noCode||T('err')); } }).catch(function(){ toast(T('err')); });
  }
  $('#pick').onclick = function(){ pickFiles('image/*', false).then(function(fs){ if(fs.length) decodeBlob(fs[0], fs[0].name, true); }); };
  function stopStream(){ scanning = false; clearInterval(timer); if(stream){ stream.getTracks().forEach(t=>t.stop()); stream = null; } const v=$('#vid'); v.srcObject = null; v.style.display='none'; $('#stop').style.display='none'; $('#cam').style.display='flex'; }
  function startCam(){
    const note = $('#camNote'); note.textContent = '';
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ note.textContent = L.camErr || 'Camera unavailable'; return; }
    navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}, audio:false}).then(function(s){
      stream = s; const v = $('#vid'); v.srcObject = s; v.style.display='block'; v.play().catch(function(){});
      $('#cam').style.display='none'; $('#stop').style.display='flex'; scanning = true;
      const cv = document.createElement('canvas');
      timer = setInterval(function(){
        if(!scanning || v.readyState < 2) return;
        const w = 640, h = Math.max(1, Math.round(v.videoHeight * w / (v.videoWidth||w))); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(v, 0, 0, w, h);
        const r = decodeCanvas(cv); if(r && r.data){ showResult(r.data); stopStream(); }
      }, 260);
    }).catch(function(e){ note.textContent = (L.camErr||'') + ' (' + (e.name||e.message||e) + ')'; });
  }
  $('#cam').onclick = startCam; $('#stop').onclick = stopStream;
  if(isDemo()){
    try{
      const qr = qrcode(0, 'M'); const text = CFG.demoText || 'https://apkaja.com'; qr.addData(text, 'Byte'); qr.make();
      const n = qr.getModuleCount(), quiet = 4, total = n + quiet*2, cell = 8, dim = total * cell;
      const cv = document.createElement('canvas'); cv.width = dim; cv.height = dim; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0,0,dim,dim); c.fillStyle = '#000';
      for(let r=0;r<n;r++) for(let cc=0;cc<n;cc++) if(qr.isDark(r,cc)) c.fillRect((cc+quiet)*cell, (r+quiet)*cell, cell, cell);
      cv.toBlob(function(b){ decodeBlob(b, 'qrcode.png', false); }, 'image/png');
    }catch(e){}
  }
})();
