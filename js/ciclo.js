// ═══════════════════════════════════════════════
//  CICLO
// ═══════════════════════════════════════════════
function renderCiclo(){
  if(!cicloState.done) cicloState.done=[];
  const list = materias.map((m)=>{
    const done = cicloState.done.includes(m.id);
    const current = !done && materias.find(mx=>!cicloState.done.includes(mx.id))?.id===m.id;
    return `<div class="ciclo-card ${current?'current':''}" style="background:${m.color}22;color:${m.color};border-color:${done?m.color:'transparent'};opacity:${done?.6:1}" onclick="toggleCiclo('${m.id}')">
      ${done?'<span class="ciclo-done">✅</span>':''}
      ${m.name}
      <div style="font-size:11px;font-weight:400;margin-top:4px;color:${m.color}99">${fmtMin(Math.round(m.totalMin))}</div>
    </div>`;
  }).join('');
  document.getElementById('cicloList').innerHTML = list||'<div class="empty-state"><div class="empty-icon">📚</div>Adicione matérias primeiro.</div>';
  const tot = materias.length; const done = cicloState.done.length;
  document.getElementById('cicloProgress').textContent = `${done}/${tot}`;
  document.getElementById('cicloBar').style.width = tot?Math.round((done/tot)*100)+'%':'0%';
  const totalGoal = materias.reduce((a,m)=>a+m.goal,0);
  document.getElementById('cicloDistrib').innerHTML = materias.map(m=>{
    const pct = totalGoal?Math.round((m.goal/totalGoal)*100):0;
    return `<div class="mb-3"><div class="flex justify-between mb-1"><span class="text-sm" style="color:${m.color}">${m.name}</span><span class="text-xs text-muted">${m.goal}h/sem · ${pct}%</span></div><div class="progress-wrap"><div class="progress-bar" style="width:${pct}%;background:${m.color}"></div></div></div>`;
  }).join('');
}
function toggleCiclo(id){
  if(!cicloState.done) cicloState.done=[];
  const idx = cicloState.done.indexOf(id);
  if(idx>-1) cicloState.done.splice(idx,1); else cicloState.done.push(id);
  if(cicloState.done.length===materias.length && materias.length){ toast('🏆 Ciclo concluído! Reiniciando...','success'); setTimeout(()=>{ cicloState.done=[]; save(userKey('ciclo'),cicloState); renderCiclo(); },1500); save(userKey('ciclo'),cicloState); return; }
  save(userKey('ciclo'),cicloState); renderCiclo();
}
function resetCiclo(){ cicloState.done=[]; save(userKey('ciclo'),cicloState); renderCiclo(); toast('Ciclo reiniciado.'); }

