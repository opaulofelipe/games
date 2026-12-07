"use strict";
// Para adicionar novos jogos, inclua outro objeto nesta lista.
const games = [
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
  }
];
const gamesGrid = document.getElementById("gamesGrid");
const searchInput = document.getElementById("searchInput");
const filtersWrap = document.getElementById("filters");
const resultsCount = document.getElementById("resultsCount");
const template = document.getElementById("gameCardTemplate");
let activeFilter = "todos";
let searchTerm = "";
function normalize(text) {
  return String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function createMetaPill(text) {
  const span = document.createElement("span");
  span.className = "meta-pill";
  span.textContent = text;
  return span;
}
function renderGames() {
  const filtered = games.filter(game => {
    const matchesFilter = activeFilter === "todos" || normalize(game.category) === normalize(activeFilter) || game.tags.some(tag => normalize(tag) === normalize(activeFilter));
    const haystack = normalize([game.name, game.category, game.description, ...game.tags].join(" "));
    return matchesFilter && haystack.includes(normalize(searchTerm));
  });
  gamesGrid.replaceChildren();
  resultsCount.textContent = `${filtered.length} jogo${filtered.length !== 1 ? "s" : ""}`;
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Nenhum jogo encontrado com esse filtro.";
    gamesGrid.appendChild(empty);
    return;
  }
  filtered.forEach(game => {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector(".game-card__badge").textContent = game.category;
    fragment.querySelector(".game-card__players").textContent = game.players;
    fragment.querySelector(".game-card__title").textContent = game.name;
    fragment.querySelector(".game-card__desc").textContent = game.description;
    const meta = fragment.querySelector(".game-card__meta");
    game.tags.forEach(tag => meta.appendChild(createMetaPill(tag)));
    const link = fragment.querySelector(".game-card__link");
    link.href = game.url;
    link.setAttribute("aria-label", `Jogar ${game.name} (abre em outra aba)`);
    gamesGrid.appendChild(fragment);
  });
}
filtersWrap.addEventListener("click", event => {
  const btn = event.target.closest(".filter");
  if (!btn) return;
  filtersWrap.querySelectorAll(".filter").forEach(filterBtn => {
    const selected = filterBtn === btn;
    filterBtn.classList.toggle("active", selected);
    filterBtn.setAttribute("aria-pressed", String(selected));
  });
  activeFilter = btn.dataset.filter;
  renderGames();
});
searchInput.addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderGames();
});
renderGames();
