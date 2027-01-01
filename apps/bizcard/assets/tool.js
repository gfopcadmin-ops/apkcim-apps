(function(){
  const L = CFG.labels || {};
  const m = boot();
  const F = [['name','phName',0],['company','phCompany',0],['title','phTitle',0],['phone','phPhone',1],['office','phOffice',1],['email','phEmail',1],['site','phSite',1],['addr','phAddr',0]];
  let fieldsHtml = '';
  F.forEach(function(f){
    fieldsHtml += '<div class="field"><label>' + esc(L[f[0]]||'') + '</label>'
      + '<input type="text" id="f_' + f[0] + '" placeholder="' + esc(L[f[1]]||'') + '" autocomplete="off"'
      + (f[2] ? ' dir="ltr"' : '') + ' spellcheck="false"></div>';
  });
  m.innerHTML = `
  <div class="card">
    <h2>${esc(L.t1||'')}</h2>
    ${fieldsHtml}
    <div class="field"><label>${esc(L.fmt||'')}</label>
      <div class="seg" id="fmt">
        <button data-v="vc" class="on">vCard 3.0</button>
        <button data-v="mc">MECARD</button>
      </div>
    </div>
  </div>
  <div class="card">
    <h2>${esc(L.t2||'')}</h2>
    <div class="qrbox"><canvas id="qr" width="320" height="320"></canvas></div>
    <div class="note" style="margin-top:10px">${esc(L.payload||'')}</div>
    <textarea id="pv" rows="5" readonly dir="ltr" style="font-size:11.5px;min-height:104px;margin-top:6px"></textarea>
    <div class="row" style="margin-top:10px">
      <button class="btn ghost" id="cp">${esc(T('copy'))}</button>
      <button class="btn grad" id="dl">${esc(T('download'))}</button>
    </div>
    <div class="err" id="err"></div>
    <div class="note">${esc(L.hint||'')}</div>
  </div>`;
  let fmt = 'vc', value = '';
  function vEsc(s){ return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); }
  function mEsc(s){ return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/:/g,'\\:').replace(/\r?\n/g,' '); }
  function build(){
    const g = k => ($('#f_' + k).value || '').trim();
    const name = g('name');
    if(!name) return '';
    if(fmt === 'vc'){
      const a = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;' + vEsc(name) + ';;;', 'FN:' + vEsc(name)];
      if(g('company')) a.push('ORG:' + vEsc(g('company')));
      if(g('title')) a.push('TITLE:' + vEsc(g('title')));
      if(g('phone')) a.push('TEL;TYPE=CELL:' + vEsc(g('phone')));
      if(g('office')) a.push('TEL;TYPE=WORK:' + vEsc(g('office')));
      if(g('email')) a.push('EMAIL;TYPE=INTERNET:' + vEsc(g('email')));
      if(g('site')) a.push('URL:' + vEsc(g('site')));
      if(g('addr')) a.push('ADR;TYPE=WORK:;;' + vEsc(g('addr')) + ';;;;');
      a.push('END:VCARD');
      return a.join('\r\n');
    }
    const p = ['N:' + mEsc(name)];
    if(g('phone')) p.push('TEL:' + mEsc(g('phone')));
    if(g('office')) p.push('TEL:' + mEsc(g('office')));
    if(g('email')) p.push('EMAIL:' + mEsc(g('email')));
    if(g('site')) p.push('URL:' + mEsc(g('site')));
    if(g('addr')) p.push('ADR:' + mEsc(g('addr')));
    const note = [g('company'), g('title')].filter(Boolean).join(' - ');
    if(note) p.push('NOTE:' + mEsc(note));
    return 'MECARD:' + p.join(';') + ';;';
  }
  function draw(payload){
    const cv = $('#qr'), ctx = cv.getContext('2d');
    if(!payload){ ctx.clearRect(0,0,cv.width,cv.height); return; }
    const qr = qrcode(0, 'M'); qr.addData(payload, 'Byte'); qr.make();
    const n = qr.getModuleCount(), quiet = 4, total = n + quiet*2;
    const cell = Math.max(2, Math.floor(320/total)), dim = cell*total;
    cv.width = dim; cv.height = dim;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,dim,dim);
    ctx.fillStyle = '#000000';
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(qr.isDark(r,c)) ctx.fillRect((c+quiet)*cell, (r+quiet)*cell, cell, cell);
  }
  function sync(){
    const err = $('#err');
    err.style.display = 'none';
    if(!$('#f_name').value.trim()){
      value = ''; $('#pv').value = ''; draw('');
      err.style.display = 'block'; err.textContent = L.empty || T('err');
      return;
    }
    try{
      const payload = build();
      value = payload;
      $('#pv').value = payload.replace(/\r\n/g, '\n');
      draw(payload);
    }catch(e){
      value = ''; $('#pv').value = '';
      const cv = $('#qr'); cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
      err.style.display = 'block'; err.textContent = L.big || T('err');
    }
  }
  $$('#fmt button').forEach(function(b){
    b.onclick = function(){
      $$('#fmt button').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on'); fmt = b.dataset.v; sync();
    };
  });
  F.forEach(function(f){ $('#f_' + f[0]).addEventListener('input', sync); });
  $('#cp').onclick = function(){ if(value) copyText(value); else toast(T('err')); };
  $('#dl').onclick = function(){ if(!value){ toast(T('err')); return; } const cv = $('#qr'); cv.toBlob(function(b){ if(b) saveBlob(b, 'business-card-qr.png'); }, 'image/png'); };
  const D = CFG.demo || {};
  if(isDemo()){
    F.forEach(function(f){ if(D[f[0]]) $('#f_' + f[0]).value = D[f[0]]; });
    if(!D.name && CFG.demoText) $('#f_name').value = CFG.demoText;
  }
  sync();
})();
