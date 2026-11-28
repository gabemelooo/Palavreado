/* Tela de entrar em sala */
(function(){
  const cod=$("e-cod"),sn=$("e-senha");
  const extrai=v=>{const m=String(v).match(/sala=([A-Za-z0-9]{5})/);return(m?m[1]:String(v).replace(/[^A-Za-z0-9]/g,"")).toUpperCase().slice(0,5)};
  const ajusta=()=>{const v=cod.value;cod.value=/sala=/.test(v)||v.length>5?extrai(v):v.toUpperCase().replace(/[^A-Z0-9]/g,"")};
  cod.addEventListener("input",ajusta);
  sn.addEventListener("input",()=>{sn.value=sn.value.replace(/\D/g,"").slice(0,4)});
  function entrar(){
    const c=extrai(cod.value);
    if(c.length<5){cod.classList.remove("err");void cod.offsetWidth;cod.classList.add("err");cod.focus();return}
    navegar("jogo.html?sala="+c+(sn.value.length===4?"&senha="+sn.value:""));
  }
  $("e-ir").onclick=entrar;
  [cod,sn].forEach(i=>i.addEventListener("keydown",e=>{if(e.key==="Enter")entrar()}));
  $("e-colar").onclick=()=>{
    const falhou=()=>{cod.focus();cod.placeholder="Cole aqui com Ctrl+V";};
    try{navigator.clipboard.readText().then(t=>{if(!t)return falhou();cod.value=t;ajusta();cod.focus()},falhou)}catch(e){falhou()}
  };
  $("e-rec").addEventListener("click",e=>{const b=e.target.closest("[data-cod]");if(b){cod.value=b.dataset.cod;cod.focus()}});
  window.prepararEntrar=()=>{
    const r=Perfil.recentes();
    $("e-rec-w").hidden=!r.length;
    $("e-rec").innerHTML=r.map(x=>'<button type="button" class="mo" data-cod="'+esc(x.cod)+'">'+esc(x.cod)+'<small>'+esc(nomeModoRecente(x.modo))+'</small></button>').join("");
  };
  const nomeModoRecente=k=>{const m=MODOS.find(x=>x.k===k);return m?m.nome:""};
  prepararEntrar();
})();
