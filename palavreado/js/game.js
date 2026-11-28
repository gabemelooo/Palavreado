/* Lógica do jogo (sem mexer na tela): modos, sorteio, avaliação, validação e estatísticas */
const MODOS=[{k:"singular",nome:"Singular",n:1,t:6},{k:"dueto",nome:"Dueto",n:2,t:7},{k:"quarteto",nome:"Quarteto",n:4,t:9}];
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const VALIDAS=new Set(D.split(" ").concat(W.map(norm)));
const palavraValida=g=>VALIDAS.has(g);
function sortear(n){return [...W].sort(()=>Math.random()-.5).slice(0,n).map(w=>({w,n:norm(w),done:false,row:-1}))}
function avaliar(g,a){
  const r=Array(5).fill("no"),p={};
  for(let i=0;i<5;i++){if(g[i]===a[i])r[i]="ok";else p[a[i]]=(p[a[i]]||0)+1}
  for(let i=0;i<5;i++)if(r[i]!=="ok"&&p[g[i]]>0){r[i]="pre";p[g[i]]--}
  return r;
}
const Stats=(()=>{
  const KEY="palavreado2";
  const d={};MODOS.forEach(m=>d[m.k]={p:0,w:0,s:0,m:0});
  try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x)Object.assign(d,x)}catch(e){}
  const salvar=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
  return{
    registrar(k,venceu){const s=d[k];s.p++;if(venceu){s.w++;s.s++;s.m=Math.max(s.m,s.s)}else s.s=0;salvar()},
    total(){let p=0,w=0;MODOS.forEach(m=>{p+=d[m.k].p;w+=d[m.k].w});return{p,w}},
    html(k){const s=d[k];return[["Jogos",s.p],["Vitórias",s.p?Math.round(100*s.w/s.p)+"%":"0%"],["Sequência",s.s],["Melhor",s.m]].map(a=>"<div><b>"+a[1]+"</b><span>"+a[0]+"</span></div>").join("")}
  };
})();
