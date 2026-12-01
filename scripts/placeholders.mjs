// Gera placeholders ilustrativos identificados (SVG) para prototipagem.
import { writeFileSync, mkdirSync } from "node:fs";
const skies = [["#2b3445","#c98f7a"],["#3b4a63","#e2b59a"],["#1f2b3d","#7d8fa8"],["#4a5870","#f0cdb4"],["#28323f","#a9b6c6"],["#36435a","#d9a48c"]];
function rnd(seed){ let s=seed*9301+49297; return ()=>((s=(s*9301+49297)%233280)/233280); }
function scene(seed, kind, w=1600, h=1000, label="IMAGEM ILUSTRATIVA — PLACEHOLDER") {
  const r = rnd(seed+7), [a,b] = skies[seed % skies.length];
  let el = "";
  const ground = h*0.78;
  // trees / background
  for (let i=0;i<14;i++){ const x=r()*w, rr=30+r()*70; el+=`<circle cx="${x}" cy="${ground-rr*0.4}" r="${rr}" fill="#1d2a22" opacity=".55"/>`; }
  const n = kind==="tower"?3:kind==="land"?0:kind==="warehouse"?1:2;
  for (let i=0;i<n;i++){
    const bw = kind==="tower"? 180+r()*140 : kind==="warehouse"? 900 : 420+r()*260;
    const bh = kind==="tower"? 380+r()*300 : kind==="warehouse"? 220 : 200+r()*140;
    const x = kind==="warehouse"? 350 : 120+i*(w/n)+r()*80, y = ground-bh;
    const body = kind==="warehouse"? "#9aa1a8" : ["#e9e4dc","#d8d2c8","#3a3a3a","#f4f1ec"][Math.floor(r()*4)];
    el += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${body}"/>`;
    if (kind!=="warehouse") el += `<rect x="${x-20}" y="${y-14}" width="${bw+40}" height="16" fill="#202020"/>`;
    const cols = Math.max(2,Math.floor(bw/70)), rows = Math.max(1,Math.floor(bh/80));
    for (let c=0;c<cols;c++) for (let k=0;k<rows;k++){
      const lit = r()>0.45;
      el += `<rect x="${x+18+c*(bw-36)/cols}" y="${y+18+k*(bh-30)/rows}" width="${(bw-36)/cols-14}" height="${(bh-30)/rows-20}" fill="${lit?"#f6d9a6":"#5b6676"}" opacity="${lit?.95:.8}"/>`;
    }
  }
  if (kind==="pool") el += `<rect x="${w*0.15}" y="${ground+30}" width="${w*0.5}" height="70" fill="#7cc3d6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#s)"/>${el}
<rect y="${ground}" width="${w}" height="${h-ground}" fill="${kind==="land"?"#8a7a55":"#3e4a3a"}"/>
<rect x="24" y="${h-58}" width="${label.length*10.5+28}" height="34" fill="#000" opacity=".45"/>
<text x="38" y="${h-35}" font-family="Arial,sans-serif" font-size="16" letter-spacing="2" fill="#fff">${label}</text></svg>`;
}
const out=(p,s)=>{mkdirSync(p.split("/").slice(0,-1).join("/"),{recursive:true});writeFileSync(p,s);};
const kinds=["house","tower","pool","house","tower","warehouse","land","house","pool","tower","house","pool"];
kinds.forEach((k,i)=>out(`public/images/properties/p${i+1}.svg`, scene(i+1,k)));
out("public/images/properties/placeholder.svg", scene(99,"house"));
out("public/images/hero/hero.svg", scene(3,"tower",2400,1400));
out("public/images/about/about.svg", scene(5,"tower",1200,1400));
out("public/images/about/about-2.svg", scene(8,"pool",1600,1000));
const cats={moradias:"pool",apartamentos:"tower",terrenos:"land",escritorios:"tower",lojas:"house",armazens:"warehouse",condominios:"house",empreendimentos:"tower"};
Object.entries(cats).forEach(([s,k],i)=>out(`public/images/categories/${s}.svg`, scene(20+i,k,1000,1250)));
["matola","matola-rio","fomento","liberdade","machava","tchumene","maputo","costa-do-sol","sommerschield","triunfo","polana"].forEach((s,i)=>out(`public/images/locations/${s}.svg`, scene(40+i,i%3?"house":"tower",1200,900)));
console.log("ok");
