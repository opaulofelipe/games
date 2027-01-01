'use strict';
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#dialog');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 key:'<circle cx="8" cy="15" r="5.5"/><path d="M12 11l9-9m-4 4 3 3m-6 0 2 2"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 refresh:'<path d="M4 9a8.5 8.5 0 0 1 15-3l2 3m0-6v6h-6M20 15a8.5 8.5 0 0 1-15 3l-2-3m0 6v-6h6"/>',
 stack:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 share:'<path d="M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
const svg=id=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${shapes[id]}</svg>`;
const button=(a,label,cls='primary',attrs='')=>`<button type="button" class="${cls}" data-a="${a}" ${attrs}>${label}</button>`;
const go=(a,label,attrs='')=>button(a,label+svg('arrow'),'primary',attrs);
const store=(key,value)=>{try{if(value===null)localStorage.removeItem('picto1:'+key);else localStorage.setItem('picto1:'+key,JSON.stringify(value))}catch{}};
const read=key=>{try{return JSON.parse(localStorage.getItem('picto1:'+key))}catch{return null}};
let words=[],categories=[],settings,screen='home',s=null,net=null,room=null,draft=null,reveal=false;
let tab=0,names=read('names')||['','',''],nickname=read('nickname')||'',invite='',busy=false,checking='',toastTimer;
const unit=(n,label)=>n+' '+label+(n>1?'s':'');
const isHost=()=>!net||net.uid===room?.host;
const giving=()=>!net||net.uid===s.giver;
const secretKey=()=>net?'draft'+net.code:'draftLocal';
const clockNow=()=>net?net.now():Date.now();
const timed=()=>playing(s)&&Number.isFinite(deadline(s));
const expired=()=>timed()&&remaining(s,clockNow())===0;
const urgentMs=()=>s?.stage==='guess'?15000:30000;
let timer,closingRevision='',fallbackAt=0;
function tick(){
  clearTimeout(timer);
  if(!timed())return;
  const ms=remaining(s,clockNow());
  const display=$('#clock');
  if(display){
    const value=clockText(ms);
    if(display.textContent!==value)display.textContent=value;
    display.parentElement.classList.toggle('urgent',ms<=urgentMs());
  }
  if(!ms){
    if(!$('#timeup')){
      modal.close();
      reveal=false;
      render();
    }
    closeOnTimeout();
  }
  if(timed())timer=setTimeout(tick,ms?(ms%1000||1000):350);
}
async function closeOnTimeout(){
  if(closingRevision===s.rev)return;
  const word=giving()?draft?.word:null;
  // Somente o anfitrião inicia o encerramento online. O autor devolve
  // a resposta. Se ele estiver desconectado, a sala avança mesmo assim.
  if(!isHost()&&!(outOfTime(s)&&word))return;
  if(!word&&outOfTime(s)&&clockNow()<fallbackAt)return;
  const revision=s.rev;
  closingRevision=revision;
  try{
    const next=s.stage==='guess'&&!outOfTime(s)&&hasMoreTurns(s)
      ?timeoutTurn(s,clockNow())
      :finishTimeout(s,word);
    await change(next);
  }catch(e){
    if(s?.rev===revision)error(e);
  }finally{
    if(closingRevision===revision)closingRevision='';
  }
}
function notice(t){
  const el=$('#toast');el.hidden=false;el.textContent=t;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,4400);
}
function error(e){
  const m=e.message||'Falha na conexão.';
  if(/permission|denied/i.test(m))notice('Sem permissão. Confira o bloco picto nas regras do Realtime Database.');
  else if(/auth\//.test(m))notice('Confira o login anônimo no Firebase e a conexão.');
  else if(/fetch|network|import|module/i.test(m))notice('Falha ao carregar o jogo online. Confira a conexão.');
  else notice(m);
}
function dialog(title,body){
  modal.innerHTML=`<div class="row"><h2 id="heading">${title}</h2>${button('close',svg('close'),'light','aria-label="Fechar"')}</div>${body}`;
  if(!modal.open)modal.showModal();
}
function help(){
  dialog('Como jogar',`<ol>
  <li><b>Reúna de 2 a 6 pessoas.</b> Usem o mesmo aparelho ou compartilhem um código de sala. Cada volta dá a todos uma vez de escolher dicas.</li>
  <li><b>3 minutos para dicas e 1 minuto por palpite.</b> O primeiro relógio começa ao abrir a rodada. Depois de enviar as dicas, o tempo pausa até quem vai responder tocar em <b>Começar</b>.</li>
  <li><b>Veja a palavra em segredo.</b> Você pode trocar o sorteio uma vez. Escolha de 1 a 5 símbolos em qualquer ordem, navegando pelas categorias. Toque de novo para remover.</li>
  <li><b>Hora dos palpites.</b> Depois de tocar em <b>Começar</b>, cada jogador tem 1 minuto na sua vez para chutar ou passar (3 palpites por pessoa no padrão). Se o minuto acabar, a vez passa para o próximo. A rodada termina no primeiro acerto ou quando acabam as tentativas.</li>
  <li><b>Some os pontos.</b> Quem acerta ganha 2 pontos e quem deu as dicas ganha 1. Sem acerto, ninguém pontua. Em caso de empate, a vitória é compartilhada.</li></ol>
  <div class="example">🐾 🏊 🔺 🔵 🌊<small>Animal, nadar, pontudo, azul e água</small><b>Uma possibilidade é “tubarão”.</b></div>
  <p>Valem respostas sem acento e algumas variações de nomes e títulos. Na sala online, mantenha o jogo aberto para que seu aparelho confira os palpites quando você der as dicas.</p>${button('close','Entendi')}`);
}
function content(html,cls='panel',top=true){
  $('#exit').hidden=!['lobby','game'].includes(screen);
  if(!net)$('#connection').hidden=true;
  if(top)$('#toast').hidden=true;
  app.className=cls;app.innerHTML=html;
  if(top)window.scrollTo(0,0);
}
function home(){
  clearTimeout(timer);
  screen='home';s=null;draft=null;reveal=false;room=null;
  const resume=read('online');
  const mode=(a,i,title,sub,c)=>button(a,`<span class="badge">${svg(i)}</span><span><strong>${title}</strong><small>${sub}</small></span>${svg('arrow')}`,'mode '+c);
  content(`<section class="poster"><img class="art" src="cartas.svg" alt="">
  <h1>Uma palavra.<br><span>Até 5 dicas.</span></h1>
  <p>Escolha os símbolos e desafie seus amigos a descobrir a palavra secreta.</p></section>
  <section class="menu"><h2>Como vamos jogar?</h2>
  ${mode('local','phone','No mesmo aparelho','Revezem-se no mesmo celular.','yellow')}
  ${mode('create','globe','Criar sala online','Convide seus amigos pelo link.','blue')}
  ${mode('join','key','Entrar com código','Use o código de uma sala.','pink')}
  <div class="stats">${svg('people')} 2 a 6 jogadores <i></i> ${svg('stack')} ${words.length} palavras</div>
  ${read('local')?button('resumeLocal','Retomar partida local','link'):''}
  ${resume?button('resumeOnline','Voltar à sala '+esc(resume.code),'link'):''}</section>`,'home');
}
const heading=t=>`<div class="row start">${button('back',svg('back'),'light','aria-label="Voltar"')}<h2>${t}</h2></div>`;
const avatar=i=>`<span class="avatar a${i}">${i+1}</span>`;
const options=(key,label,max)=>`<div class="row opt"><b>${label}</b><div class="seg">${Array.from({length:max},(_,i)=>button('opt',i+1,'',`data-key="${key}" data-i="${i+1}" aria-pressed="${settings[key]===i+1}"`)).join('')}</div></div>`;
function setup(type,keep=false){
  screen=type;
  const local=type==='local',join=type==='join';
  const fields=local?`<div class="row"><b>Jogadores</b><small>${names.length} de 6</small></div>
    <div class="fields">${names.map((n,i)=>`<div class="field">${avatar(i)}<input data-player="${i}" maxlength="18" value="${esc(n)}" aria-label="Nome do jogador ${i+1}" placeholder="Jogador ${i+1}" autocomplete="off">${names.length>2?button('remove',svg('close'),'plain',`data-i="${i}" aria-label="Remover jogador ${i+1}"`):''}</div>`).join('')}</div>
    ${names.length<6?button('add',svg('plus')+'Adicionar jogador','link'):''}`:
    `<label>Seu nome<input id="nick" autocomplete="nickname" maxlength="18" placeholder="Digite seu nome" value="${esc(nickname)}"></label>`;
  content(`${heading(local?'No mesmo aparelho':join?'Entrar na sala':'Criar sala online')}
    ${fields}${join?`<label>Código da sala<input id="code" maxlength="6" placeholder="Ex. D7PX3F" autocomplete="off" value="${esc(invite)}" autocapitalize="characters"></label>`:
    `<div class="divider"></div>${options('cycles','Voltas por partida',4)}${options('tries','Palpites por pessoa',3)}
    <label class="row opt">Mostrar categoria da palavra<input type="checkbox" id="show" ${settings.show?'checked':''}></label>
    ${button('categories',svg('stack')+`<b>Categorias</b><small>${settings.cats.length} de ${categories.length}</small>`+svg('arrow'),'select')}
    <p class="note">${local?settings.cycles*names.length+' rodadas. ':''}${settings.cycles===1?'Cada pessoa dá dicas uma vez.':'Cada pessoa dá dicas '+settings.cycles+' vezes.'}<br><b>3 minutos</b> para dicas + <b>1 minuto</b> por palpite.</p>`}
    ${go('start',local?'Começar partida':join?'Entrar na sala':'Criar sala')}<div id="status" role="status"></div>`,'panel setup',!keep);
}
function catDialog(){
  dialog('Categorias',`<p>Escolha o que pode aparecer no sorteio.</p><div class="cats">${categories.map((c,i)=>`<label><input type="checkbox" value="${i}" ${settings.cats.includes(c)?'checked':''}>${esc(c)} <small>${words.filter(w=>w.cat===c).length}</small></label>`).join('')}</div>
    <div class="row">${button('toggle','Marcar ou desmarcar todas','link')}${button('saveCats','Aplicar','primary mini')}</div><small id="warn"></small>`);
}
function getNames(){
  const clean=names.map((n,i)=>n.trim()||'Jogador '+(i+1));
  if(clean.some(n=>!norm(n))||new Set(clean.map(norm)).size!==clean.length)throw Error('Use nomes diferentes, com letras ou números.');
  return clean;
}
function lobby(){
  screen='lobby';
  const players=seats.filter(k=>room.players[k]);
  content(`<p class="eyebrow">Código da sala</p>
    <div class="row code"><strong>${net.code}</strong>${button('invite',svg('share')+'Convidar','light')}</div>
    <p class="note">${players.length} de 6 jogadores · ${unit(room.options.cycles,'volta')} · ${unit(room.options.tries,'palpite')} por pessoa<br>3 minutos para dicas + 1 minuto por palpite</p>
    <div class="fields">${players.map((k,i)=>{
      const p=room.players[k];
      return `<div class="field">${avatar(i)}<b>${esc(p.name)}${net.uid===p.uid?' (você)':''}</b>${k==='a'?'<small>Anfitrião</small>':isHost()?button('kick',svg('close'),'plain',`data-key="${k}" aria-label="Remover jogador"`):''}</div>`
    }).join('')}</div>
    ${isHost()?go('launch','Começar partida',players.length<2?'disabled':''):'<p>Aguardando o anfitrião iniciar…</p>'}
    ${players.length<2?'<p class="note">Convide pelo menos mais uma pessoa para jogar.</p>':''}`);
}
async function enter(code,name){
  const status=$('#status');
  if(status)status.textContent='Conectando à sala…';
  try{
    net=await connect(name,code,settings);
    store('online',{code:net.code,name});store('nickname',name);
    if(location.search&&location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname);
    net.watch(r=>{
      room=r;
      if(r.game)receive(r.game);else lobby();
    },()=>{disconnect();notice('Sala encerrada ou acesso removido.')},ok=>{
      $('#connection').hidden=ok;$('#connection').textContent='Reconectando…';
    });
  }catch(e){
    if(e.message.includes('Sala não encontrada'))store('online',null);
    throw e;
  }finally{if(status)status.textContent=''}
}
function disconnect(){
  if(net&&isHost())store(secretKey(),null);
  if(!net)store(secretKey(),null);
  if(net){net.stop();net=null;store('online',null)}
  else store('local',null);
  checking='';modal.close();home();
}
function newDraft(old){
  const word=draw(words,s,old?.word.palavra);
  draft={key:s.key,word,chosen:[],swapped:!!old};
  tab=0;store(secretKey(),draft);
}
async function change(next){
  if(net)return net.change(s,next);
  store('local',next);receive(next);
}
function receive(next){
  // Uma partida local salva pela versão anterior ganha seu primeiro relógio ao retomar.
  if(!net&&playing(next)&&!waitingToStart(next)&&!Number.isFinite(deadline(next))){
    const saved=read(secretKey());
    const key=roundKey(clockNow());
    if(saved?.key===next.key)store(secretKey(),{...saved,key});
    next={...next,key};store('local',next);
  }
  if(playing(next)&&outOfTime(next)&&s?.rev!==next.rev)fallbackAt=clockNow()+3000;
  const different=s?.key!==next.key;
  screen='game';s=next;
  if(different){
    reveal=false;tab=0;draft=null;
    if(giving()){
      const saved=read(secretKey());
      if(saved?.key===s.key)draft=saved;
      else if(s.stage==='choose')newDraft();
    }
  }
  if(giving()&&s.stage==='choose'&&!draft)newDraft();
  if(s.stage!=='choose'||expired())reveal=false;
  if(s.stage==='result'||s.stage==='final'){store(secretKey(),null);draft=null}
  if(modal.open&&(expired()||!modal.querySelector('ol')))modal.close();
  render();
  tick();
  if(!expired()&&s.pending&&giving()&&(waitingToStart(s)||draft)&&checking!==s.rev)checkGuess();
}
async function checkGuess(){
  if(expired())return tick();
  const revision=s.rev;checking=revision;
  try{await change(waitingToStart(s)?beginGuessing(s,clockNow()):evaluate(s,draft.word,s.pending.text,clockNow()))}
  catch(e){if(s?.rev===revision){error(e);checking='';render()}}
  finally{if(checking===revision)checking=''}
}
const who=i=>esc(s.names[i]);
function topbar(){
  const i=ownerIndex(s);
  const paused=waitingToStart(s);
  const ms=timed()||paused?remaining(s,clockNow()):null;
  const clock=ms===null?'':`<div class="clock${paused?' paused':ms<=urgentMs()?' urgent':''}" role="timer" aria-label="${paused?'Tempo pronto para iniciar':s.stage==='choose'?'Tempo para escolher as dicas':'Tempo para o palpite'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13.5" r="8.5"/><path d="M10 2h4m-2 3V2m0 7v5l3 1M19 7l1.5-1.5"/></svg><span id="clock">${clockText(ms)}</span></div>`;
  return `<div class="row progress"><span>Rodada ${s.round+1} de ${total(s)}</span>${clock}${button('score','Placar','light mini')}</div>
    <div class="track"><div style="width:${100*(s.round+1)/total(s)}%"></div></div>
    <div class="row start giver">${avatar(i)}<b>${who(i)}</b> dá as dicas</div>`;
}
const symbolLabel=item=>item.label==='Transparente'?'Transpa&shy;rente':item.label;
function tiles(chosen,edit=false){
  return `<div class="tiles ${edit?'editing':''}">${Array.from({length:edit?5:chosen.length},(_,i)=>{
    const item=icons[chosen[i]];
    if(!item)return `<div class="empty">${i+1}</div>`;
    const tile=`<span class="emoji">${item.emoji}</span><small>${symbolLabel(item)}</small>`;
    return edit?button('pick',tile,'tile',`data-i="${item.id}" aria-label="Remover ${item.label}"`):`<div class="tile">${tile}</div>`;
  }).join('')}</div>`;
}
function picker(){
  const {word,chosen,swapped}=draft;
  const g=groups[tab];
  return `<div class="hand"><section class="secret row"><div><small>${esc(word.cat)} · Só você vê</small><h2>${esc(word.palavra)}</h2></div>
  ${swapped?'':button('swap',svg('refresh')+'Trocar','light mini','title="Uma troca por rodada"')}</section>
  <div class="row pickCount"><b>Suas dicas</b><small>${chosen.length} de 5</small></div>
  ${tiles(chosen,true)}</div>
  <div class="palette"><div class="tabs">${groups.map((t,i)=>button('tab',t.label,'',`data-i="${i}" title="${t.title}" aria-pressed="${i===tab}"`)).join('')}</div>
  <div class="row groupTitle"><b>${g.title}</b><small>${g.items.length} dicas</small></div>
  <div class="grid" role="group" aria-label="${g.title}">${g.items.map(item=>button('pick',`<span aria-hidden="true" class="emoji">${item.emoji}</span><span class="caption">${symbolLabel(item)}</span>`,'symbol',`data-i="${item.id}" aria-label="${item.label}" title="${item.label}" aria-pressed="${chosen.includes(item.id)}" ${blockedClue(word,item.id)?'disabled aria-disabled="true"':''}`)).join('')}</div></div>
  ${go('publish',net?'Enviar dicas':'Ocultar palavra',chosen.length?'':'disabled')}`;
}
function historyList(){
  return s.history?`<div class="history"><b>Palpites</b>${[...s.history].reverse().map(h=>`<div class="row"><span>${who(h.player)}</span><strong>${esc(h.guess||'Passou')}</strong></div>`).join('')}</div>`:'';
}
function guesses(){
  const i=turnIndex(s),mine=!net||net.uid===s.turn;
  const pending=s.pending;
  if(waitingToStart(s)){
    return `<section class="center"><div class="bigemoji">⏱️</div><p class="eyebrow">Dicas prontas</p>
      <h2>${!net?'Passe para '+who(i):mine?'Sua vez, '+who(i)+'!':'Aguardando '+who(i)+' começar…'}</h2>
      <p>${!net?`${who(ownerIndex(s))} escolheu ${unit(s.clues.length,'dica')}. Toque em começar para ver os símbolos — cada jogador terá <b>1 minuto</b> por palpite (${unit(s.tries,'palpite')} por pessoa).`:mine?`${who(ownerIndex(s))} enviou ${unit(s.clues.length,'dica')}. Toque em começar para ver os símbolos — cada jogador terá <b>1 minuto</b> por palpite (${unit(s.tries,'palpite')} por pessoa).`:`Os símbolos aparecerão assim que ${who(i)} iniciar os palpites (<b>1 minuto</b> por vez).`}</p>
      ${pending?`<p>Iniciando os palpites…</p>${giving()?button('retry','Iniciar agora','link'):''}`:mine?go('beginGuess','Começar'):'<div class="waiting">Aguardando começar…</div>'}
      ${net&&giving()?`<p>${draft?'Sua palavra é <b>'+esc(draft.word.palavra)+'</b>. Mantenha o jogo aberto.':'Palavra indisponível neste aparelho. Peça ao anfitrião para pular a rodada.'}</p>`:''}
      </section>`;
  }
  return `<section class="center"><p class="eyebrow">${s.category?esc(s.category):'Palavra secreta'}</p>
    ${tiles(s.clues)}
    <h2>${mine&&net?'Sua vez, '+who(i)+'!':'Vez de '+who(i)}</h2>
    <p class="note">Palpite ${1+Math.floor(list(s.history).length/(s.names.length-1))} de ${s.tries} · ${net?mine?'Digite sua resposta.':'Acompanhe os palpites.':'Passe o aparelho para '+who(i)+'.'}</p>
    ${pending?`<p>Conferindo o palpite no aparelho de ${who(ownerIndex(s))}…</p>${giving()&&draft?button('retry','Conferir novamente','link'):''}`:mine?`<form id="guessForm"><input maxlength="120" aria-label="Seu palpite" placeholder="Qual é a palavra?" id="guess" enterkeyhint="send" autocomplete="off" spellcheck="false" autocorrect="off">
    <div class="actions">${button('pass','Passar','secondary')}<button class="primary">Chutar ${svg('arrow')}</button></div></form>`:'<div class="waiting">Aguardando palpite…</div>'}
    ${net&&giving()?`<p>${draft?'Sua palavra é <b>'+esc(draft.word.palavra)+'</b>. Mantenha o jogo aberto.':'Palavra indisponível neste aparelho. Peça ao anfitrião para pular a rodada.'}</p>`:''}
    </section>${historyList()}`;
}
const score=()=>`<div class="ranking">${s.scores.map((n,i)=>({n,i})).sort((a,b)=>b.n-a.n).map(({n,i})=>`<div class="field">${avatar(i)}<b>${who(i)}</b><strong>${n} pt${n===1?'':'s'}</strong></div>`).join('')}</div>`;
function result(){
  const last=s.round+1>=total(s);
  const timeout=outOfTime(s);
  return `<div class="center">${timeout?'<b class="timeoutLabel">Tempo esgotado</b>':''}
    <p class="eyebrow">${esc(s.category||(timeout?'Fim da rodada':'Rodada pulada'))}</p>
    <h2 class="answer">${esc(s.answer||'Sem resposta')}</h2>
    ${s.clues?tiles(s.clues):''}
    <p>${timeout?'Ninguém pontuou nesta rodada.':s.winner>=0?`<b>${who(s.winner)} acertou!</b> +2 pontos<br>${who(ownerIndex(s))} ganhou 1 ponto pelas dicas.`:s.answer?'Ninguém acertou desta vez.':'Ninguém pontuou nesta rodada.'}</p></div>
    ${isHost()?go('next',last?'Ver resultado final':'Próxima rodada'):'<p class="note">Aguardando o anfitrião continuar…</p>'}
    ${historyList()}${score()}`;
}
function final(){
  const best=Math.max(...s.scores);
  const winners=s.names.filter((_,i)=>s.scores[i]===best);
  return `<div class="center"><div class="bigemoji">🏆</div><p class="eyebrow">Fim da partida</p>
    <h2>${best?(winners.length===1?esc(winners[0])+' venceu!':'Empate!'):'Sem acertos'}</h2>
    <p>${best?(winners.length>1?esc(winners.join(' e '))+' dividiram a vitória.':'Vitória com '+best+' pontos.'):'Que tal tentar de novo?'}</p></div>${score()}
    ${isHost()?go('rematch','Jogar novamente'):'<p class="note">O anfitrião pode iniciar uma revanche.</p>'}
    ${button('exit',net&&isHost()?'Encerrar sala':'Voltar ao início','link')}`;
}
function render(keep=false){
  let html='';
  if(expired()){
    const nextTurn=s.stage==='guess'&&!outOfTime(s)&&hasMoreTurns(s);
    return content(topbar()+`<div class="center" id="timeup" role="status"><h2>Tempo esgotado</h2><p>${nextTurn?'Passando a vez…':'Encerrando a rodada…'}</p></div>`,'panel board');
  }
  if(s.stage==='choose'){
    if(!giving())html=`<div class="center"><img src="cartas.svg" class="smallart" alt=""><h2>${who(ownerIndex(s))} está escolhendo as dicas…</h2><p>Você verá os símbolos assim que estiverem prontos.</p></div>`;
    else if(!reveal)html=`<div class="center"><div class="bigemoji">🤫</div><p class="eyebrow">Palavra secreta</p><h2>${net?'Sua vez, '+who(ownerIndex(s))+'!':'Passe para '+who(ownerIndex(s))}</h2><p>Confira se só você está olhando para a tela.${timed()?'<br>O tempo já está contando.':''}</p></div>${go('reveal','Ver minha palavra')}`;
    else html=picker();
  }
  if(s.stage==='guess')html=guesses();
  if(s.stage==='result')html=result();
  const skip=net&&isHost()&&['choose','guess'].includes(s.stage)?button('skip','Pular rodada','link muted'):'';
  content(s.stage==='final'?final():topbar()+html+skip,'panel board'+(reveal?' choosing':''),!keep);
}
async function submitGuess(text){
  if(expired())return tick();
  if(s?.stage!=='guess'||waitingToStart(s)||s.pending||(net&&s.turn!==net.uid))return;
  if(text&&!norm(text))throw Error('Digite uma palavra ou passe a vez.');
  if(net)await net.submit(s,text);
  else await change(evaluate(s,draft.word,text,clockNow()));
}
async function busyAction(f){
  if(busy)return;busy=true;
  app.setAttribute('aria-busy','true');
  try{await f()}catch(e){error(e)}
  finally{busy=false;app.removeAttribute('aria-busy')}
}
async function action(a,i,k){
  if(expired()&&!['help','score','close','exit','quit'].includes(a))return tick();
  switch(a){
    case 'help':return help();
    case 'close':return modal.close();
    case 'back':return home();
    case 'exit':return dialog(net&&isHost()?'Encerrar a sala?':'Sair da partida?',`<p>${!net?'O progresso desta partida será apagado.':isHost()?'A sala será fechada para todos.':s?'Você pode voltar usando o mesmo navegador e o código '+net.code+'.':'Você sairá da sala.'}</p><div class="actions">${button('close','Cancelar','secondary')}${button('quit','Confirmar')}</div>`);
    case 'quit':{
      if(net){
        const n=net;n.stop();
        try{if(isHost())await n.close();else if(!s)await n.remove(seats.find(key=>room.players[key]?.uid===n.uid))}
        catch(e){disconnect();throw e}
      }
      return disconnect();
    }
    case 'local':case 'create':case 'join':return setup(a);
    case 'resumeLocal':return receive(read('local'));
    case 'resumeOnline':{const {code,name}=read('online');invite=code;nickname=name;setup('join');return enter(code,name)}
    case 'remove':names.splice(i,1);return setup(screen,true);
    case 'add':if(names.length<6)names.push('');setup(screen,true);$('.fields .field:last-child input').focus();return;
    case 'opt':settings[k]=i;return setup(screen,true);
    case 'categories':return catDialog();
    case 'toggle':{
      const all=Array.from(modal.querySelectorAll('input')),checked=all.every(c=>c.checked);
      all.forEach(c=>c.checked=!checked);return;
    }
    case 'saveCats':{
      const selected=Array.from(modal.querySelectorAll('input:checked'),el=>categories[el.value]);
      if(!selected.length){$('#warn').textContent='Marque pelo menos uma categoria.';return}
      settings.cats=selected;modal.close();return setup(screen,true);
    }
    case 'start':
      if(screen==='local'){
        const ns=getNames();
        if(read('local'))return dialog('Nova partida?',`<p>O jogo local salvo será substituído.</p>${button('fresh','Começar nova partida')}${button('resumeSaved','Retomar jogo salvo','link')}`);
        store('names',names);return change(start(ns,seats.slice(0,ns.length),settings));
      }
      if(!norm(nickname))throw Error('Digite seu nome.');
      if(screen==='join'&&!validCode(invite))throw Error('Confira os seis caracteres do código.');
      return enter(screen==='create'?'':invite,nickname.trim());
    case 'fresh':store('local',null);modal.close();return action('start');
    case 'resumeSaved':modal.close();return receive(read('local'));
    case 'kick':return net.remove(k);
    case 'invite':{
      const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('sala',net.code);
      if(navigator.share){
        try{await navigator.share({title:'Pictô',text:'Vamos jogar Pictô? Sala '+net.code,url:url.href});return}
        catch(e){if(e.name==='AbortError')return}
      }
      try{await navigator.clipboard.writeText(url.href);notice('Link do convite copiado!')}
      catch{dialog('Link do convite',`<input readonly value="${esc(url.href)}">`);modal.querySelector('input').select()}return;
    }
    case 'launch':{
      const ps=seats.map(key=>room.players[key]).filter(Boolean);
      if(ps.length<2||!isHost())return;
      if(new Set(ps.map(p=>norm(p.name))).size!==ps.length)throw Error('Há nomes repetidos na sala.');
      return change(start(ps.map(p=>p.name),ps.map(p=>p.uid),room.options,clockNow()));
    }
    case 'reveal':reveal=true;return render();
    case 'tab':tab=i;return render(true);
    case 'pick':{
      if(blockedClue(draft.word,i))return;
      const arr=draft.chosen;
      if(arr.includes(i))arr.splice(arr.indexOf(i),1);
      else if(arr.length<5)arr.push(i);
      else return notice('Você já escolheu 5 dicas. Toque em uma delas para remover.');
      store(secretKey(),draft);return render(true);
    }
    case 'swap':return dialog('Trocar de palavra?',`<p>Você pode trocar uma vez nesta rodada. As dicas escolhidas serão apagadas.</p><div class="actions">${button('close','Cancelar','secondary')}${button('swapNow','Trocar')}</div>`);
    case 'swapNow':modal.close();if(!draft.swapped)newDraft(draft);return render();
    case 'publish':return change(publish(s,[...draft.chosen],draft.word));
    case 'beginGuess':{
      if(s?.stage!=='guess'||!waitingToStart(s)||s.pending||(net&&s.turn!==net.uid))return;
      if(!net||isHost())return change(beginGuessing(s,clockNow()));
      return net.submit(s,'');
    }
    case 'pass':return submitGuess('');
    case 'retry':if(checking!==s.rev)return checkGuess();return;
    case 'score':return dialog('Placar',score()+(net?`<p>Sala ${net.code}</p>`:''));
    case 'skip':return dialog('Pular a rodada?',`<p>Use se alguém se desconectou. A rodada terminará sem pontos.</p><div class="actions">${button('close','Cancelar','secondary')}${button('skipNow','Pular')}</div>`);
    case 'skipNow':{
      modal.close();const next={...s,rev:randomId(),stage:'result',category:'',winner:-1};
      delete next.pending;return change(next);
    }
    case 'next':return change(s.round+1>=total(s)?{...s,stage:'final',rev:randomId()}:nextRound(s,clockNow()));
    case 'rematch':return change(start(s.names,s.ids,{cycles:s.cycles,tries:s.tries,cats:s.cats,show:s.show},clockNow()));
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const {a,i,key}=b.dataset;
  if(a==='close'||a==='help')return action(a);
  busyAction(()=>action(a,Number(i),key));
});
app.addEventListener('input',({target:t})=>{
  if(t.hasAttribute('data-player'))names[t.dataset.player]=t.value;
  if(t.id==='nick')nickname=t.value;
  if(t.id==='code')invite=t.value=t.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(t.id==='show')settings.show=t.checked;
});
app.addEventListener('submit',e=>{
  e.preventDefault();const text=$('#guess')?.value.trim();
  if(!text)return notice('Digite um palpite ou passe a vez.');
  busyAction(()=>submitGuess(text));
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&reveal){reveal=false;render()}
  if(!document.hidden)tick();
});
window.addEventListener('pageshow',tick);
async function boot(){
  try{
    const data=window.PICTO_WORDS||await fetch('./palavras.json').then(r=>r.json());
    categories=Object.keys(data);
    words=categories.flatMap(cat=>data[cat].map(w=>({...w,cat})));
    if(!words.length)throw Error();
    settings={cycles:2,tries:3,show:true,cats:[...categories]};
    const query=new URLSearchParams(location.search);
    invite=(query.get('sala')||'').trim().toUpperCase();
    if(validCode(invite))setup('join');else home();
  }catch(e){
    content('<h2>Não foi possível abrir o jogo.</h2><p>Abra a versão avulsa ou publique a pasta completa no GitHub Pages. Confira se palavras.json está junto de index.html.</p>');
    console.error(e);
  }
}
boot();
