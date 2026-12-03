// Deterministic original matte-color icon drawn with simple shapes, no external artwork.
// Replace the generated Capacitor PNG assets, respecting each platform's existing dimensions.
import {readdir,readFile,writeFile} from "node:fs/promises";import {deflateSync} from "node:zlib";import {join} from "node:path";
const platform=process.argv[2];if(!["android","ios"].includes(platform))throw Error("Platform required");
const root=platform==="android"?"android/app/src/main/res":"ios/App/App/Assets.xcassets";
let n=0;const ink=[37,78,91],teal=[98,177,181],mint=[196,229,213],coral=[240,164,151],cream=[255,239,199];
function crc(buf){let c=0xffffffff;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(type,data){const t=Buffer.from(type);const len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([len,t,data,sum])}
const ellipse=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
function sample(x,y,foreground){let col=foreground?[0,0,0,0]:[...mint,255];const draw=(yes,v)=>{if(yes)col=[...v,255]};
 // Rounded porthole, friendly otter, little goggles and vest.
 draw(ellipse(x,y,.5,.5,.34,.34),ink);draw(ellipse(x,y,.5,.5,.31,.31),teal);draw(ellipse(x,y,.5,.5,.278,.278),cream);
 draw(ellipse(x,y,.385,.405,.077,.083)||ellipse(x,y,.615,.405,.077,.083),ink);
 draw(ellipse(x,y,.385,.405,.060,.067)||ellipse(x,y,.615,.405,.060,.067),coral);
 draw(ellipse(x,y,.5,.59,.15,.12),ink);draw(ellipse(x,y,.5,.59,.134,.102),coral);
 draw(ellipse(x,y,.5,.48,.177,.145),ink);draw(ellipse(x,y,.5,.48,.161,.13),[207,157,113]);
 draw(ellipse(x,y,.5,.528,.09,.055),cream);
 draw(ellipse(x,y,.447,.475,.014,.019)||ellipse(x,y,.553,.475,.014,.019),ink);draw(ellipse(x,y,.5,.513,.023,.015),ink);
 draw(ellipse(x,y,.447,.406,.039,.023)||ellipse(x,y,.553,.406,.039,.023),ink);
 draw(ellipse(x,y,.447,.406,.029,.015)||ellipse(x,y,.553,.406,.029,.015),[151,220,223]);return col}
function png(w,h,foreground=false){const stride=1+w*4,raw=Buffer.alloc(h*stride);for(let y=0;y<h;y++){for(let x=0;x<w;x++){const s=Math.min(w,h);const color=sample((x-(w-s)/2)/s,(y-(h-s)/2)/s,foreground);const j=y*stride+1+x*4;raw.set(color,j)}}const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w,0);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",hdr),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))])}
async function walk(path){for(const e of await readdir(path,{withFileTypes:true})){const p=join(path,e.name);if(e.isDirectory())await walk(p);else if(/\.png$/i.test(p)&&(/ic_launcher|AppIcon|splash/i.test(p))){const old=await readFile(p);if(old.length<24||old.readUInt32BE(0)!==0x89504e47)continue;const w=old.readUInt32BE(16),h=old.readUInt32BE(20);if(w>0&&h>0&&w*h<=16777216){await writeFile(p,png(w,h,/foreground/i.test(p)));n++}}}}
await walk(root);if(!n)throw Error("No native artwork found to brand");console.log("Replaced "+n+" native icon/splash PNG assets.");
