/* Perfil do jogador: nome, foto, estatísticas reais e painel de perfil */
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const limpa=n=>String(n||"").trim().slice(0,14)||"Jogador";
const fotoValida=f=>typeof f==="string"&&f.length<30000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f);
const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
const Perfil=(()=>{
  const KEY="palavreado-perfil",RK="palavreado-recentes";
  let d={nome:"",foto:"",desde:Date.now(),online:{p:0,w:0}},rec=[];
  try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x)d=Object.assign(d,x)}catch(e){}
  try{rec=JSON.parse(localStorage.getItem(RK)||"[]")}catch(e){}
  if(!d.nome){try{d.nome=localStorage.getItem("palavreado-nome")||""}catch(e){}}
  if(!d.nome)d.nome="Jogador "+(10+Math.floor(Math.random()*90));
  if(!fotoValida(d.foto))d.foto="";
  const salvar=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
  salvar();
  return{
    get nome(){return d.nome},get foto(){return d.foto},get desde(){return d.desde},get online(){return d.online},
    definir(p){Object.assign(d,p);salvar();document.dispatchEvent(new CustomEvent("perfil"))},
    registrarOnline(venceu){d.online.p++;if(venceu)d.online.w++;salvar()},
    recentes:()=>rec,
    lembrarSala(cod,modo){rec=[{cod,modo}].concat(rec.filter(r=>r.cod!==cod)).slice(0,4);try{localStorage.setItem(RK,JSON.stringify(rec))}catch(e){}}
  };
})();
function avatarHTML(foto,nome,cor){
  const ini=esc(((nome||"?").trim()[0]||"?").toUpperCase());
  return '<span class="avt"'+(cor?' style="background:'+cor+'"':"")+">"+(fotoValida(foto)?'<img alt="" src="'+foto+'">':ini)+"</span>";
}
function lerFoto(file){
  return new Promise((ok,no)=>{
    const r=new FileReader();
    r.onload=()=>{const im=new Image();im.onload=()=>{
      const c=document.createElement("canvas");c.width=c.height=96;
      const s=Math.min(im.width,im.height);
      c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);
      ok(c.toDataURL("image/jpeg",.82))};im.onerror=no;im.src=r.result};
    r.onerror=no;r.readAsDataURL(file);
  });
}
function perfilStats(){
  const o=Perfil.online,t=Stats.total();
  const bloco=(nome,p,w)=>'<div class="stl">'+nome+'</div><div class="st t3"><div><b>'+p+'</b><span>Partidas</span></div><div><b>'+w+'</b><span>Vitórias</span></div><div><b>'+(p?Math.round(100*w/p):0)+'%</b><span>Aproveitamento</span></div></div>';
  return bloco("Online",o.p,o.w)+bloco("Solo",t.p,t.w);
}
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
/* cartão do perfil usado nas telas de sala */
function atualizaCartoes(){
  document.querySelectorAll("[data-pfcard]").forEach(el=>{
    el.innerHTML='<span class="pfc-av">'+avatarHTML(Perfil.foto,Perfil.nome)+'</span><span class="pfc-t"><b>'+esc(Perfil.nome)+'</b><small>Toque para editar seu perfil</small></span>'+CHEV;
  });
}
atualizaCartoes();document.addEventListener("perfil",atualizaCartoes);
function desenhaPerfil(){
  const g=id=>document.getElementById(id);
  g("pf-av").innerHTML=avatarHTML(Perfil.foto,Perfil.nome)+'<span class="pf-cam">'+CAM+'</span><input type="file" accept="image/*" aria-label="Trocar foto de perfil">';
  g("pf-desde").textContent="Jogando desde "+new Date(Perfil.desde).toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"});
  g("pf-st").innerHTML=perfilStats();
  g("pf-cores").innerHTML=ACENTOS.map(a=>'<button type="button" class="sw'+(a.k===acento?" on":"")+'" data-k="'+a.k+'" style="background:'+corAcento(a.k)+'" aria-label="Cor '+a.n+'" title="'+a.n+'">'+CHECK+"</button>").join("");
}
function abrirPerfil(){
  let d=document.getElementById("perfil");
  if(!d){
    document.body.insertAdjacentHTML("beforeend",'<dialog id="perfil"><div class="dbody pf"><div class="pf-head"><label class="pf-av" id="pf-av" title="Trocar foto"></label><div class="pf-id"><input class="campo" id="pf-nome" maxlength="14" aria-label="Seu nome"><small id="pf-desde"></small></div></div><div id="pf-st"></div><div class="stl">Cor principal</div><div class="swatches" id="pf-cores"></div></div><div class="dfoot"><button class="btn" id="pf-ok">Fechar</button></div></dialog>');
    d=document.getElementById("perfil");
    document.getElementById("pf-ok").onclick=()=>d.close();
    document.getElementById("pf-cores").addEventListener("click",e=>{const b=e.target.closest(".sw");if(b)setAcento(b.dataset.k)});
    document.getElementById("pf-nome").addEventListener("change",e=>{Perfil.definir({nome:limpa(e.target.value)});e.target.value=Perfil.nome});
    document.getElementById("pf-av").addEventListener("change",e=>{
      const f=e.target.files&&e.target.files[0];if(!f)return;
      lerFoto(f).then(url=>{Perfil.definir({foto:url});desenhaPerfil()}).catch(()=>{});
    });
  }
  document.getElementById("pf-nome").value=Perfil.nome;
  desenhaPerfil();d.showModal();
}
