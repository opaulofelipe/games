// Lógica compartilhada pelos modos local e online.
let iconId=0;
const groups = [
  [
    "Seres e temas",
    "Seres, temas e atividades",
    "📦 Objeto|🎁 Pacote|🧍 Pessoa|👪 Família|👥 Grupo|👩 Mulher|👰 Esposa|👨 Homem|🤵 Marido|👔 Profissão|🎢 Recreação|⚽ Esporte|🏃 Atividade|🐾 Animal|🪴 Planta|🌳 Natureza|📚 Literatura|✍️ Escrever|📖 Livro|🎵 Música|🎶 Nota|🎬 Filme|📷 Câmera|🎨 Arte|🗿 Escultura|🖼️ Pintura|📺 Televisão|🎞️ Seriado|🏷️ Título|™️ Marca|💡 Ideia|🗣️ Expressão|💬 Diálogo|👅 Língua|🔤 Palavra|📍 Lugar|🗺️ País|🚩 Bandeira|🏢 Prédio|🏙️ Cidade|📅 Data|🎟️ Evento|🏖️ Feriado|🎂 Aniversário|🎉 Celebração|🚰 Hidráulica|🌊 Mar|🏊 Nadar|✈️ Avião|🛩️ Aviação|🦅 Voo|🚜 Veículo|🚗 Carro|🏍️ Moto|🛠️ Ferramenta|🏗️ Construir|🎮 Jogo|🧸 Brinquedo|🪁 Infância|👕 Roupa|🕶️ Acessório|🎭 Fantasia|🍽️ Comida|🥗 Nutrição|🏠 Casa|🛋️ Interior|🧹 Doméstico"
  ],
  [
    "Qualidades",
    "Qualidades e conceitos",
    "✅ Realidade|📜 História|🦄 Ficção|🌠 Desejo|🧑 Jovem|🧒 Criança|👶 Bebê|👴 Velho|🏺 Passado|🐌 Lento|🥱 Entediante|🐢 Tartaruga|⚡ Rápido|🔥 Instigante|🐇 Lebre|🛡️ Proteção|🧱 Parede|⚔️ Conflito|🗡️ Arma|🌱 Vida|❤️ Coração|💘 Amor|💀 Morte|😈 Maldade|🦠 Doença|😄 Alegre|➕ Positivo|😢 Triste|➖ Negativo|🔌 Eletrônico|💻 Computador|⚙️ Mecânico|🏭 Industrial|💰 Dinheiro|💎 Rico|💸 Caro|⏳ Tempo|🙏 Religião|🐉 Mito|👑 Poder|🏛️ Política|🔬 Ciência|🧮 Matemática|🧪 Química|🩺 Médico|💊 Remédio|🩹 Cura"
  ],
  [
    "Corpo",
    "Corpo e sentidos",
    "👤 Cabeça|🙂 Face|💪 Braço|✋ Mão|🫀 Peito|🧘 Abdômen|🦵 Perna|🦶 Pé|👂 Orelha|🔊 Som|🎧 Ouvir|👃 Nariz|💨 Odor|🌺 Cheirar|👁️ Olho|👀 Ver|👄 Boca|😋 Sabor|🍴 Comer"
  ],
  [
    "Clima e mat.",
    "Clima, elementos e materiais",
    "☁️ Nuvem|🌧️ Chuva|❄️ Neve|🥶 Frio|⚡ Raio|🔋 Eletricidade|⛈️ Tempestade|😡 Fúria|🌙 Noite|🌕 Lua|☀️ Sol|🥵 Calor|🔦 Luz|🌤️ Diurno|🔥 Fogo|🕯️ Queimar|💧 Água|💦 Líquido|🐠 Aquático|🌬️ Ar|💨 Vento|🌍 Terra|🗑️ Sujeira|🌿 Crescer|🪨 Pedra|⛏️ Mineral|🔩 Duro|🪵 Madeira|⛓️ Metal|🧵 Tecido|🧴 Plástico|🛞 Borracha|📄 Papel"
  ],
  [
    "Relações",
    "Relações e números",
    "↔️ Oposto|💔 Quebrar|✂️ Separar|🌗 Metade|🧩 Fragmento|♾️ Multiplicidade|🌫️ Pó|🍕 Parte|♟️ Peça|📥 Dentro|🥅 Grade|🕸️ Rede|🔒 Prisão|0️⃣ Zero|1️⃣ Um"
  ],
  [
    "Formas",
    "Linhas e formas",
    "➖ Reta|🪶 Suave|📈 Subir|↪️ Curva|⚪ Arredondado|✝️ Cruz|❌ Intersecção|➕ Soma|〽️ Zigue-zague|🔪 Cortante|⚖️ Desigual|🌀 Espiral|😵‍💫 Intoxicação|🤪 Loucura|🐍 Serpentina|〰️ Ondulado|💇 Cabelo|💍 Anel|🔄 Ciclo|⭕ Círculo|🔘 Botão|🔺 Triângulo|⭐ Estrela|🪧 Retângulo|🟦 Quadrado|📐 Plano|🧊 Cubo|🧱 Tijolo|🔮 Esfera|⛰️ Pirâmide|🥫 Cilindro|🍦 Cone|🫧 Oco|🕳️ Buraco"
  ],
  [
    "Tamanho e ação",
    "Tamanho, posição e ação",
    "🦒 Alto|🐜 Pequeno|🐘 Gigante|📐 Largo|📏 Longo|🥢 Magro|🎯 Perto|🤏 Curto|🏔️ Topo|🐎 Montaria|⬇️ Baixo|⬅️ Esquerda|🥇 Primeiro|➡️ Direita|🏁 Fim|↩️ Virar|🔁 Circundar|🔧 Usar|🏃 Verbo"
  ],
  [
    "Cores",
    "Cores",
    "🔴 Vermelho|🟠 Laranja|🟡 Amarelo|🟢 Verde|🔵 Azul|🟣 Roxo|🌸 Rosa|🟤 Marrom|⚫ Preto|🩶 Cinza|⚪ Branco|✨ Claro|💎 Transparente"
  ]
].map(([label,title,raw])=>({label,title,items:raw.split('|').map(s=>({id:iconId++,emoji:s.slice(0,s.indexOf(' ')),label:s.slice(s.indexOf(' ')+1)}))}));
const icons=groups.flatMap(g=>g.items);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(o|a|os|as|the)\s+/,'').replace(/[^a-z0-9]/g,'');
const match=(w,guess)=>!!norm(guess)&&[w.palavra,...(w.aceita||[])].some(a=>norm(a)===norm(guess));
const blockedClue=(word,id)=>!!icons[id]&&match(word,icons[id].label);
const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>x.toString(16).padStart(2,'0')).join('');
// O identificador da rodada inclui o instante de início da escolha e cabe nos
// 20 caracteres aceitos pelas salas existentes. O início dos palpites fica na
// revisão (esp- enquanto aguarda começar, G<timestamp>- durante os palpites).
const CHOOSE_MS=3*60*1000;
const GUESS_MS=1*60*1000;
const roundKey=now=>'T'+Math.floor(now).toString(36)+'-'+randomId().slice(0,10);
const waitRev=()=>'esp-'+randomId().slice(0,16);
const guessRev=now=>'G'+Math.floor(now).toString(36)+'-'+randomId().slice(0,9);
const waitingToStart=state=>state?.stage==='guess'&&!!state.rev?.startsWith('esp-');
function deadline(state){
  if(!state)return Infinity;
  if(state.stage==='choose'){
    const stamp=/^T([0-9a-z]+)-/.exec(state.key);
    return stamp?parseInt(stamp[1],36)+CHOOSE_MS:Infinity;
  }
  if(state.stage==='guess'){
    if(waitingToStart(state))return Infinity;
    const gStamp=/^G([0-9a-z]+)-/.exec(state.rev||'');
    if(gStamp)return parseInt(gStamp[1],36)+GUESS_MS;
    const stamp=/^T([0-9a-z]+)-/.exec(state.key);
    return stamp?parseInt(stamp[1],36)+CHOOSE_MS:Infinity;
  }
  return Infinity;
}
const playing=state=>state?.stage==='choose'||state?.stage==='guess';
const outOfTime=state=>state.rev.startsWith('fim-');
function remaining(state,now){
  if(outOfTime(state))return 0;
  if(waitingToStart(state))return GUESS_MS;
  const limit=state?.stage==='guess'?GUESS_MS:CHOOSE_MS;
  return Math.max(0,Math.min(limit,deadline(state)-now));
}
function clockText(ms){
  const secs=Math.ceil(ms/1000);
  return [Math.floor(secs/60),secs%60].map(n=>String(n).padStart(2,'0')).join(':');
}
function finishTimeout(state,word){
  const rev='fim-'+randomId().slice(0,16);
  // Só o aparelho que sorteou a palavra pode revelá-la. Se for outro
  // jogador, o anfitrião envia um pedido de encerramento pelo canal de
  // conferência. Esse pedido nunca entra no histórico nem vale pontos.
  if(!word&&!outOfTime(state)){
    return {...state,stage:'guess',rev,pending:{rev,text:''}};
  }
  const next={...state,rev,stage:'result',winner:-1};
  delete next.pending;
  if(word){
    next.answer=word.palavra;
    next.category=word.cat;
    next.used=[...list(state.used),word.palavra];
  }
  return next;
}
const list=x=>Object.values(x||{});
const total=s=>s.names.length*s.cycles;
const ownerIndex=s=>s.round%s.names.length;
const turnIndex=s=>(ownerIndex(s)+1+list(s.history).length%(s.names.length-1))%s.names.length;
const hasMoreTurns=s=>list(s.history).length+1<s.tries*(s.names.length-1);
function draw(words,s,previous=''){
  const pool=words.filter(w=>s.cats.includes(w.cat)&&w.palavra!==previous);
  const unused=pool.filter(w=>!list(s.used).includes(w.palavra));
  const options=unused.length?unused:pool;
  return options[Math.floor(Math.random()*options.length)];
}
function start(names,ids,settings,now=Date.now()){
  return nextRound({names,ids,...settings,round:-1,scores:names.map(()=>0)},now);
}
function nextRound(s,now=Date.now()){
  const {names,ids,cycles,tries,cats,show,scores}=s;
  const round=s.round+1;
  return {names,ids,cycles,tries,cats,show,scores,round,used:list(s.used),key:roundKey(now),stage:'choose',giver:ids[round%names.length],rev:randomId()};
}
function publish(s,chosen,word){
  if(s.stage!=='choose'||!chosen.length||chosen.length>5||new Set(chosen).size!==chosen.length||chosen.some(i=>!icons[i]||blockedClue(word,i)))throw Error('Escolha de 1 a 5 símbolos.');
  return {...s,clues:chosen,category:s.show?word.cat:'',stage:'guess',turn:s.ids[turnIndex(s)],rev:waitRev()};
}
function beginGuessing(s,now=Date.now()){
  if(s.stage!=='guess'||!waitingToStart(s))return s;
  const next={...s,rev:guessRev(now)};
  delete next.pending;
  return next;
}
function timeoutTurn(s,now=Date.now()){
  const player=turnIndex(s),history=[...list(s.history),{player,guess:'Tempo esgotado'}];
  const next={...s,history,rev:guessRev(now)};
  delete next.pending;
  next.turn=s.ids[turnIndex(next)];
  return next;
}
function evaluate(s,word,guess,now=Date.now()){
  const player=turnIndex(s),history=[...list(s.history),{player,guess}];
  const hit=match(word,guess);
  const continuing=!hit&&history.length<s.tries*(s.names.length-1);
  const next={...s,history,rev:continuing?guessRev(now):randomId()};
  delete next.pending;
  if(continuing){
    next.turn=s.ids[turnIndex(next)];
    return next;
  }
  next.stage='result';
  next.answer=word.palavra;
  next.category=word.cat;
  next.used=[...list(s.used),word.palavra];
  next.winner=hit?player:-1;
  if(hit){
    next.scores=[...s.scores];
    next.scores[player]+=2;
    next.scores[ownerIndex(s)]++;
  }
  return next;
}
