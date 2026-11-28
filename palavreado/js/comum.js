/* Partes compartilhadas pela home e pelo jogo: tema, cabeçalho e diálogos */
const $=id=>document.getElementById(id);
const root=document.documentElement;
const IC={
  win:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  retry:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/></svg>'
};
const LOGO='<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" class="lb"/><rect x="10.3" y="6.8" width="5.4" height="5.4" rx="1.6" class="lo"/><rect x="17.3" y="6.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="24.3" y="6.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="10.3" y="13.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="24.3" y="13.8" width="5.4" height="5.4" rx="1.6" class="lp"/><rect x="10.3" y="20.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="17.3" y="20.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="24.3" y="20.8" width="5.4" height="5.4" rx="1.6" class="lw"/><rect x="10.3" y="27.8" width="5.4" height="5.4" rx="1.6" class="lw"/></svg>';
const CABECALHO='<div class="bar"><a class="brand" href="index.html" aria-label="Palavreado, início">'+LOGO+'<h1>Palavreado</h1></a><div class="tools">'
+'<button class="ib" data-acao="ajuda" aria-label="Como jogar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.8.5-1.1 1-1.1 1.8"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg></button>'
+'<button class="ib" data-acao="stats" aria-label="Estatísticas"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="12" width="4.5" height="9" rx="1.6"/><rect x="9.75" y="3" width="4.5" height="18" rx="1.6"/><rect x="16.5" y="8" width="4.5" height="13" rx="1.6"/></svg></button>'
+'<button class="ib" data-acao="tema" aria-label="Alternar tema"><svg class="moon" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg></button><button class="ib pf-btn" data-acao="perfil" aria-label="Seu perfil"></button></div></div>';
const AJUDA='<p>Descubra a palavra em 6 tentativas (Singular), 7 (Dueto, 2 palavras) ou 9 (Quarteto, 4 palavras). Cada palpite vale para todos os tabuleiros.</p><div class="lg"><span class="lt ok">A</span>Letra certa no lugar certo</div><div class="lg"><span class="lt pre">B</span>Letra existe, mas em outro lugar</div><div class="lg"><span class="lt no">C</span>Letra não está na palavra</div><p>Toque em uma casa para escolher onde digitar. Use as setas ← → ou a barra de espaço para avançar.</p>';
/* tema */
const isDark=()=>root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
const marcarTema=()=>document.querySelectorAll('[data-acao="tema"]').forEach(b=>b.classList.toggle("dk",isDark()));
function setTema(t){root.dataset.theme=t;try{localStorage.setItem("palavreado-theme",t)}catch(e){}marcarTema();aplicaAcento()}
try{const t=localStorage.getItem("palavreado-theme");if(t)root.dataset.theme=t}catch(e){}
/* cor principal (acento): azul, rosa, pêssego, turquesa, amarelo */
const ACENTOS=[{k:"azul",n:"Azul",c:["#8db4e2","#8db2f5"]},{k:"rosa",n:"Rosa",c:["#eba9bc","#e69ab2"]},{k:"pessego",n:"Pêssego",c:["#f2b78c","#e9a878"]},{k:"turquesa",n:"Turquesa",c:["#8fd0c6","#6dbfb3"]},{k:"amarelo",n:"Amarelo",c:["#edd27a","#d9b85a"]}];
let acento="azul";try{acento=localStorage.getItem("palavreado-acento")||"azul"}catch(e){}
const corAcento=(k)=>{const a=ACENTOS.find(x=>x.k===(k||acento))||ACENTOS[0];return a.c[isDark()?1:0]};
function aplicaAcento(){
  const c=corAcento();root.style.setProperty("--accent",c);
  const svg=LOGO.replace('class="logo" ','xmlns="http://www.w3.org/2000/svg" ').replace(/class="l(\w)"/g,(m,x)=>'fill="'+({b:c,o:"#a9d5b2",p:"#f1d58e",w:"#fff"})[x]+'"');
  document.querySelectorAll('link[rel~="icon"]').forEach(l=>l.remove());
  const l=document.createElement("link");l.rel="icon";l.type="image/svg+xml";l.href="data:image/svg+xml,"+encodeURIComponent(svg);document.head.appendChild(l);
  document.querySelectorAll(".sw").forEach(b=>{b.style.background=corAcento(b.dataset.k)});
}
function setAcento(k){acento=k;try{localStorage.setItem("palavreado-acento",k)}catch(e){}aplicaAcento();document.querySelectorAll(".sw").forEach(b=>b.classList.toggle("on",b.dataset.k===k))}
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",aplicaAcento)}catch(e){}
/* diálogo único e reutilizável */
function abrirDialogo(o){
  let d=$("dlg");
  if(!d){
    document.body.insertAdjacentHTML("beforeend",'<dialog id="dlg"><div class="dbody"><div id="dbg"></div><h2 id="dt"></h2><div id="dm"></div><div class="st" id="ds"></div></div><div class="dfoot"><a class="btn sec" id="d2" hidden></a><button class="btn" id="db"></button></div></dialog>');
    d=$("dlg");
  }
  $("dbg").innerHTML=o.badge?'<div class="badge '+o.badge+'">'+(o.badge==="win"?IC.win:IC.retry)+'</div>':"";
  $("dt").textContent=o.titulo;$("dm").innerHTML=o.html||"";
  $("ds").style.display=o.stats?"":"none";$("ds").innerHTML=o.stats||"";
  const d2=$("d2");
  if(o.sec){d2.hidden=false;d2.textContent=o.sec.texto;d2.setAttribute("href",o.sec.href);d2.onclick=()=>d.close()}else d2.hidden=true;
  $("db").innerHTML=o.botao;$("db").onclick=()=>{d.close();if(o.acao)o.acao()};
  d.showModal();
}
document.querySelectorAll("header[data-topo]").forEach(h=>h.innerHTML=CABECALHO);
marcarTema();aplicaAcento();
const atualizaAvatares=()=>document.querySelectorAll('.pf-btn').forEach(b=>b.innerHTML=avatarHTML(Perfil.foto,Perfil.nome));
atualizaAvatares();document.addEventListener("perfil",atualizaAvatares);
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(b&&!b.closest("dialog"))b.blur();
  const a=e.target.closest("[data-acao]");if(!a)return;
  if(a.dataset.acao==="tema")setTema(isDark()?"light":"dark");
  else if(a.dataset.acao==="perfil")abrirPerfil();
  else if(a.dataset.acao==="ajuda")abrirDialogo({titulo:"Como jogar",html:AJUDA,botao:"Entendi"});
  else if(a.dataset.acao==="stats")abrirDialogo({titulo:"Estatísticas",html:MODOS.map(m=>'<div class="stl">'+m.nome+'</div><div class="st">'+Stats.html(m.k)+'</div>').join(""),botao:"Fechar"});
});
function navegar(h){location.href=h}
