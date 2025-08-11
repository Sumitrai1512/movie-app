import { fetchPopular, searchMovies } from "./api.js";
import { debounce } from "./debounce.js";
import { loadFavorites, saveFavorites, toggleFavorite } from "./favorites.js";

const state = {
  status: "idle",
  items: [],
  errorMessage: "",
  favorites: [],
  mode: "popular",
  lastQuery: "",
};

const el = {
  search: document.getElementById("search"),
  status: document.getElementById("status"),
  resultsTitle: document.getElementById("results-title"),
  results: document.getElementById("results"),
  favorites: document.getElementById("favorites"),
};

function setState(next) {
  Object.assign(state, next);
  render();
}

function render() {
  // Status text
  if (state.status === "loading") {
    el.status.textContent = "Loading...";
  } else if (state.status === "error") {
    el.status.textContent = state.errorMessage;
  } else if (state.status === "empty") {
    el.status.textContent = "No results found.";
  } else {
    el.status.textContent = "";
  }

  // Results list
  el.results.innerHTML = "";
  if (state.status === "success") {
    state.items.forEach((movie) => {
      const card = createMovieCard(movie);
      el.results.appendChild(card);
    });
  }

  // Favorites
  el.favorites.innerHTML = "";
  if (state.favorites.length === 0) {
    el.favorites.innerHTML = `<p>No favorites yet.</p>`;
  } else {
    state.favorites.forEach((movie) => {
      const favCard = createFavoriteCard(movie);
      el.favorites.appendChild(favCard);
    });
  }
}

function createMovieCard(movie) {
  const li = document.createElement("li");
  li.className = "movie-card";
  li.innerHTML = `
    <img src="${movie.poster}" alt="${movie.title}" />
    <span class="movie-title">${movie.title} (${movie.year})</span>
    <button>${isFavorite(movie) ? "Remove Favorite" : "Add to Favorite"}</button>
  `;
  li.querySelector("button").addEventListener("click", () => {
    const updated = toggleFavorite(movie, state.favorites);
    saveFavorites(updated);
    setState({ favorites: updated });
  });
  return li;
}

function createFavoriteCard(movie) {
  const li = document.createElement("li");
  li.className = "movie-card";
  li.innerHTML = `
    <img src="${movie.poster}" alt="${movie.title}" />
    <span class="movie-title">${movie.title} (${movie.year})</span>
    <button>&times;</button>
  `;
  li.querySelector("button").addEventListener("click", () => {
    const updated = state.favorites.filter((m) => m.id !== movie.id);
    saveFavorites(updated);
    setState({ favorites: updated });
  });
  return li;
}

function isFavorite(movie) {
  return state.favorites.some((m) => m.id === movie.id);
}

async function loadPopular() {
  setState({ status: "loading", items: [], errorMessage: "" });
  try {
    const items = await fetchPopular(20);
    setState({
      status: items.length ? "success" : "empty",
      items,
      mode: "popular",
    });
  } catch (err) {
    setState({ status: "error", errorMessage: err.message });
  }
}

const onSearch = debounce(async (e) => {
  const query = e.target.value.trim();
  if (!query) {
    el.resultsTitle.textContent = "Popular Movies";
    loadPopular();
    return;
  }
  setState({ status: "loading", items: [], errorMessage: "" });
  try {
    const items = await searchMovies(query, 20);
    setState({
      status: items.length ? "success" : "empty",
      items,
      mode: "search",
      lastQuery: query,
    });
    el.resultsTitle.textContent = `Results for: "${query}"`;
  } catch (err) {
    setState({ status: "error", errorMessage: err.message });
  }
}, 400);

// Init
function init() {
  state.favorites = loadFavorites();
  el.search.addEventListener("input", onSearch);
  loadPopular();
}

init();
