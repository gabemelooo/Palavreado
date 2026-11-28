/* Camada de rede. Internet: PeerJS (WebRTC). Teste local: BroadcastChannel (abas do mesmo navegador). */
const Rede=(()=>{
  const ALF="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const novoCodigo=()=>Array.from({length:5},()=>ALF[Math.floor(Math.random()*ALF.length)]).join("");
  const usaPeer=()=>typeof Peer==="function"&&!window.SEM_PEERJS;
  const rid=()=>Math.random().toString(36).slice(2,10);
  const tenta=f=>{try{f()}catch(e){}};

  /* ---- Internet (PeerJS) ---- */
  function hospedarPeer(cod,h){
    return new Promise((ok,no)=>{
      const p=new Peer("palavreado-"+cod),cs={};
      p.on("error",e=>no({code:e.type==="unavailable-id"?"id":"rede"}));
      p.on("connection",c=>{
        c.on("open",()=>{cs[c.peer]=c;h.aoJogador(c.peer)});
        c.on("data",m=>h.aoMsg(c.peer,m));
        c.on("close",()=>{if(cs[c.peer]){delete cs[c.peer];h.aoSair(c.peer)}});
      });
      p.on("open",()=>ok({
        enviar:(id,m)=>tenta(()=>cs[id]&&cs[id].send(m)),
        todos:m=>Object.values(cs).forEach(c=>tenta(()=>c.send(m))),
        fechar:()=>tenta(()=>p.destroy())
      }));
    });
  }
  function entrarPeer(cod,h){
    return new Promise((ok,no)=>{
      const p=new Peer();let aberto=false;
      const t=setTimeout(()=>{if(!aberto){tenta(()=>p.destroy());no({code:"tempo"})}},10000);
      p.on("error",()=>{clearTimeout(t);if(!aberto)no({code:"rede"})});
      p.on("open",()=>{
        const c=p.connect("palavreado-"+cod,{reliable:true});
        c.on("open",()=>{aberto=true;clearTimeout(t);ok({enviar:m=>tenta(()=>c.send(m)),fechar:()=>tenta(()=>p.destroy())})});
        c.on("data",m=>h.aoMsg(m));
        c.on("close",()=>h.aoFechar());
      });
    });
  }

  /* ---- Teste local (BroadcastChannel) ---- */
  function hospedarLocal(cod,h){
    return Promise.resolve().then(()=>{
      const ch=new BroadcastChannel("palavreado-"+cod),ids=new Set();
      ch.onmessage=e=>{
        const d=e.data;if(d.para!=="host")return;
        if(d.m.t==="__oi"){ids.add(d.de);ch.postMessage({de:"host",para:d.de,m:{t:"__ok"}});h.aoJogador(d.de)}
        else if(d.m.t==="__tchau"){if(ids.delete(d.de))h.aoSair(d.de)}
        else h.aoMsg(d.de,d.m);
      };
      const fechar=()=>tenta(()=>{ch.postMessage({de:"host",para:"*",m:{t:"__fim"}});ch.close()});
      addEventListener("pagehide",fechar);
      return{enviar:(id,m)=>ch.postMessage({de:"host",para:id,m}),todos:m=>ids.forEach(id=>ch.postMessage({de:"host",para:id,m})),fechar};
    });
  }
  function entrarLocal(cod,h){
    return new Promise((ok,no)=>{
      const ch=new BroadcastChannel("palavreado-"+cod),id=rid();let aberto=false;
      const t=setTimeout(()=>{if(!aberto){ch.close();no({code:"tempo"})}},1500);
      const tchau=()=>tenta(()=>{ch.postMessage({de:id,para:"host",m:{t:"__tchau"}});ch.close()});
      ch.onmessage=e=>{
        const d=e.data;if(d.para!==id&&d.para!=="*")return;
        if(d.m.t==="__ok"){aberto=true;clearTimeout(t);ok({enviar:m=>ch.postMessage({de:id,para:"host",m}),fechar:tchau})}
        else if(d.m.t==="__fim")h.aoFechar();
        else h.aoMsg(d.m);
      };
      addEventListener("pagehide",tchau);
      ch.postMessage({de:id,para:"host",m:{t:"__oi"}});
    });
  }

  return{
    novoCodigo,
    get modo(){return usaPeer()?"internet":"local"},
    hospedar:(cod,h)=>usaPeer()?hospedarPeer(cod,h):hospedarLocal(cod,h),
    entrar:(cod,h)=>usaPeer()?entrarPeer(cod,h):entrarLocal(cod,h)
  };
})();
