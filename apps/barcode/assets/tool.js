(function(){
  const L = CFG.labels || {};
  const m = boot();
  let reader = null, active = false;
  m.innerHTML = `<div class="card">
    <div class="preview" id="prev" style="min-height:0;background:transparent"></div>
    <div class="result" id="res" style="display:none"><div class="lbl">${esc(L.found||'')}</div><div class="big" id="resText" style="font-size:24px;word-break:break-all"></div><div class="sub" id="resType"></div></div>
    <div class="note" id="tip">${esc(L.tip||'')}</div>
  </div>
  <div class="card">
    <h2>${esc(L.scanImg||'')}</h2>
    <div class="drop" id="pick"><b>🏷️ ${esc(L.pick||'')}</b>${esc(L.pickHint||'')}</div>
  </div>
  <div class="card">
    <h2>${esc(L.scanCam||'')}</h2>
    <video id="vid" class="cam" autoplay playsinline muted style="display:none"></video>
    <div class="row" style="margin-top:8px"><button class="btn grad" id="cam">📷 ${esc(T('camera'))}</button><button class="btn ghost" id="stop" style="display:none">${esc(T('stop'))}</button></div>
    <div class="note" id="camNote"></div>
  </div>`;
  const FORMATS = L.formats || {};
  function showResult(text, format){
    $('#res').style.display = 'block'; $('#resText').textContent = text;
    $('#resType').textContent = (format ? String(format).replace(/_/g,' ') : (L.code||'')) + ' · ' + Array.from(text).length + ' ' + (L.chars||'');
  }
  function stopCam(){
    active = false;
    if(reader){ try{ reader.reset(); }catch(e){} reader = null; }
    if(stream){ stream.getTracks().forEach(t=>t.stop()); stream = null; }
    const v = $('#vid'); v.srcObject = null; v.style.display='none'; $('#stop').style.display='none'; $('#cam').style.display='flex';
  }
  let stream = null;
  function startCam(){
    const note = $('#camNote'); note.textContent = '';
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ note.textContent = L.camErr || 'Camera unavailable'; return; }
    navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}, audio:false}).then(function(s){
      stream = s; const v = $('#vid'); v.srcObject = s; v.style.display='block'; v.play().catch(function(){});
      $('#cam').style.display='none'; $('#stop').style.display='flex'; active = true;
      const rd = new ZXing.BrowserMultiFormatReader(); reader = rd;
      rd.decodeFromVideoDevice(null, v, function(result, err, controls){
        if(!active) return;
        if(result){ showResult(result.getText(), result.getBarcodeFormat()); try{ controls.stop(); }catch(e){} stopCam(); }
      }).catch(function(e){ note.textContent = (L.camErr||'') + ' (' + (e.name||e.message||e) + ')'; });
    }).catch(function(e){ note.textContent = (L.camErr||'') + ' (' + (e.name||e.message||e) + ')'; });
  }
  function decodeImage(img, preview){
    const rd = reader || new ZXing.BrowserMultiFormatReader();
    if(!preview){ /* keep camera reader intact */ }
    return rd.decodeFromImageElement(img).then(function(r){ showResult(r.getText(), r.getBarcodeFormat()); }).catch(function(){ toast(L.noCode||T('err')); });
  }
  $('#pick').onclick = function(){ pickFiles('image/*', false).then(function(fs){ if(!fs.length) return; const f = fs[0]; readImage(f).then(function(img){ const p = $('#prev'); p.innerHTML=''; img.style.maxHeight='180px'; img.style.borderRadius='12px'; p.appendChild(img); decodeImage(img, true); }).catch(function(){ toast(T('err')); }); }); };
  $('#cam').onclick = startCam; $('#stop').onclick = stopCam;
  if(isDemo()){
    const cv = document.createElement('canvas');
    try{
      const code = CFG.demoText || '7501234567890';
      JsBarcode(cv, code, {format:'CODE_128', width:2.4, height:88, margin:14, displayValue:true, fontSize:19, font:'sans-serif', background:'#ffffff', lineColor:'#101828'});
      cv.toBlob(function(b){ readImage(b).then(function(img){ const p = $('#prev'); p.innerHTML=''; img.style.maxHeight='150px'; img.style.borderRadius='12px'; p.appendChild(img); const rd = new ZXing.BrowserMultiFormatReader(); rd.decodeFromImageElement(img).then(function(r){ showResult(r.getText(), r.getBarcodeFormat()); }).catch(function(){ showResult(code, 'CODE_128'); }); }); }, 'image/png');
    }catch(e){ $('#tip').textContent = String(e.message||e); }
  }
})();
