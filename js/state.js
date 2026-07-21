// ═══════════════════════════════════════════════
//  STATE (por usuário)
// ═══════════════════════════════════════════════
let materias = [];
let sessions = [];
let cicloState = { done:[] };
let streak = { days:[], lastStudy:null };
let metaHoras = 4;
let editais = [];
let revLog = [];
let newEditalLogo = null;

let timerInterval = null;
let timerRemaining = 0;
let timerTargetSeconds = 0;
let timerRunning = false;
let timerPaused = false;
let timerMateriaId = null;
let timerStartTs = null;

let pomoWork=25, pomoBreakMin=5, pomoCyclesTotal=4;
let pomoCurrentCycle=1, pomoPhase='work', pomoRemaining=0, pomoInterval=null, pomoRunning=false, pomoPaused=false, pomoMateriaId=null, pomoAccumWorkSec=0;

const COLORS = ['#6c63ff','#00d4aa','#ff6b6b','#ffd166','#4ecdc4','#a78bfa','#f472b6','#fb923c','#34d399','#60a5fa'];
let selectedColor = COLORS[0];

function initUserData(){
  materias = load(userKey('materias'), []);
  sessions = load(userKey('sessions'), []);
  cicloState = load(userKey('ciclo'), { done:[] });
  streak = load(userKey('streak'), { days:[], lastStudy:null });
  metaHoras = load(userKey('meta'), 4);
  editais = load(userKey('editais'), []);
  revLog = load(userKey('revLog'), []);
  revScheduled = load(userKey('revScheduled'), []);
  if(!materias.length){
    materias = [
      {id:uid(),name:'Língua Portuguesa',area:'linguagens',goal:6,color:'#6c63ff',totalMin:0},
      {id:uid(),name:'Matemática',area:'exatas',goal:5,color:'#00d4aa',totalMin:0},
      {id:uid(),name:'Direito Constitucional',area:'juridica',goal:8,color:'#ff6b6b',totalMin:0},
      {id:uid(),name:'Informática',area:'informatica',goal:3,color:'#ffd166',totalMin:0},
    ];
    save(userKey('materias'), materias);
  }
  updateStreak();
  goPage('dashboard');
}

