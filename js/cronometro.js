// ═══════════════════════════════════════════════
//  CRONÔMETRO LIVRE (com alarme ao final)
// ═══════════════════════════════════════════════
function renderCronometro(){
  const sel = document.getElementById('timerMateria');
  sel.innerHTML = materias.map(m=>`<option value="${m.id}">${m.name}</option>`).join('');
  renderTodaySessions();
  previewTimer();
  renderPomo();
}
function previewTimer(){
  if(timerRunning||timerPaused) return;
  const h = parseInt(document.getElementById('timerHoras').value)||0;
  const m = parseInt(document.getElementById('timerMinutos').value)||0;
  document.getElementById('timerDisplay').textContent = fmtTime(h*3600+m*60);
}
function renderTodaySessions(){
  const list = sessions.filter(s=>s.date===today());
  document.getElementById('todaySessions').innerHTML = list.length ? [...list].reverse().map(s=>{
    const m=getMateria(s.materiaId);
    return `<div class="sessao-log"><div class="color-dot" style="background:${m.color}"></div><div style="flex:1"><span class="fw-bold">${m.name}</span></div><span class="text-sm text-success">${fmtMin(Math.round(s.duration/60))}</span></div>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">🗂️</div>Nenhuma sessão hoje ainda.</div>`;
}
function timerStart(){
  if(!materias.length){ toast('Adicione matérias primeiro.'); return; }
  if(!timerRunning && !timerPaused){
    const h = parseInt(document.getElementById('timerHoras').value)||0;
    const m = parseInt(document.getElementById('timerMinutos').value)||0;
    const total = h*3600+m*60;
    if(total<=0){ toast('Escolha um tempo maior que zero.'); return; }
    timerTargetSeconds = total;
    timerRemaining = total;
    timerMateriaId = document.getElementById('timerMateria').value;
    timerStartTs = new Date().toISOString();
  }
  timerRunning=true; timerPaused=false;
  document.getElementById('btnStart').style.display='none';
  document.getElementById('btnPause').style.display='';
  document.getElementById('btnStop').style.display='';
  document.getElementById('btnPause').textContent='⏸ Pausar';
  const m=getMateria(timerMateriaId);
  document.getElementById('timerStatus').textContent = `Estudando: ${m.name}`;
  document.getElementById('timerDisplay').className='timer-display running';
  timerInterval = setInterval(()=>{
    timerRemaining--;
    document.getElementById('timerDisplay').textContent=fmtTime(timerRemaining);
    if(timerRemaining<=0){
      clearInterval(timerInterval);
      beep(4);
      toast('🔔 Tempo esgotado! Sessão registrada.','success');
      timerFinish();
    }
  },1000);
}
function timerPause(){
  if(timerRunning){
    clearInterval(timerInterval); timerRunning=false; timerPaused=true;
    document.getElementById('btnPause').textContent='▶ Continuar';
    document.getElementById('timerDisplay').className='timer-display paused';
    document.getElementById('timerStatus').textContent='Pausado.';
  } else {
    timerStart();
  }
}
function timerFinish(){
  const dur = timerTargetSeconds;
  const sess = { id:uid(), materiaId:timerMateriaId, duration:dur, date:today(), startedAt:timerStartTs||new Date().toISOString() };
  sessions.push(sess); save(userKey('sessions'), sessions);
  const mi = materias.findIndex(m=>m.id===timerMateriaId);
  if(mi>-1){ materias[mi].totalMin += Math.round(dur/60); save(userKey('materias'),materias); }
  updateStreak();
  renderTodaySessions();
  timerReset();
}
function timerStop(){
  clearInterval(timerInterval);
  const elapsed = timerTargetSeconds - Math.max(timerRemaining,0);
  if(elapsed<10){ toast('Sessão muito curta para salvar.'); timerReset(); return; }
  const sess = { id:uid(), materiaId:timerMateriaId, duration:elapsed, date:today(), startedAt:timerStartTs||new Date().toISOString() };
  sessions.push(sess); save(userKey('sessions'), sessions);
  const mi = materias.findIndex(m=>m.id===timerMateriaId);
  if(mi>-1){ materias[mi].totalMin += Math.round(elapsed/60); save(userKey('materias'),materias); }
  updateStreak();
  toast(`Sessão salva! ${fmtMin(Math.round(elapsed/60))} de ${getMateria(timerMateriaId).name}`,'success');
  timerReset();
  renderTodaySessions();
}
function timerReset(){
  clearInterval(timerInterval);
  timerRunning=false; timerPaused=false; timerStartTs=null; timerRemaining=0; timerTargetSeconds=0;
  document.getElementById('btnStart').style.display='';
  document.getElementById('btnPause').style.display='none';
  document.getElementById('btnStop').style.display='none';
  document.getElementById('btnPause').textContent='⏸ Pausar';
  document.getElementById('timerStatus').textContent='';
  document.getElementById('timerDisplay').className='timer-display';
  previewTimer();
}

// ═══════════════════════════════════════════════
//  POMODORO (até 8 ciclos, bip a cada fase)
// ═══════════════════════════════════════════════
function renderPomo(){
  renderPomoChoices();
  const sel = document.getElementById('pomoMateria');
  sel.innerHTML = materias.map(m=>`<option value="${m.id}">${m.name}</option>`).join('');
}
function renderPomoChoices(){
  document.getElementById('pomoWorkChoices').innerHTML = [5,10,25,30].map(v=>
    `<div class="choice-chip ${v===pomoWork?'selected':''}" onclick="pickPomoWork(${v})">${v} min</div>`
  ).join('');
}
function pickPomoWork(v){
  if(pomoRunning||pomoPaused){ toast('Encerre o pomodoro atual antes de trocar a duração.'); return; }
  pomoWork = v; renderPomoChoices();
}
function updatePomoDisplay(){
  const m=Math.floor(pomoRemaining/60), s=pomoRemaining%60;
  document.getElementById('pomoDisplay').textContent = `${z(m)}:${z(s)}`;
  document.getElementById('pomoStatus').textContent = `Ciclo ${pomoCurrentCycle} de ${pomoCyclesTotal} — ${pomoPhase==='work'?'Estudando 📖':'Em descanso ⏸'}`;
}
function pomoStart(){
  if(!materias.length){ toast('Adicione matérias primeiro.'); return; }
  if(!pomoRunning && !pomoPaused){
    pomoBreakMin = parseInt(document.getElementById('pomoBreak').value)||5;
    pomoCyclesTotal = parseInt(document.getElementById('pomoCyclesSelect').value)||4;
    pomoMateriaId = document.getElementById('pomoMateria').value;
    pomoCurrentCycle = 1; pomoPhase='work'; pomoRemaining = pomoWork*60; pomoAccumWorkSec = 0;
  }
  pomoRunning = true; pomoPaused = false;
  document.getElementById('pomoBtnStart').style.display='none';
  document.getElementById('pomoBtnPause').style.display='';
  document.getElementById('pomoBtnStop').style.display='';
  document.getElementById('pomoBtnPause').textContent='⏸ Pausar';
  updatePomoDisplay();
  pomoInterval = setInterval(()=>{
    pomoRemaining--;
    if(pomoRemaining<0){ pomoAdvancePhase(); return; }
    updatePomoDisplay();
  },1000);
}
function pomoAdvancePhase(){
  if(pomoPhase==='work'){
    pomoAccumWorkSec += pomoWork*60;
    if(pomoCurrentCycle<pomoCyclesTotal){
      beep(2);
      toast('⏸ Hora do descanso!','success');
      pomoPhase='break'; pomoRemaining = pomoBreakMin*60;
      updatePomoDisplay();
    } else {
      pomoFinish();
      return;
    }
  } else {
    beep(2);
    toast('📖 Hora de voltar a estudar!','success');
    pomoCurrentCycle++; pomoPhase='work'; pomoRemaining = pomoWork*60;
    updatePomoDisplay();
  }
}
function pomoFinish(){
  clearInterval(pomoInterval);
  beep(5);
  toast('⏲️ Pomodoro concluído! Ótimo trabalho.','success');
  logPomoSession();
  pomoReset();
}
function pomoPause(){
  if(pomoRunning){
    clearInterval(pomoInterval); pomoRunning=false; pomoPaused=true;
    document.getElementById('pomoBtnPause').textContent='▶ Continuar';
  } else {
    pomoStart();
  }
}
function pomoStop(){
  clearInterval(pomoInterval);
  if(pomoPhase==='work'){
    const elapsedThisPhase = pomoWork*60 - Math.max(pomoRemaining,0);
    pomoAccumWorkSec += elapsedThisPhase;
  }
  if(pomoAccumWorkSec>=10) logPomoSession();
  else toast('Pomodoro encerrado.');
  pomoReset();
}
function logPomoSession(){
  if(pomoAccumWorkSec<10) return;
  const sess = { id:uid(), materiaId:pomoMateriaId, duration:pomoAccumWorkSec, date:today(), startedAt:new Date().toISOString() };
  sessions.push(sess); save(userKey('sessions'), sessions);
  const mi = materias.findIndex(m=>m.id===pomoMateriaId);
  if(mi>-1){ materias[mi].totalMin += Math.round(pomoAccumWorkSec/60); save(userKey('materias'),materias); }
  updateStreak();
  renderTodaySessions();
}
function pomoReset(){
  pomoRunning=false; pomoPaused=false; pomoCurrentCycle=1; pomoPhase='work'; pomoRemaining=0; pomoAccumWorkSec=0;
  document.getElementById('pomoDisplay').textContent='00:00';
  document.getElementById('pomoStatus').textContent='Configure e inicie quando quiser.';
  document.getElementById('pomoBtnStart').style.display='';
  document.getElementById('pomoBtnPause').style.display='none';
  document.getElementById('pomoBtnPause').textContent='⏸ Pausar';
  document.getElementById('pomoBtnStop').style.display='none';
}

