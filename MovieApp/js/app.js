const API_KEY = "8c8e1a50-6322-4135-8875-5d40a5420d86";

const API_URL_POPULAR =
  "https://kinopoiskapiunofficial.tech/api/v2.2/films/top?type=TOP_100_POPULAR_FILMS";

const API_URL_SEARCH =
  "https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword=";

const API_URL_MOVIE_DETAILS =
  "https://kinopoiskapiunofficial.tech/api/v2.2/films/";

let currentPage = 1;
let totalPages = 20; // ограничение API
let lastUrl = "";

getMovies(`${API_URL_POPULAR}&page=1`);

async function getMovies(url) {
  lastUrl = url;

  const resp = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
    },
  });

  const data = await resp.json();
  showMovies(data);
  renderPagination();
}

function getClassByRate(vote) {
  if (vote >= 7) return "green";
  if (vote > 5) return "orange";
  return "red";
}

function showMovies(data) {
  const moviesEl = document.querySelector(".movies");
  moviesEl.innerHTML = "";

  data.films.forEach((movie) => {
    const movieEl = document.createElement("div");
    movieEl.classList.add("movie");

    movieEl.innerHTML = `
      <div class="movie__cover-inner">
        <img src="${movie.posterUrlPreview}" class="movie__cover" alt="${movie.nameRu}">
        <div class="movie__cover--darkened"></div>
      </div>
      <div class="movie__info">
        <div class="movie__title">${movie.nameRu}</div>
        <div class="movie__category">${movie.genres.map(g => g.genre).join(", ")}</div>
        ${
          movie.rating
            ? `<div class="movie__average movie__average--${getClassByRate(
                movie.rating
              )}">${movie.rating}</div>`
            : ""
        }
      </div>
    `;

    movieEl.addEventListener("click", () => openModal(movie.filmId));
    moviesEl.appendChild(movieEl);
  });
}

// ================= SEARCH =================
const form = document.querySelector("form");
const search = document.querySelector(".header__search");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (search.value) {
    currentPage = 1;
    getMovies(`${API_URL_SEARCH}${search.value}&page=1`);
    search.value = "";
  }
});

// ================= PAGINATION =================
const pagination = document.createElement("div");
pagination.className = "pagination";
document.querySelector(".page").appendChild(pagination);


function renderPagination() {
  pagination.innerHTML = "";

  const prevBtn = createButton("←", currentPage > 1, () => {
    currentPage--;
    loadPage();
  });
  pagination.appendChild(prevBtn);

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);

  for (let i = start; i <= end; i++) {
    const page = document.createElement("div");
    page.className = "pagination__page";
    if (i === currentPage) page.classList.add("pagination__page--active");
    page.textContent = i;

    page.addEventListener("click", () => {
      currentPage = i;
      loadPage();
    });

    pagination.appendChild(page);
  }

  const nextBtn = createButton("→", currentPage < totalPages, () => {
    currentPage++;
    loadPage();
  });
  pagination.appendChild(nextBtn);
}

function createButton(text, enabled, handler) {
  const btn = document.createElement("button");
  btn.className = "pagination__btn";
  btn.textContent = text;
  btn.disabled = !enabled;
  btn.addEventListener("click", handler);
  return btn;
}

function loadPage() {
  const moviesEl = document.querySelector(".movies");
  moviesEl.classList.add("fade");

  setTimeout(() => {
    const url = new URL(lastUrl);
    url.searchParams.set("page", currentPage);
    getMovies(url.toString());
    moviesEl.classList.remove("fade");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, 300);
}


// ================= MODAL =================
const modalEl = document.querySelector(".modal");

async function openModal(id) {
  const resp = await fetch(API_URL_MOVIE_DETAILS + id, {
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
    },
  });

  const movie = await resp.json();

  modalEl.classList.add("modal--show");
  document.body.classList.add("stop-scrolling");

  modalEl.innerHTML = `
    <div class="modal__card">
      <img class="modal__movie-backdrop" src="${movie.posterUrl}">
      <h2>${movie.nameRu} (${movie.year})</h2>
      <ul class="modal__movie-info">
        <li>Жанр: ${movie.genres.map(g => g.genre).join(", ")}</li>
        ${movie.filmLength ? `<li>Время: ${movie.filmLength} мин</li>` : ""}
        <li><a class="modal__movie-site" href="${movie.webUrl}" target="_blank">${movie.webUrl}</a></li>
        <li>${movie.description}</li>
      </ul>
      <button class="modal__button-close">Закрыть</button>
    </div>
  `;

  document
    .querySelector(".modal__button-close")
    .addEventListener("click", closeModal);
}

function closeModal() {
  modalEl.classList.remove("modal--show");
  document.body.classList.remove("stop-scrolling");
}

window.addEventListener("click", (e) => {
  if (e.target === modalEl) closeModal();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
window.scrollTo({
  top: 0,
  behavior: "smooth",
});
