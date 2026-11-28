/* Tela de criar sala */
(function(){
  const raiz=$("view-criar"),st={"c-modo":"singular","c-max":"4","c-tempo":"0","c-rod":"1","c-sen":"0"},sn=$("c-senha");
  raiz.addEventListener("click",e=>{
    const b=e.target.closest(".mo");if(!b)return;
    const g=b.parentNode.id;st[g]=b.dataset.v;
    b.parentNode.querySelectorAll(".mo").forEach(x=>x.classList.toggle("on",x===b));
    if(g==="c-sen"){sn.hidden=st[g]!=="1";if(!sn.hidden){sn.value=String(1000+Math.floor(Math.random()*9000));sn.focus()}}
  });
  sn.addEventListener("input",()=>{sn.value=sn.value.replace(/\D/g,"").slice(0,4)});
  $("c-ir").onclick=()=>{
    const com=st["c-sen"]==="1";
    if(com&&sn.value.length<4){sn.classList.remove("err");void sn.offsetWidth;sn.classList.add("err");sn.focus();return}
    navegar("jogo.html?criar="+st["c-modo"]+"&max="+st["c-max"]+"&tempo="+st["c-tempo"]+"&r="+st["c-rod"]+(com?"&senha="+sn.value:""));
  };
  window.prepararCriar=()=>{};
})();
