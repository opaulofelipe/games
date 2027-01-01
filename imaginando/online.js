// O SDK só é baixado ao abrir uma sala. As palavras secretas ficam no aparelho do autor.
const seats='abcdef'.split('');
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const validCode=code=>/^[A-HJ-NP-Z2-9]{6}$/.test(code);
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join('');
let servicePromise;
async function service(){
  const base='https://www.gstatic.com/firebasejs/12.7.0/firebase-';
  const [F,A,D]=await Promise.all(['app','auth','database'].map(n=>import(base+n+'.js')));
  const app=F.getApps().find(a=>a.name==='picto')||F.initializeApp(firebaseConfig,'picto');
  const auth=A.getAuth(app);
  await auth.authStateReady();
  const uid=(auth.currentUser||(await A.signInAnonymously(auth)).user).uid;
  return {db:D.getDatabase(app),D,uid};
}
async function connect(name,requested,settings){
  if(!navigator.onLine)throw Error('Verifique sua conexão e tente novamente.');
  servicePromise??=service().catch(e=>{servicePromise=null;throw e});
  const {db,D,uid}=await servicePromise;
  let code=requested||makeCode();
  const ref=(p='')=>D.ref(db,'picto/'+code+(p?'/'+p:''));
  const read=async()=> (await D.get(ref())).val();
  let room=await read();
  if(!requested){
    for(let i=0;room&&i<4;i++){code=makeCode();room=await read()}
    if(room)throw Error('Não foi possível reservar o código. Tente de novo.');
    await D.set(ref(),{host:uid,born:D.serverTimestamp(),players:{a:{name,uid}},options:settings});
  }else{
    if(!room)throw Error('Sala não encontrada. Confira o código.');
    if(!list(room.players).some(p=>p.uid===uid)){
      for(let i=0;i<6;i++){
        if(room.game)throw Error('A partida já começou.');
        if(list(room.players).some(p=>norm(p.name)===norm(name)))throw Error('Este nome já está em uso. Escolha outro.');
        const seat=seats.find(k=>!room.players[k]);
        if(!seat)throw Error('A sala está cheia.');
        try{await D.set(ref('players/'+seat),{name,uid});break}
        catch(err){
          room=await read();
          if(!room||!room.players[seat]||i===5)throw err;
        }
      }
    }
  }
  let off=()=>{},offStatus=()=>{},offClock=()=>{},offset=0;
  const now=()=>Date.now()+offset;
  return {uid,code,now,
    watch(onRoom,onClose,onStatus){
      offClock=D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>{offset=s.val()||0});
      offStatus=D.onValue(D.ref(db,'.info/connected'),s=>onStatus(!!s.val()));
      off=D.onValue(ref(),s=>{
        const r=s.val();
        if(!r||!list(r.players).some(p=>p.uid===uid))return onClose();
        onRoom(r);
      },onClose);
    },
    stop(){off();offStatus();offClock()},
    async change(prev,next){
      const res=await D.runTransaction(ref('game'),current=>{
        if((current?.rev||'')!==(prev?.rev||'')||!!current?.pending!==!!prev?.pending)return;
        const turnTimedOut=current?.stage==='guess'&&next?.stage==='guess'&&list(next.history).length===list(current.history).length+1&&list(next.history).at(-1)?.guess==='Tempo esgotado';
        if(playing(current)&&current.key===next.key&&!outOfTime(next)&&!turnTimedOut&&remaining(current,now())===0)return;
        return next;
      },{applyLocally:false});
      if(!res.committed)throw Error('A rodada já mudou. Confira a tela.');
    },
    submit(s,text){
      if(!remaining(s,now()))throw Error('O tempo acabou.');
      return D.set(ref('game/pending'),{rev:s.rev,text});
    },
    remove(k){return D.remove(ref('players/'+k))},
    close(){return D.remove(ref())}
  };
}
