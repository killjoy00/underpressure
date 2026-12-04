// Use resolved per-dive results, never cumulative standings, for round awards.
export function roundRanked(s){const a=s.players.filter(p=>p.status!=="spectator"&&p.dives?.some(d=>d.round===s.round)).map(p=>({...p,roundPoints:p.dives.find(d=>d.round===s.round).points})).sort((a,b)=>b.roundPoints-a.roundPoints||a.id.localeCompare(b.id));return a.map(p=>({...p,rank:a.findIndex(q=>q.roundPoints===p.roundPoints)+1}))}
export function roundWinners(s){return roundRanked(s).filter(p=>p.rank===1&&p.roundPoints>0)}
