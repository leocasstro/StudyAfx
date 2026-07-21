// ═══════════════════════════════════════════════
//  MODAL
// ═══════════════════════════════════════════════
function openModal(id){
  document.getElementById(id).classList.add('open');
  if(id==='modalMateria'){
    selectedColor=COLORS[0];
    document.getElementById('colorPicker').innerHTML = COLORS.map(c=>`<div class="color-swatch${c===selectedColor?' selected':''}" style="background:${c}" onclick="pickColor('${c}')"></div>`).join('');
  }
}
function closeModal(id){ document.getElementById(id).classList.remove('open'); }
function pickColor(c){
  selectedColor=c;
  document.querySelectorAll('.color-swatch').forEach(s=>{ s.classList.toggle('selected',s.style.background===c); });
}
document.querySelectorAll('.modal-overlay').forEach(o=>o.addEventListener('click',e=>{ if(e.target===o) o.classList.remove('open'); }));

