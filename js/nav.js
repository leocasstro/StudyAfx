// ═══════════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════════
const titles = {dashboard:'Home',ciclo:'Ciclo de Estudos',cronometro:'Cronômetro',materias:'Matérias',edital:'Edital',revisoes:'Revisões',historico:'Histórico'};
function goPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  document.querySelector(`.nav-item[onclick="goPage('${id}')"]`).classList.add('active');
  document.getElementById('pageTitle').textContent = titles[id];
  renderPage(id);
}
function renderPage(id){
  if(id==='dashboard') renderDashboard();
  if(id==='ciclo') renderCiclo();
  if(id==='cronometro') renderCronometro();
  if(id==='materias') renderMaterias();
  if(id==='edital') renderEditais();
  if(id==='revisoes') renderRevisoes();
  if(id==='historico') renderHistorico();
}

