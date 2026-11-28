/* Tela do jogo: tabuleiros, teclado, animações e fim de partida */
let M=0,B=[],G=[],T=[],K=[],cur,pos,over,busy,ONLINE=null;
const bd=$("bd");
function mkKb(){
  const kb=$("kb"),n=MODOS[M].n;kb.innerHTML="";
  ["qwertyuiop","asdfghjkl","*zxcvbnm<"].forEach(l=>{
    const d=document.createElement("div");d.className="kr";
    [...l].forEach(ch=>{const b=document.createElement("button");b.className="k";
      if(ch=="*"){b.textContent="Enter";b.classList.add("w");b.dataset.k="Enter"}
      else if(ch=="<"){b.textContent="⌫";b.classList.add("w");b.dataset.k="Backspace"}
      else{b.textContent=ch;b.dataset.k=ch;if(n>1)b.insertAdjacentHTML("beforeend",'<span class="ks">'+"<i></i>".repeat(n)+"</span>")}
      b.onmousedown=e=>e.preventDefault();
      b.onclick=()=>press(b.dataset.k);d.appendChild(b)});
    kb.appendChild(d)});
}
function newGame(palavras){
  const m=MODOS[M];
  B=palavras?palavras.map(w=>({w,n:norm(w),done:false,row:-1})):sortear(m.n);G=[];K=B.map(()=>({}));cur=["","","","",""];pos=0;over=false;busy=false;
  document.querySelectorAll("#seg button").forEach((b,j)=>b.classList.toggle("on",j===M));
  document.querySelector("#seg i").style.transform="translateX("+M*100+"%)";
  bd.className="boards m"+m.n;bd.style.animation="none";void bd.offsetWidth;bd.style.animation="";
  bd.innerHTML="";T=[];
  B.forEach((x,b)=>{
    const el=document.createElement("div");el.className="board";T[b]=[];
    for(let r=0;r<m.t;r++){
      const row=document.createElement("div");row.className="row";T[b][r]=[];
      for(let c=0;c<5;c++){const t=document.createElement("div");t.className="t";t.dataset.b=b;t.dataset.r=r;t.dataset.c=c;T[b][r][c]=t;row.appendChild(t)}
      el.appendChild(row)}
    bd.appendChild(el)});
  mkKb();paint();ajusta();
}
/* Ajusta o tamanho dos tabuleiros ao espaço livre (largura e altura) */
function ajusta(){
  const sc=document.querySelector(".scroll");if(!sc||!sc.offsetParent||!B.length)return;
  const cs=getComputedStyle(sc),aw=sc.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),ah=sc.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  if(aw<=0||ah<=0)return;
  const m=MODOS[M],n=m.n,t=m.t,gc=n===4?2:4,estreito=aw<600;
  const g=n===1?0:n===2?(estreito?.14:.6):(estreito?.1:.165),cap=n===1?380:n===2?400:320;
  const bwW=aw/(n+(n-1)*g),bwH=((ah-(t-1)*gc)*5/t)+4*gc;
  const bw=Math.max(60,Math.min(bwW,bwH,cap));
  bd.style.width=Math.floor(n*bw+(n-1)*g*bw)+"px";bd.style.gridTemplateColumns="repeat("+n+",1fr)";bd.style.columnGap=Math.round(g*bw)+"px";
}
new ResizeObserver(ajusta).observe(document.querySelector(".scroll"));addEventListener("resize",ajusta);
function iniciarJogo(chave,palavras){if(!palavras)modoSolo();const i=MODOS.findIndex(m=>m.k===chave);M=i<0?0:i;newGame(palavras)}
function parar(){over=true;busy=true}
function paint(){
  const r=G.length;if(r>=MODOS[M].t)return;
  B.forEach((x,b)=>{if(x.done)return;
    for(let c=0;c<5;c++){const t=T[b][r][c];t.textContent=cur[c];t.classList.add("act");t.classList.toggle("sel",c===pos)}});
}
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("s");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("s"),1500)}
function press(k){
  if(over||busy)return;
  if(k==="Enter")return submit();
  if(k==="Backspace"){if(cur[pos])cur[pos]="";else if(pos>0){pos--;cur[pos]=""}return paint()}
  if(k==="ArrowLeft"){pos=Math.max(0,pos-1);return paint()}
  if(k==="ArrowRight"||k==="Space"){pos=Math.min(4,pos+1);return paint()}
  if(/^[a-z]$/.test(k)){
    cur[pos]=k;const r=G.length;
    B.forEach((x,b)=>{if(x.done)return;const t=T[b][r][pos];t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop")});
    if(pos<4)pos++;paint();
  }
}
function submit(){
  const r=G.length;
  const bad=cur.some(x=>!x)?"Preencha as 5 letras":(palavraValida(cur.join(""))?"":"Palavra não encontrada");
  if(bad){
    B.forEach((x,b)=>{if(x.done)return;const row=T[b][r][0].parentNode;row.classList.remove("shake");void row.offsetWidth;row.classList.add("shake")});
    return toast(bad)}
  const g=cur.join(""),rank={no:1,pre:2,ok:3},won=[],linha=B.map(()=>null);
  G.push(g);busy=true;
  B.forEach((x,b)=>{if(x.done)return;
    const res=avaliar(g,x.n);linha[b]=res;
    for(let c=0;c<5;c++){const t=T[b][r][c];t.classList.remove("sel","act","pop");t.style.setProperty("--d",c*.22+"s");t.classList.add("rev",res[c]);
      const l=g[c];if(!K[b][l]||rank[res[c]]>rank[K[b][l]])K[b][l]=res[c]}
    if(g===x.n){x.done=true;x.row=r;won.push(b)}});
  cur=["","","","",""];pos=0;
  if(ONLINE)ONLINE.aoPalpite(linha,G.length);
  if(G.length<MODOS[M].t)paint();
  setTimeout(()=>{
    keys();
    won.forEach(b=>{for(let c=0;c<5;c++){const t=T[b][r][c];t.classList.remove("rev");t.style.setProperty("--j",c*.09+"s");t.classList.add("jump")}bd.children[b].classList.add("done")});
    const all=B.every(x=>x.done);
    if(all||G.length>=MODOS[M].t){over=true;if(ONLINE)ONLINE.aoFim(all);else setTimeout(()=>finish(all),all?900:500)}
    else busy=false;
  },1500);
}
function keys(){
  const n=MODOS[M].n;
  document.querySelectorAll(".k").forEach(b=>{
    const l=b.dataset.k;if(l.length>1)return;
    if(n===1)b.dataset.s=K[0][l]||"";
    else b.querySelectorAll(".ks i").forEach((s,i)=>{s.className=K[i][l]||""});
  });
}
function confetti(){
  const cs=["var(--ok)","var(--pre)","var(--accent)","#f4b4c4","#f6c89a"];
  for(let i=0;i<48;i++){const d=document.createElement("div");d.className="cf";
    d.style.left=Math.random()*100+"vw";d.style.background=cs[i%5];
    d.style.setProperty("--x",(Math.random()*160-80)+"px");d.style.setProperty("--t",(1.6+Math.random()*1.4)+"s");
    d.style.animationDelay=Math.random()*.5+"s";document.body.appendChild(d);setTimeout(()=>d.remove(),3800)}
}
function finish(win){
  const k=MODOS[M].k;Stats.registrar(k,win);
  const retry=IC.retry+"Tentar novamente",sec={texto:"Início",href:"index.html"};
  if(win){confetti();abrirDialogo({titulo:"Muito bem!",html:"<p>Você acertou "+(B.length>1?"todas as palavras ":"a palavra ")+"em "+G.length+(G.length===1?" tentativa.":" tentativas.")+"</p>",stats:Stats.html(k),botao:retry,acao:newGame,badge:"win",sec})}
  else abrirDialogo({titulo:"Quase lá!",html:"<p>As palavras eram:</p>"+B.filter(x=>!x.done).map(x=>"<span class='chip'>"+x.w+"</span>").join(""),stats:Stats.html(k),botao:retry,acao:newGame,badge:"lose",sec});
}
bd.addEventListener("click",e=>{
  const t=e.target.closest(".t");if(!t||over||busy||+t.dataset.r!==G.length||B[+t.dataset.b].done)return;
  pos=+t.dataset.c;paint();
});
document.querySelectorAll("#seg button").forEach((b,i)=>b.onclick=()=>{
  if(i===M)return;M=i;newGame();
  try{history.replaceState(null,"","?modo="+MODOS[i].k)}catch(e){}
});
document.addEventListener("keydown",e=>{
  const dl=$("dlg");
  if(!bd.offsetParent||(dl&&dl.open)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key===" "){e.preventDefault();return press("Space")}
  if(["Enter","Backspace","ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();press(e.key)}
  else if(e.key.length===1){const k=norm(e.key);if(/^[a-z]$/.test(k))press(k)}
});
