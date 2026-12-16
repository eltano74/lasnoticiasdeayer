// Placa de efeméride estilo "tapa de diario" de La Hoja de Ayer.
// Uso: node herramientas/efemeride-tapa.js efemeride.json salida.png [posteo|historia]
// efemeride.json: {"fechaLarga":"DOMINGO 18 DE DICIEMBRE DE 2022","hace":"Hace 4 años","volanta":"MUNDIAL QATAR 2022",
//   "titulo","bajada","tono":"celeste|rojo|verde|esperanza|dorado|memoria|negro"}
// "memoria": versión sobria en blanco y negro, para fechas trágicas.
const {chromium}=require('playwright');const fs=require('fs');
const [,,path,out,formato='posteo']=process.argv;
const E=JSON.parse(fs.readFileSync(path,'utf8'));
const story=formato==='historia';const H=story?1920:1350;
const T={celeste:{bg:'#F3ECDD',ink:'#17191E',acc:'#3E8FD0',accInk:'#FFFFFF',sub:'#3F3A33'},
         rojo:{bg:'#F3ECDD',ink:'#17191E',acc:'#B3261E',accInk:'#FFFFFF',sub:'#3F3A33'},
         verde:{bg:'#F3ECDD',ink:'#17191E',acc:'#1F6B45',accInk:'#FFFFFF',sub:'#3F3A33'},
         dorado:{bg:'#14161C',ink:'#F3ECDD',acc:'#D9A93B',accInk:'#14161C',sub:'#CFC7B6'},
         negro:{bg:'#0E0F11',ink:'#ECEBE7',acc:'#ECEBE7',accInk:'#0E0F11',sub:'#B8B9BE'},
         esperanza:{bg:'#EEF3E6',ink:'#17191E',acc:'#2E8B4E',accInk:'#FFFFFF',sub:'#36423A'},
         memoria:{bg:'#E4E3DF',ink:'#111214',acc:'#111214',accInk:'#E4E3DF',sub:'#3A3B3F'}};
const C=T[E.tono]||T.celeste;const mem=E.tono==='memoria'||E.tono==='negro';
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const grain=`background-image:radial-gradient(${E.tono==='negro'?'rgba(255,255,255,.04)':mem?'rgba(0,0,0,.035)':'rgba(120,90,40,.05)'} 1px,transparent 1px);background-size:6px 6px`;
const html=(t,b)=>`<html><head><style>*{box-sizing:border-box;margin:0}
.m{font-family:'DejaVu Sans Mono',monospace;letter-spacing:.16em;font-weight:700}
.rule{height:0;border-top:${mem?3:4}px solid ${C.ink}}.rule2{height:9px;border-top:4px solid ${C.ink};border-bottom:2px solid ${C.ink}}</style></head><body>
<div id="c" style="width:1080px;height:${H}px;background:${C.bg};${grain};color:${C.ink};padding:${story?'210px 80px 240px':'70px 80px'};display:flex;flex-direction:column;gap:${story?30:22}px;overflow:hidden">
<div style="display:flex;justify-content:space-between;font-size:22px;color:${C.sub}" class="m"><span>${mem?'MEMORIA':'EFEMÉRIDE'}</span><span>${esc(E.hace||'EDICIÓN ESPECIAL')}</span></div>
<div style="text-align:center;font-family:Gelasio,'Crimson Text',serif;font-weight:700;font-size:${story?118:104}px;line-height:1;letter-spacing:-.01em">La Hoja de Ayer</div>
<div class="rule2"></div>
<div class="m" style="text-align:center;font-size:21px;color:${C.sub}">BUENOS AIRES · ${esc(E.fechaLarga)}</div>
<div class="rule"></div>
${E.volanta?`<div style="align-self:flex-start;background:${C.acc};color:${C.accInk};font-family:Anton,sans-serif;font-size:36px;letter-spacing:.04em;padding:8px 18px 6px">${esc(E.volanta)}</div>`:''}
<div id="t" style="font-family:Anton,'Archivo Black',sans-serif;font-size:${t}px;line-height:1.06;text-transform:uppercase;letter-spacing:.005em">${esc(E.titulo)}</div>
<div id="b" style="font-family:'Crimson Text',Gelasio,serif;font-size:${b}px;line-height:1.3;color:${C.sub}"><span style="float:left;font-family:Gelasio,serif;font-weight:700;font-size:${Math.round(b*2.7)}px;line-height:.82;padding:6px 12px 0 0;color:${mem?C.ink:C.acc}">${esc(E.bajada.charAt(0))}</span>${esc(E.bajada.slice(1))}</div>
<div style="margin-top:auto" class="rule"></div>
<div style="display:flex;justify-content:space-between;align-items:center;font-size:22px" class="m"><span style="color:${C.sub}">NOS VEMOS AYER.</span><span>LAHOJADEAYER.COM.AR</span></div>
</div></body></html>`;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:H}});
let t=story?175:160,b=story?52:48;
for(let i=0;i<30;i++){await p.setContent(html(t,b));await p.waitForTimeout(80);
 const fits=await p.evaluate(()=>{const c=document.getElementById('c');return c.scrollHeight<=c.clientHeight});
 if(fits)break; t=Math.round(t*0.94); b=Math.max(30,Math.round(b*0.96));}
await p.screenshot({path:out});await br.close();console.log('ok',out,t,b);})();
