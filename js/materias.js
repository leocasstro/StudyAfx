// ═══════════════════════════════════════════════
//  MATÉRIAS
// ═══════════════════════════════════════════════
function renderMaterias(){
  document.getElementById('materiasList').innerHTML = materias.length ? materias.map(m=>`
    <div class="materia-item">
      <div class="color-dot" style="background:${m.color}"></div>
      <div style="flex:1"><div class="materia-name">${m.name}</div><div class="text-xs text-muted">${m.area} · Meta: ${m.goal}h/sem</div></div>
      <span class="materia-hours">${fmtMin(m.totalMin)}</span>
      <button class="btn btn-ghost btn-xs" onclick="deleteMateria('${m.id}')">🗑</button>
    </div>`).join('') : `<div class="empty-state"><div class="empty-icon">📚</div>Nenhuma matéria cadastrada.</div>`;
  const totalHours = materias.reduce((a,m)=>a+(m.totalMin/60),0).toFixed(1);
  document.getElementById('materiasOverview').innerHTML = `
    <div class="mb-3"><span class="text-sm text-muted">Total de matérias: </span><span class="fw-bold">${materias.length}</span></div>
    <div class="mb-3"><span class="text-sm text-muted">Total estudado: </span><span class="fw-bold text-success">${totalHours}h</span></div>
    <hr class="divider">
    ${materias.map(m=>{
      const pct = m.goal?Math.min(100,Math.round((m.totalMin/60/(m.goal))*100)):0;
      return `<div class="mb-3"><div class="flex justify-between mb-1"><span class="text-sm" style="color:${m.color}">${m.name}</span><span class="text-xs text-muted">${fmtMin(m.totalMin)} de ${m.goal}h</span></div><div class="progress-wrap"><div class="progress-bar" style="width:${pct}%;background:${m.color}"></div></div></div>`;
    }).join('')}`;
}
function addMateria(){
  const name = document.getElementById('novaMateriaNome').value.trim();
  if(!name){ toast('Informe o nome da matéria.'); return; }
  const area = document.getElementById('novaMateriaArea').value;
  const goal = parseInt(document.getElementById('novaMateriaGoal').value)||5;
  materias.push({id:uid(),name,area,goal,color:selectedColor,totalMin:0});
  save(userKey('materias'),materias);
  closeModal('modalMateria'); document.getElementById('novaMateriaNome').value='';
  toast('Matéria adicionada!','success'); renderMaterias();
}
function deleteMateria(id){
  materias = materias.filter(m=>m.id!==id);
  save(userKey('materias'),materias);
  cicloState.done = cicloState.done.filter(d=>d!==id);
  save(userKey('ciclo'),cicloState);
  toast('Matéria removida.'); renderMaterias();
}

