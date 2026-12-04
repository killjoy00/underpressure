// Device-local career ledger. Keep totals independent of recent match cards.
const modes=["all","online","practice"];
const blank=()=>({matches:0,wins:0,points:0,best:0,deepest:0,solos:0,implosions:0,dives:0,closeCalls:0,soloLaunches:0});
export function newLedger(){return {version:2,stats:Object.fromEntries(modes.map(m=>[m,blank()])),recent:[],receipts:[],cutoff:0}}
const valid=r=>r&&typeof r.id==="string"&&r.id.length>0&&Number.isFinite(r.total)&&Array.isArray(r.dives)&&["practice","online"].includes(r.mode)&&Number.isFinite(r.at);
function count(s,r){s.matches++;s.wins+=Number(r.rank===1);s.points+=r.total;s.best=Math.max(s.best,r.total);for(const d of r.dives){s.dives++;if(d.outcome==="escaped"){s.deepest=Math.max(s.deepest,Number(d.depth)||0);s.solos+=Number(!!d.solo);s.closeCalls+=Number((d.closeCallBonus||0)>0);s.soloLaunches+=Number((d.soloLaunchBonus||0)>0)}else if(d.outcome==="lost")s.implosions++}}
export function appendRecord(l,r){if(!valid(r)||r.at<=l.cutoff||l.receipts.some(x=>x.id===r.id))return false;
 for(const m of ["all",r.mode])count(l.stats[m],r);
 l.recent=[r,...l.recent].sort((a,b)=>b.at-a.at).slice(0,100);
 l.receipts.push({id:r.id,at:r.at});l.receipts.sort((a,b)=>b.at-a.at);
 if(l.receipts.length>1024){const removed=l.receipts.splice(1024);l.cutoff=Math.max(l.cutoff,...removed.map(x=>x.at));}
 return true;
}
export function normalizeLedger(value,legacy=[]){if(value?.version===2&&modes.every(m=>value.stats?.[m]&&Object.keys(blank()).filter(k=>!["closeCalls","soloLaunches"].includes(k)).every(k=>Number.isFinite(value.stats[m][k])))&&Array.isArray(value.recent)&&Array.isArray(value.receipts)&&Number.isFinite(value.cutoff)){for(const mode of modes){const recent=value.recent.filter(r=>mode==="all"||r.mode===mode);for(const [field,bonus] of [["closeCalls","closeCallBonus"],["soloLaunches","soloLaunchBonus"]])if(!Number.isFinite(value.stats[mode][field]))value.stats[mode][field]=recent.flatMap(r=>r.dives||[]).filter(d=>d.outcome==="escaped"&&(d[bonus]||0)>0).length}return value;}
 const l=newLedger();for(const r of (Array.isArray(legacy)?legacy:[]).filter(valid).sort((a,b)=>a.at-b.at))appendRecord(l,r);return l;}
export function summary(l,mode="all"){return {...(l.stats[mode]||l.stats.all)}}
