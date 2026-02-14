// app.js — CSCI 571 SPA (TheMealDB)

// Endpoints (2.4)
const API_SEARCH = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const API_LOOKUP = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

// DOM
const viewSearch = document.getElementById("view-search");
const viewDetail = document.getElementById("view-detail");

const form = document.getElementById("search-form");
const keywordInput = document.getElementById("keyword");

const errorEl = document.getElementById("error");
const statusEl = document.getElementById("status");

const resultsEl = document.getElementById("results");
const noResultsEl = document.getElementById("no-results");

const backBtn = document.getElementById("back-btn");
const detailEl = document.getElementById("detail");

// State (so Back to Results keeps previous results)
let lastQuery = "";
let lastMeals = []; // array of meals from the most recent search

// ---------- UI helpers ----------
function setError(msg = "") {
  errorEl.textContent = msg;
}

function setStatus(msg = "") {
  statusEl.textContent = msg;
}

function clearResultsUI() {
  resultsEl.innerHTML = "";
  noResultsEl.textContent = "";
}

function showSearchView() {
  viewDetail.classList.add("hidden");
  viewSearch.classList.remove("hidden");
}

function showDetailView() {
  viewSearch.classList.add("hidden");
  viewDetail.classList.remove("hidden");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------- API helpers ----------
async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

// Ingredients + measurements (strIngredient1-20 + strMeasure1-20)
function buildIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = (meal[`strIngredient${i}`] || "").trim();
    const meas = (meal[`strMeasure${i}`] || "").trim();
    if (ing) list.push(meas ? `${meas} ${ing}` : ing);
  }
  return list;
}

// ---------- Renderers ----------
function renderCards(meals) {
  resultsEl.innerHTML = "";

  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.className = "card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View details for ${meal.strMeal}`);

    card.innerHTML = `
      <img
        class="thumb"
        src="${escapeHtml(meal.strMealThumb)}"
        alt="${escapeHtml(meal.strMeal)}"
      />
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(meal.strMeal)}</h3>
        <span class="badge">${escapeHtml(meal.strCategory || "Unknown category")}</span>
      </div>
    `;

    const open = () => openMealDetail(meal.idMeal);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") open();
    });

    resultsEl.appendChild(card);
  });
}

function renderDetail(meal) {
  const ingredients = buildIngredients(meal);

  const youtube = (meal.strYoutube || "").trim();
  const youtubeHtml = youtube
    ? `<a href="${escapeHtml(youtube)}" target="_blank" rel="noreferrer">Watch on YouTube</a>`
    : `<span class="muted">🚫🎥 (no video)</span>`;

  detailEl.innerHTML = `
    <img
      class="detail-hero"
      src="${escapeHtml(meal.strMealThumb)}"
      alt="${escapeHtml(meal.strMeal)}"
    />
    <div class="detail-body">
      <h2>${escapeHtml(meal.strMeal)}</h2>

      <div class="detail-meta">
        <span class="badge">Category: ${escapeHtml(meal.strCategory || "N/A")}</span>
        <span class="badge">Area: ${escapeHtml(meal.strArea || "N/A")}</span>
      </div>

      <div class="columns">
        <section class="box">
          <h3>Ingredients</h3>
          <ul>
            ${ingredients.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}
          </ul>
        </section>

        <section class="box">
          <h3>YouTube</h3>
          ${youtubeHtml}
        </section>
      </div>

      <section class="box" style="margin-top: 16px;">
        <h3>Instructions</h3>
        <p style="white-space: pre-line; margin: 0;">
          ${escapeHtml(meal.strInstructions || "")}
        </p>
      </section>
    </div>
  `;
}

// ---------- Actions ----------
async function searchMeals(query) {
  setError("");
  setStatus("Searching...");
  clearResultsUI();

  try {
    const url = API_SEARCH + encodeURIComponent(query);
    const data = await fetchJson(url);

    // TheMealDB returns { meals: null } when no matches
    const meals = data.meals || [];

    lastQuery = query;
    lastMeals = meals;

    setStatus("");

    if (meals.length === 0) {
      noResultsEl.textContent = "No recipes found. Try a different search term.  🙏";
      return;
    }

    renderCards(meals);
  } catch (err) {
    console.error(err);
    setStatus("");
    setError("Something went wrong while searching. Please try again.");
  }
}

async function openMealDetail(mealId) {
  setError("");
  setStatus("⏳ (loading / waiting)");

  try {
    const url = API_LOOKUP + encodeURIComponent(mealId);
    const data = await fetchJson(url);

    const meal = data.meals?.[0];
    setStatus("");

    if (!meal) {
      setError("Recipe details not found.");
      return;
    }

    renderDetail(meal);
    showDetailView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    console.error(err);
    setStatus("");
    setError("Something went wrong while loading the recipe details.");
  }
}

// ---------- Events ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const query = (keywordInput.value || "").trim();

  // Validation (2.1)
  if (!query) {
    setError("Please enter a meal name (required).");
    keywordInput.focus();
    return;
  }

  searchMeals(query);
});

// Back to Results (2.3) — do not lose previous results
backBtn.addEventListener("click", () => {
  showSearchView();
  setError("");
  setStatus("");

  keywordInput.value = lastQuery;

  clearResultsUI();
  if (lastMeals.length > 0) {
    renderCards(lastMeals);
  } else if (lastQuery) {
    noResultsEl.textContent = "No recipes found. Try a different search term.";
  }
});

// Nice UX: clear error on typing
keywordInput.addEventListener("input", () => {
  if (errorEl.textContent) setError("");
});

// Initial focus
keywordInput.focus();
