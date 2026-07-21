// ═══════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════
function renderDashboard(){
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'});
  const todayMin = Math.round(todaySec()/60);
  const totalMin = sessions.reduce((a,s)=>a+s.duration,0);
  const totalMin60 = Math.round(totalMin/60);
  const revCount = revLog.length;
  const cicloTotal = materias.length;
  const cicloDone = cicloState.done.length;
  document.getElementById('statCards').innerHTML = `
    <div class="stat-card purple"><div class="stat-label">⏱ Hoje</div><div class="stat-value" style="color:var(--accent)">${fmtMin(todayMin)}</div><div class="stat-sub">Meta: ${metaHoras}h</div></div>
    <div class="stat-card green"><div class="stat-label">📖 Total estudado</div><div class="stat-value" style="color:var(--accent2)">${totalMin60}h</div><div class="stat-sub">${sessions.length} sessões</div></div>
    <div class="stat-card yellow"><div class="stat-label">🧠 Revisões concluídas</div><div class="stat-value" style="color:var(--accent4)">${revCount}</div><div class="stat-sub">Clique em Revisões</div></div>
    <div class="stat-card red"><div class="stat-label">🎯 Ciclo</div><div class="stat-value" style="color:var(--accent3)">${cicloDone}/${cicloTotal}</div><div class="stat-sub">matérias concluídas</div></div>
  `;
  const pct = Math.min(100, Math.round((todayMin/(metaHoras*60))*100));
  document.getElementById('metaToday').textContent = `${fmtMin(todayMin)} / ${metaHoras}h`;
  document.getElementById('metaBar').style.width = pct+'%';
  const days = Array.from({length:7},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-6+i); return d.toISOString().slice(0,10); });
  const dayTotals = days.map(d=>Math.round(sessions.filter(s=>s.date===d).reduce((a,s)=>a+s.duration,0)/60));
  const maxH = Math.max(...dayTotals,1);
  document.getElementById('barChart').innerHTML = days.map((d,i)=>{
    const h = dayTotals[i]; const pct = Math.round((h/maxH)*100);
    const label = new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short'}).slice(0,3);
    const isToday = d===today();
    return `<div class="bar-col"><div class="bar-val">${h>0?h+'h':''}</div><div class="bar" style="height:${Math.max(pct,3)}%;background:${isToday?'var(--accent)':'var(--accent2)'}44;border-top:2px solid ${isToday?'var(--accent)':'var(--accent2)'};"></div><div class="bar-label">${label}</div></div>`;
  }).join('');
  updateStreak();
  document.getElementById('streakCount').textContent = calcStreak();
  const last30 = Array.from({length:30},(_,i)=>{ const d=new Date(); d.setDate(d.getDate()-29+i); return d.toISOString().slice(0,10); });
  document.getElementById('streakGrid').innerHTML = last30.map(d=>{
    const cls = d===today()?'today':streak.days.includes(d)?'active':'';
    return `<div class="streak-day ${cls}" title="${formatDate(d)}"></div>`;
  }).join('');
  const recent = [...sessions].reverse().slice(0,5);
  document.getElementById('recentSessions').innerHTML = recent.length ? recent.map(s=>{
    const m = getMateria(s.materiaId);
    return `<div class="sessao-log"><div class="color-dot" style="background:${m.color}"></div><div style="flex:1"><span class="fw-bold">${m.name}</span> <span class="text-muted text-sm">— ${fmtMin(Math.round(s.duration/60))}</span></div><span class="text-xs text-muted">${formatDateTime(s.startedAt)}</span></div>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">🗂️</div>Nenhuma sessão ainda.</div>`;
}

