(function(){
  const L = CFG.labels || {};
  const m = boot();
  m.innerHTML = `<div class="card">
    <div class="field"><label>${esc(L.text||'')}</label><textarea id="txt" placeholder="${esc(L.ph||'')}" style="min-height:170px"></textarea></div>
    <div class="row"><button class="btn ghost" id="paste">${esc(T('sample'))}</button><button class="btn ghost" id="clr">${esc(T('clear'))}</button></div>
  </div>
  <div class="card">
    <div class="result"><div class="lbl">${esc(L.words||'')}</div><div class="big" id="words">0</div><div class="sub" id="time"></div></div>
    <div class="stat" style="margin-top:10px">
      <div class="tile"><b id="chars">0</b><span>${esc(L.chars||'')}</span></div>
      <div class="tile"><b id="nospace">0</b><span>${esc(L.nospace||'')}</span></div>
      <div class="tile"><b id="sent">0</b><span>${esc(L.sent||'')}</span></div>
      <div class="tile"><b id="para">0</b><span>${esc(L.para||'')}</span></div>
    </div>
    <div id="top" class="note"></div>
  </div>`;
  function analyze(){
    const t = $('#txt').value; const trim = t.trim();
    const words = trim ? trim.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)) : [];
    const chars = t.length, nospace = t.replace(/\s/g,'').length;
    const sent = trim ? trim.split(/[.!?؟।…]+/).filter(s => s.trim().length).length : 0;
    const para = trim ? trim.split(/\n\s*\n|\n/).filter(s => s.trim().length).length : 0;
    const mins = words.length / 200;
    $('#words').textContent = num(words.length,0); $('#chars').textContent = num(chars,0); $('#nospace').textContent = num(nospace,0); $('#sent').textContent = num(sent,0); $('#para').textContent = num(para,0);
    $('#time').textContent = (L.readTime||'') + ': ' + (mins < 1 && words.length ? '<1' : num(mins,1)) + ' ' + (L.min||'min');
    const freq = {}; words.forEach(w => { const k = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''); if(k.length>3) freq[k] = (freq[k]||0)+1; });
    const top = Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,3).filter(k=>freq[k]>1);
    $('#top').textContent = top.length ? (L.freq||'') + ': ' + top.map(k => k + ' ×' + freq[k]).join(' · ') : '';
  }
  $('#txt').addEventListener('input', analyze);
  $('#clr').onclick = () => { $('#txt').value=''; analyze(); };
  $('#paste').onclick = () => { if(CFG.demoText){ $('#txt').value = CFG.demoText; analyze(); } };
  if(isDemo() && CFG.demoText) $('#txt').value = CFG.demoText;
  analyze();
})();
