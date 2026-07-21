// ═══════════════════════════════════════════════
//  STREAK
// ═══════════════════════════════════════════════
function updateStreak(){
  const td = today();
  if(!streak.days.includes(td)&&sessions.some(s=>s.date===td)){
    streak.days.push(td); streak.lastStudy=td; save(userKey('streak'),streak);
  }
}
function calcStreak(){
  let count=0; const td=new Date();
  for(let i=0;i<365;i++){ const d=new Date(td); d.setDate(d.getDate()-i); if(streak.days.includes(d.toISOString().slice(0,10))) count++; else break; }
  return count;
}

