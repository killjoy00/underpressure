import {cp,mkdir,rm,writeFile,readFile} from "node:fs/promises";
const endpoint=(process.env.GAME_API_URL||"").trim();
let online="";
if(endpoint){const u=new URL(endpoint);if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash)throw Error("GAME_API_URL must be an HTTPS origin without credentials or path");online=u.origin}
await rm("dist",{recursive:true,force:true});await mkdir("dist",{recursive:true});
await cp("public","dist",{recursive:true});await cp("src/match.mjs","dist/match.mjs");
await writeFile("dist/runtime-config.js","export const nativeBuild=true;\nexport const onlineEndpoint="+JSON.stringify(online)+";\n");
const html=await readFile("dist/index.html","utf8");if(!html.includes("./app.js"))throw Error("Native assets must use relative paths");
console.log("Native web bundle ready: "+(online?"HTTPS multiplayer endpoint configured":"offline practice only"));
