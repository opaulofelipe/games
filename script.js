"use strict";
const games = [
  {
    name: "GeoGame",
    category: "Geografia",
    players: "1–6 jogadores",
    tags: ["geografia", "localização", "globo", "multiplayer local"],
    description: "Descubra lugares do mundo pelas pistas e marque sua localização no globo.",
    url: "./geogame/"
  },
  {
    name: "Onde no Rio?",
    category: "Geografia",
    players: "1 jogador",
    tags: ["geografia", "rio de janeiro", "street view", "localização"],
    description: "Explore imagens em 360° e descubra em que lugar da cidade você está.",
    url: "./riodejaneiro/"
  },
  {
    name: "Imaginando",
    category: "Criatividade",
    players: "Local ou online",
    tags: ["criatividade", "dicas", "palavras", "multiplayer"],
    description: "Escolha até cinco símbolos como pistas e desafie os outros a descobrir a palavra.",
    url: "./imaginando/"
  },

  {
    name: "CinemaBattle",
    category: "Quiz",
    players: "Solo ou 2–6 online",
    tags: ["quiz", "cinema", "online"],
    description: "Adivinhe o filme por sinopse, gêneros, palavras-chave, ano e diretor.",
    url: "https://opaulofelipe.github.io/CinemaBattle/"
  },
  {
    name: "Lexi",
    category: "Idiomas",
    players: "1 jogador",
    tags: ["idiomas", "quiz", "vocabulário"],
    description: "Quiz de vocabulário com palavras em diversos idiomas e respostas em português.",
    url: "https://opaulofelipe.github.io/lexigame/"
  },
  {
    name: "Ordene",
    category: "Lógica",
    players: "1–6 jogadores",
    tags: ["lógica", "desafios", "ordenação"],
    description: "Organize opções na ordem correta conforme o desafio sorteado.",
    url: "https://opaulofelipe.github.io/ordene/"
  },
  {
    name: "Cara a Cara",
    category: "História",
    players: "2 jogadores",
    tags: ["história", "dedução", "local"],
    description: "Descubra a personalidade histórica oculta eliminando as cartas do tabuleiro.",
    url: "https://opaulofelipe.github.io/caracara/"
  },
  {
    name: "Ciências Humanas",
    category: "História",
    players: "Jogo de dicas",
    tags: ["história", "dicas", "conhecimento"],
    description: "Jogo de dicas voltado para conteúdos de humanas e temas históricos.",
    url: "https://opaulofelipe.github.io/cienciashumanas/"
  },
  {
    name: "Cara a Cara — Ilustrado",
    category: "Lógica",
    players: "2 jogadores · Online",
    tags: ["lógica", "dedução", "personagens", "ilustrado", "quemvecara", "online", "local"],
    description: "Descubra o personagem ilustrado do adversário eliminando as cartas.",
    url: "https://opaulofelipe.github.io/quemvecara/"
  }
];

const coverFiles = ["geogame.svg","riodejaneiro.svg","imaginando.svg","cinema.svg","lexi.svg","ordene.svg","cara.svg","humanas.svg","quemvecara.svg"];
const grid=document.getElementById("gamesGrid");
const search=document.getElementById("searchInput");
const filters=document.getElementById("filters");
const count=document.getElementById("resultsCount");
const template=document.getElementById("gameCardTemplate");
let active="todos";
const normalize=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const copy={
 "GeoGame":"Descubra lugares e histórias pelo globo.",
 "Onde no Rio?":"Explore a cidade e acerte o local.",
 "Imaginando":"Transforme símbolos em pistas para descobrir palavras.",
 "CinemaBattle":"Descubra o filme através das pistas.",
 "Lexi":"Acerte palavras de diferentes idiomas.",
 "Ordene":"Organize os itens na sequência certa.",
 "Cara a Cara":"Descubra a personalidade misteriosa.",
 "Ciências Humanas":"Desvende temas históricos pelas dicas.",
 "Cara a Cara — Ilustrado":"Descubra o personagem misterioso."
};
function setFilter(value){
 active=value;
 for(const b of filters.querySelectorAll("button")){
  const selected=b.dataset.filter===value;
  b.classList.toggle("active",selected);
  b.setAttribute("aria-pressed",String(selected));
 }
}
function render(){
 const term=normalize(search.value.trim());
 const selected=games.map((game,index)=>({game,index})).filter(({game})=>{
  const match=active==="todos"||normalize(game.category)===normalize(active)||game.tags.some(t=>normalize(t)===normalize(active));
  return match&&normalize([game.name,game.category,game.description,...game.tags].join(" ")).includes(term);
 });
 count.textContent=selected.length+" "+(selected.length===1?"jogo":"jogos");
 grid.replaceChildren();
 if(!selected.length){
  const empty=document.createElement("div");empty.className="empty-state";
  const p=document.createElement("p");p.textContent="Nenhum jogo encontrado.";
  const button=document.createElement("button");button.type="button";button.textContent="Mostrar todos";
  button.addEventListener("click",()=>{search.value="";setFilter("todos");render();search.focus()});
  empty.append(p,button);grid.append(empty);return;
 }
 for(const {game,index} of selected){
  const fragment=template.content.cloneNode(true);
  const link=fragment.querySelector("a");link.href=game.url;link.setAttribute("aria-label","Jogar "+game.name+" (abre em outra aba)");
  const img=fragment.querySelector("img");img.src="./covers/"+coverFiles[index];
  fragment.querySelector(".cover-index").textContent=String(index+1).padStart(2,"0");
  fragment.querySelector(".game-card__badge").textContent=game.category;
  fragment.querySelector(".game-card__title").textContent=game.name;
  fragment.querySelector(".game-card__desc").textContent=copy[game.name]||game.description;
  fragment.querySelector(".game-card__players").textContent=game.players;
  grid.append(fragment);
 }
}
filters.addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(b){setFilter(b.dataset.filter);render()}});
search.addEventListener("input",render);
render();
