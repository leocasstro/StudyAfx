// ═══════════════════════════════════════════════
//  REVISÕES — sistema de programação
//  A pessoa programa a revisão (matéria + tempo + data opcional).
//  Fica na lista de "Programadas" até ela decidir iniciar, seja
//  na hora ou somente quando quiser. Ao iniciar, uma barra de
//  progresso vai enchendo até completar o tempo escolhido.
// ═══════════════════════════════════════════════
let revScheduled = [];
let revInterval = null;
let revRemaining = 0;
let revTargetSeconds = 0;
let revRunning = false;
let revPaused = false;
let revSubjectName = '';

function renderRevisoes(){
  updateMateriasDatalist();
  hideRevActiveCard();
  renderRevScheduledList();
  renderRevHistorico();
}
function updateMateriasDatalist(){
  document.getElementById('materiasDatalist').innerHTML = materias.map(m=>`<option value="${m.name}">`).join('');
}
function programarRevisao(){
  const subject = document.getElementById('revSubject').value.trim();
  if(!subject){ toast('Informe a matéria que deseja revisar.'); return; }
  const h = parseInt(document.getElementById('revHoras').value)||0;
  const m = parseInt(document.getElementById('revMinutos').value)||0;
  const total = h*3600+m*60;
  if(total<=0){ toast('Escolha um tempo maior que zero.'); return; }
  const data = document.getElementById('revData').value || null;
  revScheduled.push({ id:uid(), subject, targetSeconds:total, date:data, createdAt:new Date().toISOString() });
  save(userKey('revScheduled'), revScheduled);
  document.getElementById('revSubject').value='';
  document.getElementById('revHoras').value=0;
  document.getElementById('revMinutos').value=25;
  document.getElementById('revData').value='';
  toast('Revisão programada! Inicie quando quiser.','success');
  renderRevScheduledList();
}
function renderRevScheduledList(){
  const list = [...revScheduled].sort((a,b)=>{
    if(a.date && b.date) return a.date.localeCompare(b.date);
    if(a.date) return -1;
    if(b.date) return 1;
    return a.createdAt.localeCompare(b.createdAt);
  });
  document.getElementById('revScheduledCount').textContent = list.length ? `${list.length} programada(s)` : '';
  document.getElementById('revScheduledList').innerHTML = list.length ? list.map(item=>{
    const dateLabel = item.date ? `📅 ${formatDate(item.date)}` : 'Sem data — inicie quando quiser';
    return `<div class="materia-item">
      <div style="flex:1"><div class="materia-name">${item.subject}</div><div class="text-xs text-muted">${dateLabel} · ${fmtMin(Math.round(item.targetSeconds/60))}</div></div>
      <button class="btn btn-success btn-xs" onclick="startScheduledRev('${item.id}')">▶ Iniciar</button>
      <button class="btn btn-ghost btn-xs" style="margin-left:6px" onclick="deleteScheduledRev('${item.id}')">🗑</button>
    </div>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">📌</div>Nenhuma revisão programada ainda.</div>`;
}
function deleteScheduledRev(id){
  revScheduled = revScheduled.filter(r=>r.id!==id);
  save(userKey('revScheduled'), revScheduled);
  toast('Revisão programada removida.'); renderRevScheduledList();
}
function startScheduledRev(id){
  const idx = revScheduled.findIndex(r=>r.id===id);
  if(idx<0) return;
  const item = revScheduled[idx];
  revScheduled.splice(idx,1);
  save(userKey('revScheduled'), revScheduled);
  renderRevScheduledList();
  beginActiveRevision(item.subject, item.targetSeconds);
}
function beginActiveRevision(subject, targetSeconds){
  revSubjectName = subject; revTargetSeconds = targetSeconds; revRemaining = targetSeconds;
  revRunning = true; revPaused = false;
  document.getElementById('revActiveCard').style.display='';
  document.getElementById('revActiveSubject').textContent = subject;
  document.getElementById('revTotalLabel').textContent = fmtTime(targetSeconds);
  document.getElementById('revElapsedLabel').textContent = fmtTime(0);
  document.getElementById('revProgressBar').style.width='0%';
  document.getElementById('revBtnPause').textContent='⏸ Pausar';
  document.getElementById('revActiveStatus').textContent = 'Revisando...';
  document.getElementById('revActiveCard').scrollIntoView({behavior:'smooth', block:'nearest'});
  revInterval = setInterval(revTick, 1000);
}
function revTick(){
  revRemaining--;
  const elapsed = revTargetSeconds - Math.max(revRemaining,0);
  const pct = Math.min(100, Math.round((elapsed/revTargetSeconds)*100));
  document.getElementById('revProgressBar').style.width = pct+'%';
  document.getElementById('revElapsedLabel').textContent = fmtTime(elapsed);
  if(revRemaining<=0){
    clearInterval(revInterval);
    beep(4);
    toast('🔔 Revisão concluída!','success');
    revFinishActive();
  }
}
function revPauseActive(){
  if(revRunning){
    clearInterval(revInterval); revRunning=false; revPaused=true;
    document.getElementById('revBtnPause').textContent='▶ Continuar';
    document.getElementById('revActiveStatus').textContent = 'Pausado';
  } else {
    revRunning=true; revPaused=false;
    document.getElementById('revBtnPause').textContent='⏸ Pausar';
    document.getElementById('revActiveStatus').textContent = 'Revisando...';
    revInterval = setInterval(revTick, 1000);
  }
}
function revFinishActive(){
  const entry = { id:uid(), subject:revSubjectName, duration:revTargetSeconds, date:today(), finishedAt:new Date().toISOString() };
  revLog.push(entry); save(userKey('revLog'), revLog);
  renderRevHistorico();
  hideRevActiveCard();
}
function revStopActive(){
  clearInterval(revInterval);
  const elapsed = revTargetSeconds - Math.max(revRemaining,0);
  if(elapsed<10){ toast('Revisão muito curta para salvar.'); hideRevActiveCard(); return; }
  const entry = { id:uid(), subject:revSubjectName, duration:elapsed, date:today(), finishedAt:new Date().toISOString() };
  revLog.push(entry); save(userKey('revLog'), revLog);
  toast(`Revisão salva! ${fmtMin(Math.round(elapsed/60))} de ${revSubjectName}`,'success');
  renderRevHistorico();
  hideRevActiveCard();
}
function hideRevActiveCard(){
  clearInterval(revInterval);
  revRunning=false; revPaused=false; revRemaining=0; revTargetSeconds=0; revSubjectName='';
  document.getElementById('revActiveCard').style.display='none';
}
function renderRevHistorico(){
  const done = [...revLog].reverse();
  document.getElementById('revTotalCount').textContent = done.length ? `${done.length} revisão(ões) · ${fmtMin(Math.round(done.reduce((a,r)=>a+r.duration,0)/60))} total` : '';
  document.getElementById('revHistorico').innerHTML = done.length ? done.map(r=>`
    <div class="revisao-item"><div class="revisao-check done">✓</div><div class="revisao-subject"><span class="fw-bold">${r.subject}</span> <span class="text-muted text-xs">${formatDateTime(r.finishedAt)}</span></div><span class="text-sm text-success">${fmtMin(Math.round(r.duration/60))}</span></div>
  `).join('') : `<div class="empty-state"><div class="empty-icon">🗂️</div>Nenhuma revisão concluída ainda.</div>`;
}

