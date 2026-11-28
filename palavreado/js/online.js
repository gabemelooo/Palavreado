/* Salas online: sala de espera, partida e resultado. O anfitrião organiza; os convidados seguem. */
let net=null,souHost=false,eu=null,cod="",modo="singular",fase="lobby",rodada=0,emJogo=false,saindo=false,palavrasAtuais=[],jog={},fotos={};
let melhorDe=1,senha="",senhaTent="",trancada=false,fimPartida=false,maxJog=4,limite=0,fimLocal=0,tmr=null,tick=null,participei=false,lembrada=false;
const CORES=["var(--ok)","var(--pre)","var(--accent)","#f4b4c4","#f6c89a","#b8dcf6"];
const nomeModo=k=>MODOS.find(m=>m.k===k).nome;
const limpaTimers=()=>{clearTimeout(tmr);clearInterval(tick);tmr=tick=null};
const fmt=()=>{const s=Math.max(0,Math.ceil((fimLocal-performance.now())/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const atualizaTempo=()=>{const e=$("rtempo");if(e)e.textContent=fmt()};
const textoRegras=()=>(melhorDe>1?"Melhor de "+melhorDe+" · ":"")+"Até "+maxJog+" jogadores · "+(limite?limite/60+" min por rodada":"sem limite de tempo")+(trancada?" · com senha":"");

function modoSolo(){
  ONLINE=null;saindo=true;emJogo=false;limpaTimers();
  if(net){try{net.fechar()}catch(e){}net=null}
  $("view-jogo").classList.remove("online","em-lobby");$("lobby").hidden=true;$("rail").hidden=true;
}
function sairSala(){modoSolo()}
function erro(msg){$("lobby").hidden=false;$("lobby").innerHTML='<div class="lb-card"><h2>Ops</h2><p class="lb-info">'+esc(msg)+'</p><a class="btn" href="index.html">Voltar ao início</a></div>'}

function iniciarSala(q){
  modoSolo();saindo=false;fase="lobby";rodada=0;jog={};fotos={};participei=false;lembrada=false;fimPartida=false;
  melhorDe=[3,5].includes(+q.get("r"))?+q.get("r"):1;
  senha=q.get("criar")&&/^\d{4}$/.test(q.get("senha")||"")?q.get("senha"):"";trancada=!!senha;senhaTent=/^\d{4}$/.test(q.get("senha")||"")?q.get("senha"):"";
  maxJog=Math.min(6,Math.max(2,+q.get("max")||4));
  limite=[120,300].includes(+q.get("tempo"))?+q.get("tempo"):0;
  $("view-jogo").classList.add("online","em-lobby");$("lobby").hidden=false;$("rail").hidden=true;
  $("lobby").innerHTML='<div class="lb-card"><p class="lb-info">Conectando…</p></div>';
  ONLINE={
    aoPalpite:(linha,tent)=>envia({t:"prog",linha,tent}),
    aoFim:venceu=>{envia({t:"fim",venceu});if(!venceu)toast("Suas tentativas acabaram. Aguarde os outros.")}
  };
  if(q.get("criar")){const m=q.get("criar");modo=MODOS.some(x=>x.k===m)?m:"singular";hospedar(0)}
  else entrarSala((q.get("sala")||"").toUpperCase().trim());
}
function envia(m){if(souHost)aoMsg("host",m);else if(net)net.enviar(m)}

/* ---------- anfitrião ---------- */
function hospedar(t){
  cod=Rede.novoCodigo();
  Rede.hospedar(cod,{aoJogador(){},aoMsg,aoSair}).then(r=>{
    net=r;souHost=true;eu="host";
    jog={host:{nome:Perfil.nome,pts:0,estado:"lobby",linhas:[]}};fotos={host:Perfil.foto};
    Perfil.lembrarSala(cod,modo);desenhaLobby();
  }).catch(e=>{if(e&&e.code==="id"&&t<4)hospedar(t+1);else erro("Não foi possível criar a sala. Verifique sua conexão com a internet.")});
}
const resumo=com=>{const o={};for(const id in jog){const p=jog[id];o[id]={nome:p.nome,pts:p.pts,estado:p.estado,linhas:p.linhas};if(com)o[id].foto=fotos[id]||""}return o};
const pacoteLobby=id=>({t:"lobby",modo,cod,fase,rodada,max:maxJog,tempo:limite,melhor:melhorDe,lock:trancada,voce:id,jog:resumo(true)});
function difundeLobby(){for(const id in jog)if(id!=="host")net.enviar(id,pacoteLobby(id));desenhaLobby()}
function difundeEstado(){net.todos({t:"estado",jog:resumo(false)});aplicaEstado()}
const todosTerminaram=()=>Object.values(jog).every(p=>p.estado!=="jogando");

function aoMsg(id,m){
  const p=jog[id];
  if(m.t==="oi"){
    if(senha&&String(m.senha||"")!==senha){net.enviar(id,{t:"senha",erro:!!m.senha});return}
    if(Object.keys(jog).length>=maxJog){net.enviar(id,{t:"cheia"});return}
    jog[id]={nome:limpa(m.nome),pts:0,estado:fase==="jogo"?"espera":"lobby",linhas:[]};
    if(fotoValida(m.foto))fotos[id]=m.foto;
    difundeLobby();if(fase==="jogo")difundeEstado();
  }else if(!p)return;
  else if(m.t==="perfil"){p.nome=limpa(m.nome);if(fotoValida(m.foto))fotos[id]=m.foto;difundeLobby();if(fase==="jogo")difundeEstado()}
  else if(m.t==="prog"&&fase==="jogo"&&p.estado==="jogando"){p.linhas.push(m.linha);difundeEstado()}
  else if(m.t==="fim"&&fase==="jogo"&&p.estado==="jogando"){
    p.estado=m.venceu?"acertou":"fora";
    if(m.venceu)finaliza(id);else if(todosTerminaram())finaliza(null);else difundeEstado();
  }
}
function aoSair(id){
  delete jog[id];delete fotos[id];
  if(fase==="jogo"){if(Object.keys(jog).length<2||todosTerminaram())finaliza(null);else difundeEstado()}
  else difundeLobby();
}
function iniciar(){
  if(Object.keys(jog).length<2)return;
  if(fimPartida){for(const id in jog)jog[id].pts=0;rodada=0;fimPartida=false}
  const palavras=sortear(MODOS.find(m=>m.k===modo).n).map(x=>x.w);
  rodada++;fase="jogo";
  for(const id in jog){jog[id].estado="jogando";jog[id].linhas=[]}
  const m={t:"inicio",modo,palavras,rodada,tempo:limite};
  net.todos(m);aplicaInicio(m);
  if(limite)tmr=setTimeout(()=>{if(fase==="jogo")finaliza(null,"tempo")},limite*1000+600);
}
function finaliza(venc,motivo){
  limpaTimers();fase="lobby";
  if(venc&&jog[venc])jog[venc].pts++;
  const alvo=Math.ceil(melhorDe/2),camp=venc&&melhorDe>1&&jog[venc]&&jog[venc].pts>=alvo?venc:null;
  if(camp)fimPartida=true;
  for(const id in jog)if(jog[id].estado==="espera")jog[id].estado="lobby";
  const m={t:"resultado",venc,camp,alvo,melhor:melhorDe,motivo:motivo||"",jog:resumo(false),palavras:palavrasAtuais};
  net.todos(m);aplicaResultado(m);
}

/* ---------- convidado ---------- */
function entrarSala(c){
  cod=c;souHost=false;
  if(c.length<5)return erro("Código inválido. Ele tem 5 letras ou números.");
  Rede.entrar(c,{aoMsg:clienteMsg,aoFechar:()=>{if(!saindo)salaEncerrada()}}).then(r=>{
    net=r;enviaOi();
  }).catch(()=>erro("Sala não encontrada. Confira o código e tente de novo."));
}
const enviaOi=()=>net.enviar({t:"oi",nome:Perfil.nome,foto:Perfil.foto,senha:senhaTent});
function pedirSenha(errada){
  $("lobby").hidden=false;
  $("lobby").innerHTML='<div class="lb-card"><h2>Sala com senha</h2><p class="lb-info">'+(errada?"Senha incorreta. Tente de novo.":"Digite a senha de 4 dígitos que o anfitrião passou.")+'</p><input class="campo" id="sn" inputmode="numeric" maxlength="4" placeholder="4 dígitos" autocomplete="off"><div class="lb-fim"><button class="btn" data-a="senha">Entrar</button><a class="btn sec" href="index.html">Voltar</a></div></div>';
  $("sn").focus();
}
function clienteMsg(m){
  if(m.t==="senha")pedirSenha(m.erro);
  else if(m.t==="lobby"){
    melhorDe=m.melhor||1;trancada=!!m.lock;
    eu=m.voce;modo=m.modo;cod=m.cod;fase=m.fase;rodada=m.rodada;maxJog=m.max;limite=m.tempo;
    for(const id in m.jog)if(fotoValida(m.jog[id].foto))fotos[id]=m.jog[id].foto;
    if(!lembrada){lembrada=true;Perfil.lembrarSala(cod,modo)}
    if(!emJogo){jog=m.jog;desenhaLobby()}
  }else if(m.t==="inicio")aplicaInicio(m);
  else if(m.t==="estado"){jog=m.jog;aplicaEstado()}
  else if(m.t==="resultado")aplicaResultado(m);
  else if(m.t==="cheia")erro("Esta sala está cheia.");
}
function salaEncerrada(){
  parar();limpaTimers();
  abrirDialogo({titulo:"Sala encerrada",html:"<p>O anfitrião saiu da sala.</p>",botao:"Voltar ao início",acao:()=>navegar("index.html")});
}

/* ---------- comum a todos ---------- */
function aplicaInicio(m){
  modo=m.modo;rodada=m.rodada;fase="jogo";emJogo=true;participei=true;palavrasAtuais=m.palavras;limite=m.tempo||0;limpaTimers();
  if(limite){fimLocal=performance.now()+limite*1000;tick=setInterval(atualizaTempo,500)}
  for(const id in jog){jog[id].estado="jogando";jog[id].linhas=[]}
  $("view-jogo").classList.remove("em-lobby");$("lobby").hidden=true;$("rail").hidden=false;
  iniciarJogo(m.modo,m.palavras);desenhaRail();
}
function aplicaEstado(){
  if(emJogo)desenhaRail();
  else if(!$("lobby").hidden)desenhaLobby();
}
function aplicaResultado(m){
  limpaTimers();emJogo=false;fase="lobby";parar();
  if(!souHost)jog=m.jog;
  const vitoria=m.venc===eu,vn=m.venc&&jog[m.venc]?jog[m.venc].nome:"";
  if(participei){Perfil.registrarOnline(vitoria);participei=false}
  if(vitoria)confetti();
  const placar=Object.keys(jog).sort((a,b)=>jog[b].pts-jog[a].pts).map(id=>"<li><span>"+esc(jog[id].nome)+(id===eu?" (você)":"")+"</span><b>"+jog[id].pts+"</b></li>").join("");
  abrirDialogo({
    titulo:m.camp?(m.camp===eu?"Você venceu a partida!":jog[m.camp].nome+" venceu a partida!"):vitoria?"Você venceu!":m.venc?vn+" acertou primeiro!":m.motivo==="tempo"?"Tempo esgotado!":"Ninguém acertou",
    html:(m.melhor>1?"<p>"+(m.camp?"Partida encerrada. A próxima rodada começa um novo placar.":"Melhor de "+m.melhor+": vence quem chegar a "+m.alvo+" vitórias.")+"</p>":"")+"<p>"+(m.palavras.length>1?"As palavras eram:":"A palavra era:")+"</p>"+m.palavras.map(w=>"<span class='chip'>"+esc(w)+"</span>").join("")+'<div class="stl">Vitórias</div><ul class="placar">'+placar+"</ul>",
    botao:IC.retry+"Voltar à sala",acao:mostraLobby,badge:vitoria?"win":"lose",sec:{texto:"Sair",href:"index.html"}
  });
}
function mostraLobby(){$("view-jogo").classList.add("em-lobby");$("lobby").hidden=false;$("rail").hidden=true;desenhaLobby()}

/* ---------- telas ---------- */
function desenhaLobby(){
  const L=$("lobby"),ids=Object.keys(jog),http=/^https?:/.test(location.protocol);
  L.innerHTML='<div class="lb-card"><div class="lb-head"><span class="tag">'+nomeModo(modo)+'</span><h2>Sala <b class="cod">'+esc(cod)+'</b></h2></div>'
  +'<p class="lb-info">'+(fase==="jogo"?"Uma rodada está em andamento. Você entra na próxima.":"Compartilhe o código com seus amigos.")+'<br><small>'+textoRegras()+"</small>"+(souHost&&senha?"<br><small>Senha: <b>"+senha+"</b></small>":"")+(Rede.modo==="local"?'<br><small>Modo de teste: a sala só aparece em abas deste navegador.</small>':"")+"</p>"
  +'<div class="lb-acoes"><button class="btn sec" data-a="cod">Copiar código</button>'+(http?'<button class="btn sec" data-a="link">Copiar link</button>':"")+"</div>"
  +(souHost?'<div class="lb-modos">'+MODOS.map(m=>'<button class="mo'+(m.k===modo?" on":"")+'" data-m="'+m.k+'">'+m.nome+"</button>").join("")+"</div>":"")
  +'<div><div class="stl" style="margin:0 0 8px">Jogadores · vitórias</div><ul class="lb-jog">'+ids.map((id,i)=>'<li><span class="av">'+avatarHTML(fotos[id],jog[id].nome,CORES[i%6])+'</span><span class="nm">'+esc(jog[id].nome)+(id===eu?" (você)":"")+"</span>"+(id==="host"?'<span class="tag">Anfitrião</span>':"")+"<b class='pts'>"+jog[id].pts+"</b></li>").join("")+"</ul></div>"
  +'<div class="lb-fim">'+(souHost?'<button class="btn" data-a="ini"'+(ids.length<2||fase==="jogo"?" disabled":"")+'>Iniciar partida</button>':'<p class="lb-esp">Aguardando o anfitrião iniciar…</p>')+'<a class="btn sec" href="index.html">Sair</a></div></div>';
}
function desenhaRail(){
  const m=MODOS.find(x=>x.k===modo),R=$("rail");
  const rot={jogando:"jogando",acertou:"acertou",fora:"sem tentativas",espera:"espera",lobby:"jogando"};
  R.innerHTML='<div class="rail-t">Rodada '+rodada+(limite?'<br><b id="rtempo">'+fmt()+"</b>":"")+"</div>"+Object.keys(jog).filter(id=>id!==eu).map((id,i)=>{
    const p=jog[id];let mini="";
    for(let b=0;b<m.n;b++){mini+='<div class="mb">';
      for(let r=0;r<m.t;r++){mini+='<div class="mr">';
        for(let c=0;c<5;c++){const x=p.linhas[r]&&p.linhas[r][b]?p.linhas[r][b][c]:"";mini+='<i class="'+x+'"></i>'}
        mini+="</div>"}
      mini+="</div>"}
    return '<div class="rival '+p.estado+'"><div class="rv-n"><span class="av sm">'+avatarHTML(fotos[id],p.nome,CORES[i%6])+"</span>"+esc(p.nome)+" <small>"+rot[p.estado]+'</small></div><div class="mini">'+mini+"</div></div>";
  }).join("");
}
$("lobby").addEventListener("click",e=>{
  const b=e.target.closest("[data-a],[data-m]");if(!b)return;
  if(b.dataset.m&&souHost&&fase!=="jogo"){modo=b.dataset.m;difundeLobby();return}
  const a=b.dataset.a;
  if(a==="senha"){const v=$("sn").value;if(v.length===4){senhaTent=v;enviaOi()}else $("sn").focus()}
  else if(a==="ini")iniciar();
  else if(a==="cod"||a==="link"){
    const txt=a==="cod"?cod:location.origin+location.pathname+"?sala="+cod;
    if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>toast("Copiado!"),()=>toast("Não foi possível copiar"));else toast("Não foi possível copiar");
  }
});
/* se o jogador mudar nome ou foto no perfil enquanto está na sala */
document.addEventListener("perfil",()=>{
  if(!net||saindo)return;
  if(souHost){jog.host.nome=Perfil.nome;fotos.host=Perfil.foto;difundeLobby();if(fase==="jogo")difundeEstado()}
  else net.enviar({t:"perfil",nome:Perfil.nome,foto:Perfil.foto});
});
