// ═══════════════════════════════════════════════
//  EDITAL
// ═══════════════════════════════════════════════
function renderEditais(){
  const list = editais.slice().sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999'));
  document.getElementById('editaisList').innerHTML = list.length ? list.map(e=>{
    let diasTxt = '';
    if(e.data){
      const dias = Math.ceil((new Date(e.data+'T00:00:00') - new Date(today()+'T00:00:00'))/86400000);
      diasTxt = dias>0 ? `· <span class="text-accent fw-bold">${dias}</span> dia(s) restante(s)` : dias===0 ? '· <span class="badge badge-warning">é hoje!</span>' : '· prova já realizada';
    }
    const cargosHtml = e.cargos.length ? e.cargos.map(c=>{
      const cls = c.nivel==='fundamental'?'badge-warning':c.nivel==='medio'?'badge-accent':'badge-success';
      const label = c.nivel==='fundamental'?'Fundamental':c.nivel==='medio'?'Médio':'Superior';
      return `<div class="materia-item"><div style="flex:1" class="materia-name">${c.nome}</div><span class="badge ${cls}">${label}</span><button class="btn btn-ghost btn-xs" style="margin-left:8px" onclick="deleteCargo('${e.id}','${c.id}')">🗑</button></div>`;
    }).join('') : `<div class="text-sm text-muted mb-2">Nenhum cargo adicionado ainda.</div>`;
    return `<div class="card mb-3">
      <div class="flex justify-between items-center mb-3">
        <div class="flex items-center gap-3">
          <div class="edital-card-logo" onclick="document.getElementById('editalLogoInput-${e.id}').click()" title="Clique para alterar o brasão/logo">
            ${e.logo?`<img src="${e.logo}">`:'📄'}
          </div>
          <input type="file" accept="image/*" id="editalLogoInput-${e.id}" style="display:none" onchange="handleExistingEditalLogo(event,'${e.id}')">
          <div><div class="card-title" style="margin:0">${e.nome}</div><div class="text-xs text-muted">📅 ${e.data?formatDate(e.data):'sem data definida'} ${diasTxt}</div></div>
        </div>
        <button class="btn btn-ghost btn-xs" onclick="deleteEdital('${e.id}')">🗑</button>
      </div>
      <div id="cargos-${e.id}">${cargosHtml}</div>
      <hr class="divider">
      <div class="flex gap-2" style="flex-wrap:wrap">
        <input type="text" id="cargoNome-${e.id}" placeholder="Nome do cargo" style="flex:2;min-width:140px">
        <select id="cargoNivel-${e.id}" style="flex:1;min-width:120px">
          <option value="fundamental">Fundamental</option>
          <option value="medio">Médio</option>
          <option value="superior">Superior</option>
        </select>
        <button class="btn btn-primary btn-sm" onclick="addCargo('${e.id}')">+ Cargo</button>
      </div>
    </div>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">📄</div>Nenhum edital criado ainda.</div>`;
}
function addEdital(){
  const nome = document.getElementById('editalNome').value.trim();
  const data = document.getElementById('editalData').value;
  if(!nome){ toast('Informe o nome do concurso.'); return; }
  editais.push({id:uid(), nome, data, cargos:[], logo:newEditalLogo});
  save(userKey('editais'), editais);
  document.getElementById('editalNome').value=''; document.getElementById('editalData').value='';
  resetEditalLogoPicker();
  toast('Edital criado!','success'); renderEditais();
}
function handleEditalLogoSelect(event){
  const file = event.target.files && event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    newEditalLogo = reader.result;
    const img = document.getElementById('editalLogoPreviewImg');
    img.src = newEditalLogo; img.style.display='block';
    document.getElementById('editalLogoPlaceholder').style.display='none';
  };
  reader.readAsDataURL(file);
}
function resetEditalLogoPicker(){
  newEditalLogo = null;
  document.getElementById('editalLogoInput').value = '';
  document.getElementById('editalLogoPreviewImg').style.display='none';
  document.getElementById('editalLogoPlaceholder').style.display='';
}
function handleExistingEditalLogo(event, editalId){
  const file = event.target.files && event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    const e = editais.find(x=>x.id===editalId);
    if(e){ e.logo = reader.result; save(userKey('editais'), editais); renderEditais(); toast('Logo atualizada!','success'); }
  };
  reader.readAsDataURL(file);
}
function addCargo(editalId){
  const nomeEl = document.getElementById(`cargoNome-${editalId}`);
  const nivelEl = document.getElementById(`cargoNivel-${editalId}`);
  const nome = nomeEl.value.trim();
  if(!nome){ toast('Informe o nome do cargo.'); return; }
  const e = editais.find(x=>x.id===editalId);
  e.cargos.push({id:uid(), nome, nivel:nivelEl.value});
  save(userKey('editais'), editais);
  toast('Cargo adicionado!','success'); renderEditais();
}
function deleteCargo(editalId, cargoId){
  const e = editais.find(x=>x.id===editalId);
  e.cargos = e.cargos.filter(c=>c.id!==cargoId);
  save(userKey('editais'), editais);
  renderEditais();
}
function deleteEdital(id){
  editais = editais.filter(e=>e.id!==id);
  save(userKey('editais'), editais);
  toast('Edital removido.'); renderEditais();
}

