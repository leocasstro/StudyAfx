// ═══════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════
function uid(){ return Math.random().toString(36).slice(2,9); }
function fmtTime(sec){ sec=Math.max(0,sec); const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60; return `${z(h)}:${z(m)}:${z(s)}`; }
function fmtMin(min){ if(min<60)return min+'min'; const h=Math.floor(min/60),rm=min%60; return rm?`${h}h${rm}m`:`${h}h`; }
function z(n){ return String(n).padStart(2,'0'); }
function today(){ return new Date().toISOString().slice(0,10); }
function formatDate(iso){ const d=new Date(iso+'T12:00:00'); return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}); }
function formatDateTime(iso){ const d=new Date(iso); return d.toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
function getMateria(id){ return materias.find(m=>m.id===id)||{name:'Desconhecida',color:'#888'}; }
function todaySec(){ return sessions.filter(s=>s.date===today()).reduce((a,s)=>a+s.duration,0); }
function toast(msg,type='info'){ const w=document.getElementById('toastWrap'); const t=document.createElement('div'); t.className=`toast ${type}`; t.innerHTML=(type==='success'?'✅ ':'ℹ️ ')+msg; w.appendChild(t); setTimeout(()=>t.remove(),3000); }

// ═══════════════════════════════════════════════
//  BIP / ALARME (Web Audio, sem arquivos externos)
// ═══════════════════════════════════════════════
let audioCtx = null;
function beep(times=1, freq=880, dur=180, gap=140){
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    let t = audioCtx.currentTime;
    for(let i=0;i<times;i++){
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type='square'; osc.frequency.value=freq;
      gain.gain.setValueAtTime(0.001,t);
      gain.gain.exponentialRampToValueAtTime(0.18, t+0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t+dur/1000);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t); osc.stop(t+dur/1000+0.02);
      t += (dur+gap)/1000;
    }
  }catch(e){ /* áudio indisponível — ignora silenciosamente */ }
}

