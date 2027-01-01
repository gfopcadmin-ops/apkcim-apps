(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="drop" id="drop"><b>🖼️ → 📄 ${esc(L.add||'')}</b>${esc(L.hint||'')}</div>
    <div class="filelist" id="list"></div>
  </div>
  <div class="card">
    <div class="field"><label>${esc(L.paper||'')}</label><div class="seg" id="paper"><button data-v="a4" class="on">A4</button><button data-v="letter">Letter</button></div></div>
    <div class="field"><label>${esc(L.margin||'')}</label><div class="seg" id="mar"><button data-v="0" class="on">0</button><button data-v="18">18 pt</button><button data-v="36">36 pt</button></div></div>
    <button class="btn grad" id="gen">${esc(L.make||'')}</button>
    <div class="result" style="margin-top:12px"><div class="lbl">${esc(L.resultPdf||'')}</div><div class="big" id="big" style="font-size:24px">—</div><div class="sub" id="sub"></div></div>
    <button class="btn grad" id="dl" disabled style="margin-top:10px">${esc(T('download'))} PDF</button>
    <div class="err" id="err"></div>
  </div>`;
  let files = [], paper = 'a4', margin = 0, outBlob = null;
  $$('#paper button').forEach(b => b.onclick = function(){ $$('#paper button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); paper = b.dataset.v; });
  $$('#mar button').forEach(b => b.onclick = function(){ $$('#mar button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); margin = +b.dataset.v; });
  function renderList(){
    const list = $('#list');
    list.innerHTML = files.map((f,i)=>`<div class="fileitem"><img class="thumb" src="${f.url}"><span class="n">${esc(f.name)}</span><button class="x" data-i="${i}">✕</button></div>`).join('');
    $$('#list .x').forEach(b => b.onclick = function(){ files.splice(+b.dataset.i,1); renderList(); });
    $('#dl').disabled = !outBlob;
  }
  function addFiles(fs){
    const jobs = fs.map(function(f){
      return new Promise(function(res){
        if(/^image\/(png|jpe?g)$/i.test(f.type)){ res({name:f.name, blob:f, type:f.type}); return; }
        readImage(f).then(function(img){ const cv=document.createElement('canvas'); cv.width=img.naturalWidth||img.width; cv.height=img.naturalHeight||img.height; cv.getContext('2d').drawImage(img,0,0); cv.toBlob(function(b){ res({name:f.name.replace(/\.[^.]+$/,'')+'.jpg', blob:b, type:'image/jpeg'}); }, 'image/jpeg', 0.92); }).catch(function(){ res(null); });
      });
    });
    Promise.all(jobs).then(function(items){ items.forEach(function(it){ if(it){ it.url = URL.createObjectURL(it.blob); files.push(it); } }); renderList(); if(files.length) build(); });
  }
  async function build(){
    const err = $('#err'); err.style.display='none';
    try{
      const { PDFDocument } = PDFLib; const doc = await PDFDocument.create();
      const dims = paper === 'letter' ? [612, 792] : [595.28, 841.89];
      for(const f of files){
        const buf = new Uint8Array(await f.blob.arrayBuffer());
        let img;
        if(f.type === 'image/png') img = await doc.embedPng(buf); else img = await doc.embedJpg(buf);
        const maxW = dims[0] - margin*2, maxH = dims[1] - margin*2, s = Math.min(maxW/img.width, maxH/img.height);
        const w = img.width*s, h = img.height*s; const page = doc.addPage([dims[0], dims[1]]);
        page.drawImage(img, {x:(dims[0]-w)/2, y:(dims[1]-h)/2, width:w, height:h});
      }
      const outBytes = await doc.save(); outBlob = new Blob([outBytes], {type:'application/pdf'});
      $('#big').textContent = files.length + ' ' + (L.pages||'') + ' · ' + bytes(files.length ? outBlob.size : 0);
      $('#sub').textContent = (paper === 'letter' ? 'Letter' : 'A4') + ' · ' + files.length + ' ' + (L.images||'') + ' · ' + num(margin,0) + ' pt';
      $('#dl').disabled = false;
    }catch(e){ outBlob = null; err.style.display='block'; err.textContent = (T('err')) + ': ' + (e.message||e); $('#dl').disabled = true; }
  }
  $('#drop').onclick = function(){ pickFiles('image/*', true).then(function(fs){ if(fs.length) addFiles(fs); }); };
  $('#gen').onclick = function(){ if(!files.length){ toast(T('err')); return; } build(); };
  $('#dl').onclick = function(){ if(outBlob) saveBlob(outBlob, 'imagens-para-pdf.pdf'); };
  if(isDemo()){
    const srcs = [sampleCanvas(1000, 700, 'Página 1'), sampleCanvas(800, 1100, 'Página 2')];
    const ps = srcs.map(function(cv, idx){ return new Promise(function(res){ cv.toBlob(function(b){ res(new File([b], 'pagina-' + (idx+1) + '.jpg', {type:'image/jpeg'})); }, 'image/jpeg', 0.9); }); });
    Promise.all(ps).then(function(fs){ addFiles(fs); });
  }
})();
