// Gera uma cópia estática (só visualização) do site para GitHub Pages.
// Uso: node scripts/static-demo.mjs http://localhost:3100 /imoveis ../imoveis-pages
import fs from "fs"; import path from "path";
const [ORIGIN, BASE, OUT] = process.argv.slice(2);
const SKIP = /^\/(admin|login|api|submeter-imovel)/;
const pages = new Set(["/"]), queue = ["/"], assets = new Set();
const out = (p) => path.join(OUT, decodeURIComponent(p));
const pre = (u) => BASE + u;

const MENU_JS = `<style>
header.is-solid{background:rgba(255,255,255,.95)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:1px solid #eee}
header.is-solid nav a,header.is-solid button{color:#202020!important}
header.is-solid nav a:hover,header.is-solid button:hover{color:#C94B49!important}
header.is-solid a.btn{background:#C94B49!important;color:#fff!important}
header.is-solid > div{height:72px!important}
header.is-solid img[src*="logo"]{height:2.5rem!important}
</style>
<script>
(function(){var h=document.querySelector("header");if(!h||!h.classList.contains("bg-transparent"))return;var l=h.querySelector("img[src*=logo-light]");var L=l&&l.getAttribute("src");
function u(){var on=window.scrollY>40;h.classList.toggle("is-solid",on);if(l)l.setAttribute("src",on?L.replace("logo-light","logo"):L);}
u();window.addEventListener("scroll",u,{passive:true});})();
</script><script>
document.addEventListener("click",function(e){
 var b=e.target.closest('[aria-label="Abrir menu"],[aria-label="Fechar menu"]');
 var d=document.querySelector('nav[aria-label="Menu móvel"]'); if(!d)return; var w=d.parentElement, o=w.firstElementChild;
 if(b||e.target===o){var open=!d.classList.contains("translate-x-0");
  d.classList.toggle("translate-x-0",open);d.classList.toggle("translate-x-full",!open);
  o.classList.toggle("opacity-100",open);o.classList.toggle("opacity-0",!open);
  w.classList.toggle("pointer-events-auto",open);w.classList.toggle("pointer-events-none",!open);
  document.body.style.overflow=open?"hidden":"";}
 var f=e.target.closest('button[type="submit"],form button:not([type])');
 if(f){e.preventDefault();alert("Versão de demonstração: os formulários estão desativados.");}
});
document.addEventListener("submit",function(e){e.preventDefault();alert("Versão de demonstração: os formulários estão desativados.");});
</script>
<div style="position:fixed;bottom:0;left:0;right:0;z-index:55;background:#202020;color:#fff;font:12px/1.4 sans-serif;text-align:center;padding:6px">Protótipo de demonstração — dados fictícios, formulários desativados</div>`;

function rewrite(html) {
  html = html.replace(/\/_next\/image\?url=([^&"\s]+)(&amp;|&)w=\d+(&amp;|&)q=\d+/g, (m, u) => decodeURIComponent(u));
  html = html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/g, (m, c) => /^\s*(\$R|requestAnimationFrame)/.test(c) && !/src=/.test(m.slice(0, m.indexOf(">"))) ? m : "")
             .replace(/style="opacity:0;transform:translateY\(\d+px\)"/g, "")
             .replace(/<link[^>]+rel="(preload|modulepreload)"[^>]+as="script"[^>]*>/g, "")
             .replace(/<link[^>]+as="script"[^>]+rel="(preload|modulepreload)"[^>]*>/g, "");
  html = html.replace(/(href|src|action|poster)="(\/[^"]*)"/g, (m, a, u) => {
    if (u.startsWith("//")) return m;
    const [p] = u.split(/[?#]/); const clean = p.replace(/&amp;.*/, "");
    if (a === "href" && !/\.[a-z0-9]{2,5}$/i.test(clean) && !clean.startsWith("/_next")) {
      if (!SKIP.test(clean) && !pages.has(clean)) { pages.add(clean); queue.push(clean); }
      if (SKIP.test(clean)) return `${a}="${pre("/contactos/")}"`;
      return `${a}="${pre(clean === "/" ? "/" : clean + "/")}"`;
    }
    assets.add(clean); return `${a}="${pre(clean)}"`;
  });
  html = html.replace(/srcset="([^"]*)"/gi, (m, v) => `srcset="${v.replace(/(^|,\s*)(\/[^\s,]+)/g, (x, s, u) => { assets.add(u.split("?")[0]); return s + pre(u.split("?")[0]); })}"`);
  html = html.replace(/url\((['"]?)(\/[^)'"]+)\1\)/g, (m, q, u) => { assets.add(u); return `url(${q}${pre(u)}${q})`; });
  return html.replace("</body>", MENU_JS + "</body>");
}

while (queue.length) {
  const p = queue.shift();
  const r = await fetch(ORIGIN + p); if (!r.ok) { console.log("skip", r.status, p); continue; }
  const file = p === "/" ? out("/index.html") : out(p + "/index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, rewrite(await r.text()));
}
const done = new Set();
for (const a of assets) {
  if (done.has(a)) continue; done.add(a);
  const r = await fetch(ORIGIN + a); if (!r.ok) { console.log("asset", r.status, a); continue; }
  let buf = Buffer.from(await r.arrayBuffer());
  if (a.endsWith(".css")) {
    let css = buf.toString().replace(/url\((['"]?)(\/[^)'"]+)\1\)/g, (m, q, u) => { if (!done.has(u)) assets.add(u); return `url(${q}${pre(u)}${q})`; });
    buf = Buffer.from(css);
  }
  fs.mkdirSync(path.dirname(out(a)), { recursive: true }); fs.writeFileSync(out(a), buf);
}
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
fs.copyFileSync(path.join(OUT, "index.html"), path.join(OUT, "404.html"));
console.log("pages", pages.size, "assets", done.size);
