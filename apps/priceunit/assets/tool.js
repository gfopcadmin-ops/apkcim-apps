(function(){
  const L = CFG.labels || {};
  const m = boot();
  const units = L.units || {g:'g',kg:'kg',ml:'ml',l:'L',un:'un'};
  const UOPTS = [['g',1],['kg',1000],['ml',1],['l',1000],['un',1]];
  let items = [{name:L.demoA||'A', price:12.9, qty:500, unit:'g'}, {name:L.demoB||'B', price:18.5, qty:1, unit:'kg'}, {name:L.demoC||'C', price:22.9, qty:900, unit:'g'}];
  m.innerHTML = `<div class="card"><h2>${esc(L.title||'')}</h2><p class="hint">${esc(L.hint||'')}</p><div id="rows"></div>
    <button class="btn ghost" id="add">＋ ${esc(L.add||'')}</button></div>
    <div class="card"><div class="result"><div class="lbl">${esc(L.best||'')}</div><div class="big" id="best">—</div><div class="sub" id="bestSub"></div></div>
    <table class="t" id="tbl"></table></div>`;
  function rowHtml(it, i){
    return `<div class="card" style="box-shadow:none;background:#f8fafc;padding:11px;margin-bottom:9px" data-i="${i}">
      <div class="row"><div class="field" style="flex:1.3"><label>${esc(L.item||'')} ${i+1}</label><input type="text" class="nm" value="${esc(it.name)}"></div>
      <div class="field"><label>${esc(L.price||'')}</label><input type="text" inputmode="decimal" class="pr" value="${it.price}"></div></div>
      <div class="row"><div class="field"><label>${esc(L.qty||'')}</label><input type="text" inputmode="decimal" class="qt" value="${it.qty}"></div>
      <div class="field"><label>${esc(L.unit||'')}</label><select class="un">${UOPTS.map(u=>`<option value="${u[0]}" ${u[0]===it.unit?'selected':''}>${esc(units[u[0]]||u[0])}</option>`).join('')}</select></div></div>
      ${items.length>2?`<button class="btn ghost mini xbtn" data-i="${i}" style="margin-top:2px">✕ ${esc(L.remove||'')}</button>`:''}
    </div>`;
  }
  function render(){ $('#rows').innerHTML = items.map(rowHtml).join(''); bind(); calc(); }
  function bind(){
    $$('#rows [data-i]').forEach(el => {
      if(el.classList.contains('xbtn')){ el.onclick = function(){ items.splice(+el.dataset.i,1); render(); }; return; }
      const i = +el.dataset.i;
      el.querySelector('.nm').oninput = e => { items[i].name = e.target.value; calc(); };
      el.querySelector('.pr').oninput = e => { items[i].price = e.target.value; calc(); };
      el.querySelector('.qt').oninput = e => { items[i].qty = e.target.value; calc(); };
      el.querySelector('.un').onchange = e => { items[i].unit = e.target.value; calc(); };
    });
  }
  function P(v){ const x = parseFloat(String(v).replace(',','.')); return isFinite(x) ? x : NaN; }
  function baseInfo(it){
    const unit = it.unit, q = P(it.qty), p = P(it.price);
    if(!isFinite(q) || !isFinite(p) || q <= 0) return null;
    // normalize mass to grams, volume to ml, units to un
    const factor = unit==='kg'?1000:unit==='l'?1000:1;
    const baseQty = q * factor;
    const kind = (unit==='g'||unit==='kg') ? 'kg' : (unit==='ml'||unit==='l') ? 'l' : 'un';
    const perBase = p / (kind==='un' ? baseQty : baseQty/1000);
    return {perBase, kind, baseQty};
  }
  function calc(){
    const out = []; items.forEach((it,i)=>{ const b = baseInfo(it); out.push(b ? {i, name: it.name||('#'+(i+1)), ...b} : null); });
    const valid = out.filter(Boolean);
    const tbl = $('#tbl'), best = $('#best'), sub = $('#bestSub');
    if(!valid.length){ best.textContent='—'; sub.textContent=T('err'); tbl.innerHTML=''; return; }
    // only compare same kind; group by kind, pick cheapest per kind
    const groups = {};
    valid.forEach(v => { (groups[v.kind] = groups[v.kind] || []).push(v); });
    Object.keys(groups).forEach(k => groups[k].sort((a,b)=>a.perBase-b.perBase));
    const same = Object.keys(groups)[0];
    const winner = groups[same][0];
    const unitTxt = same==='un' ? units.un : (same==='kg' ? '/ ' + units.kg : '/ ' + units.l);
    best.innerHTML = money(winner.perBase, CFG.currency) + ' <small>' + esc(unitTxt) + '</small>';
    let s = (winner.name || '') + ' — ' + esc(units[items[winner.i].unit]||items[winner.i].unit);
    if(groups[same].length > 1){ const second = groups[same][1]; const save = (second.perBase - winner.perBase) / second.perBase * 100; s += ' · ' + num(save,1) + '% ' + (L.cheaper||''); }
    sub.textContent = s;
    tbl.innerHTML = '<thead><tr><th>' + esc(L.item||'') + '</th><th>' + esc(L.unitPrice||'') + '</th><th>' + esc(L.total||'') + '</th></tr></thead><tbody>'
      + out.map(o => { if(!o) return ''; const it = items[o.i]; const win = o === groups[o.kind][0];
        return `<tr><td>${win?'🏆 ':''}${esc(o.name)} <span style="color:#98a2b3">${esc(units[it.unit]||it.unit)}</span></td><td><b>${money(o.perBase, CFG.currency)}</b>${o.kind==='un'?'':esc('/ '+(o.kind==='kg'?units.kg:units.l))}</td><td>${money(P(it.price), CFG.currency)}</td></tr>`; }).join('') + '</tbody>';
  }
  $('#add').onclick = function(){ if(items.length>=4){ toast(L.max||''); return; } items.push({name:'',price:'',qty:1,unit:'un'}); render(); };
  render();
})();
