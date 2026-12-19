// Presentation only: consume the public snapshot, never choices or private hull risk.
export function rescueView(s,id,requested=""){
 const me=s.players.find(p=>p.id===id),eligible=s.players.filter(p=>p.status!=="spectator");
 const aboard=eligible.filter(p=>p.status==="aboard").sort((a,b)=>b.total-a.total||String(a.id).localeCompare(String(b.id)));
 const watching=s.phase==="dive"&&!!me&&me.status!=="aboard";
 const focusId=watching&&aboard.some(p=>p.id===requested)?requested:"";
 const previewIds=watching?(focusId?[focusId]:aboard.slice(0,4).map(p=>p.id)):[];
 return {watching,focusId,previewIds,aboardCount:aboard.length,points:s.points||0,
  rank:me&&me.status!=="spectator"?1+eligible.filter(p=>p.total>me.total).length:null,
  total:me?.total||0,leaderTotal:Math.max(0,...eligible.map(p=>p.total))};
}
export function enteredRescue(previous,s,id){
 const own=s.players.find(p=>p.id===id);
 return s.phase==="dive"&&own?.status==="escaped"&&(!previous||previous.match!==s.match||previous.round!==s.round||previous.players.find(p=>p.id===id)?.status!=="escaped");
}
