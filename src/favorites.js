const KEY = "movie_favorites";

export function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveFavorites(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function toggleFavorite(movie, current) {
  const exists = current.some((m) => m.id === movie.id);
  if (exists) {
    return current.filter((m) => m.id !== movie.id);
  }
  return [...current, movie];
}
