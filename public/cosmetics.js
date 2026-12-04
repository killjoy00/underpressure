// Device-local cosmetics. These are not authoritative online achievements.
export const rewards=Object.freeze({
 animal:{golden_otter:{stat:"wins",goal:5,label:"Golden otter"},moon_axolotl:{stat:"deepest",goal:800,label:"Moon axolotl"}},
 suit:{treasure:{stat:"matches",goal:5,label:"Treasure gold"},midnight:{stat:"online",goal:10,label:"Midnight blue"}},
 accessory:{pearl:{stat:"closeCalls",goal:5,label:"Pearl tiara"},lantern:{stat:"solos",goal:3,label:"Glow lantern"}},
 pod:{shell:{stat:"soloLaunches",goal:5,label:"Scallop pod"},jelly:{stat:"dives",goal:60,label:"Jelly pod"}}
});
export function reward(category,value){return rewards[category]?.[value]}
export function allowed(stats,category,value){const r=reward(category,value);return !r||(stats[r.stat]||0)>=r.goal}
export function requirement(stats,category,value){const r=reward(category,value);if(!r)return "";const names={wins:"first-place finishes",matches:"expeditions",deepest:"m deepest escape",online:"online expeditions",closeCalls:"close calls",solos:"last-aboard escapes",soloLaunches:"solo launches",dives:"dives"};return r.label+" · "+Math.min(stats[r.stat]||0,r.goal)+"/"+r.goal+" "+names[r.stat]}
export function careerTitle(stats){let t="New Diver";for(const [name,stat,goal] of [["Deckhand","matches",1],["Deep Diver","deepest",600],["Captain","wins",5],["Last Aboard Legend","solos",3],["Expedition Veteran","matches",25]])if((stats[stat]||0)>=goal)t=name;return t}
