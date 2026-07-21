// ═══════════════════════════════════════════════
//  HISTÓRICO (+ gráfico mensal em rosca)
// ═══════════════════════════════════════════════
function renderHistorico(){
  const all = [...sessions].reverse();
  document.getElementById('totalSessions').textContent = `${all.length} sessões · ${fmtMin(Math.round(all.reduce((a,s)=>a+s.duration,0)/60))} total`;
  document.getElementById('allSessions').innerHTML = all.length ? all.map(s=>{
    const m=getMateria(s.materiaId);
    return `<div class="sessao-log"><div class="color-dot" style="background:${m.color}"></div><div style="flex:1"><span class="fw-bold">${m.name}</span> <span class="text-muted text-xs">${formatDateTime(s.startedAt)}</span></div><span class="text-sm text-success">${fmtMin(Math.round(s.duration/60))}</span></div>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">📈</div>Nenhuma sessão registrada ainda.</div>`;

  // Gráfico de rosca — total do mês por matéria
  const monthPrefix = today().slice(0,7);
  const monthSessions = sessions.filter(s=>s.date.startsWith(monthPrefix));
  const totalMonthSec = monthSessions.reduce((a,s)=>a+s.duration,0);
  const byMateria = {};
  monthSessions.forEach(s=>{ byMateria[s.materiaId] = (byMateria[s.materiaId]||0) + s.duration; });
  const entries = Object.entries(byMateria).sort((a,b)=>b[1]-a[1]);
  let acc = 0;
  const gradParts = entries.map(([mid,sec])=>{
    const m = getMateria(mid);
    const pct = totalMonthSec ? (sec/totalMonthSec*100) : 0;
    const start = acc; acc += pct;
    return `${m.color} ${start}% ${acc}%`;
  });
  const gradient = gradParts.length ? `conic-gradient(${gradParts.join(',')})` : 'conic-gradient(var(--surface2) 0% 100%)';
  document.getElementById('donutChart').style.background = gradient;
  const monthName = new Date().toLocaleDateString('pt-BR',{month:'long'});
  document.getElementById('donutCenter').innerHTML = `<div style="font-size:22px;font-weight:800">${fmtMin(Math.round(totalMonthSec/60))}</div><div style="font-size:11px;color:var(--text2);text-transform:capitalize">${monthName}</div>`;
  document.getElementById('donutLegend').innerHTML = entries.length ? entries.map(([mid,sec])=>{
    const m = getMateria(mid);
    const pct = totalMonthSec ? Math.round(sec/totalMonthSec*100) : 0;
    return `<div class="flex items-center gap-2 mb-1"><div class="color-dot" style="background:${m.color}"></div><span class="text-sm" style="flex:1">${m.name}</span><span class="text-xs text-muted">${fmtMin(Math.round(sec/60))} · ${pct}%</span></div>`;
  }).join('') : `<div class="text-sm text-muted">Nenhuma sessão registrada neste mês ainda.</div>`;
}

