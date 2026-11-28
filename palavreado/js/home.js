/* Home: entrar em uma sala com código */
(function(){
  const f=$("entrar");if(!f)return;
  const inp=f.querySelector("input");
  inp.addEventListener("input",()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,"")});
  f.addEventListener("submit",e=>{
    e.preventDefault();
    if(inp.value.length<5){inp.classList.remove("err");void inp.offsetWidth;inp.classList.add("err");inp.focus();return}
    navegar("jogo.html?sala="+inp.value);
  });
})();
