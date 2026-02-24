const searchForm = document.getElementById("searchForm");
const recipeGrid = document.querySelector(".recipes-grid");
const showMoreBtn = document.getElementById("showMoreBtn");
const searchInput = document.getElementById("searchInput");

function getImage(src) {
  return (
    src ||
    "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
  );
}

function createRecipeCard(img, title, cuisin, rating, tags, index) {
  return `
    <div class="recipes-card" data-index="${index}">
      <img src="${getImage(img)}" alt="${title} image" />
      <div class="card-info">
        <h3 class="title">${title}</h3>
        <p class="cuisin">${cuisin}</p>
        <div class="rating">
          <span class="rating-star">★</span>
          <span>${rating}</span>
        </div>
        <p class="tags">${tags.join(", ")}</p>
      </div>
    </div>
  `;
}

// Variabel global
let allRecipes = [];
let filteredRecipes = [];
let currentIndex = 0;
const recipesPerLoad = 16;

// Fungsi shuffle array
function shuffleArray(array) {
  return array.sort(() => Math.random() - 0.5);
}

// Fungsi load resep default
async function loadDefaultRecipes() {
  if (showMoreBtn) showMoreBtn.style.display = "none";
  recipeGrid.innerHTML = "<p>Loading recipes...</p>";

  try {
    const res = await fetch("https://dummyjson.com/recipes?limit=194");
    const data = await res.json();

    allRecipes = shuffleArray(data.recipes); // acak
    filteredRecipes = [...allRecipes];
    populateCuisineFilter(allRecipes);
    console.log(allRecipes);

    recipeGrid.innerHTML = "";
    currentIndex = 0;
    showMoreRecipes();
  } catch (err) {
    console.error(err);
    recipeGrid.innerHTML = "<p>Failed to load recipes.</p>";
  }
}

function showMoreRecipes() {
  const source = filteredRecipes.length ? filteredRecipes : allRecipes;
  const slice = source.slice(currentIndex, currentIndex + recipesPerLoad);

  let cards = "";
  slice.forEach((item, i) => {
    cards += createRecipeCard(
      item.image,
      item.name,
      item.cuisine,
      item.rating,
      item.tags || [],
      currentIndex + i
    );
  });

  recipeGrid.innerHTML += cards;
  currentIndex += recipesPerLoad;

  showMoreBtn.style.display = currentIndex >= source.length ? "none" : "block";
}

// Event DOM
window.addEventListener("DOMContentLoaded", () => {
  loadDefaultRecipes();

  if (showMoreBtn) {
    showMoreBtn.addEventListener("click", showMoreRecipes);
  }
});

// SEARCH
// Debounce
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// Search Recipes
async function searchRecipes(keyword) {
  if (!keyword) {
    loadDefaultRecipes();
    return;
  }

  try {
    const res = await fetch(
      `https://dummyjson.com/recipes/search?q=${encodeURIComponent(keyword)}`
    );
    const data = await res.json();
    handleSearchResult(data.recipes || []);
  } catch (err) {
    console.log(err);
  }
}

// Debounce search input
const debounceSearch = debounce((e) => {
  const keyword = e.target.value.trim();
  searchRecipes(keyword);
}, 500);

// Event input
searchInput.addEventListener("input", debounceSearch);

// Handle search results
function handleSearchResult(recipes) {
  if (recipes.length === 0) {
    recipeGrid.innerHTML = "<p>Resep tidak ditemukan</p>";
    showMoreBtn.style.display = "none";
    return;
  }

  filteredRecipes = recipes;
  recipeGrid.innerHTML = "";
  currentIndex = 0;

  showMoreRecipes();
}

// FILTER

function populateCuisineFilter(recipes) {
  const cuisineSelect = document.getElementById("cuisineFilter");
  if (!cuisineSelect) return;

  const cuisines = [...new Set(recipes.map((r) => r.cuisine))].sort();

  cuisines.forEach((cuisine) => {
    const option = document.createElement("option");
    option.value = cuisine;
    option.textContent = cuisine;
    cuisineSelect.appendChild(option);
  });
}

const cuisineFilter = document.getElementById("cuisineFilter");
const ratingFilter = document.getElementById("ratingFilter");

if (cuisineFilter && ratingFilter) {
  cuisineFilter.addEventListener("change", applyFilters);
  ratingFilter.addEventListener("change", applyFilters);
}

function applyFilters() {
  const selectedCuisine = cuisineFilter.value;
  const selectedRating = ratingFilter.value;

  filteredRecipes = allRecipes.filter((recipe) => {
    const matchCuisine =
      selectedCuisine === "all" || recipe.cuisine === selectedCuisine;

    const matchRating =
      selectedRating === "all" || recipe.rating >= Number(selectedRating);

    return matchCuisine && matchRating;
  });

  recipeGrid.innerHTML = "";
  currentIndex = 0;
  showMoreRecipes();
}

// MODAL JAVASCRIPT
const modal = document.getElementById("recipeModal");
const closeModal = document.getElementById("closeModal");

recipeGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".recipes-card");
  if (!card) return;

  const index = card.dataset.index;
  const source = filteredRecipes.length ? filteredRecipes : allRecipes;
  const recipe = source[index];

  openModal(recipe);
});

function openModal(recipe) {
  document.getElementById("modalImage").src = getImage(recipe.image);
  document.getElementById("modalTitle").textContent = recipe.name;
  document.getElementById("modalCuisine").textContent = recipe.cuisine;
  document.getElementById("modalRating").textContent = recipe.rating;
  document.getElementById("modalTags").textContent =
    recipe.tags?.join(", ") || "-";

  const ingredientsEl = document.getElementById("modalIngredients");
  ingredientsEl.innerHTML = "";
  recipe.ingredients.forEach((item) => {
    ingredientsEl.innerHTML += `<li>${item}</li>`;
  });

  const instructionsEl = document.getElementById("modalInstructions");
  instructionsEl.innerHTML = "";
  recipe.instructions.forEach((step) => {
    instructionsEl.innerHTML += `<li>${step}</li>`;
  });

  modal.classList.add("active");
}

closeModal.addEventListener("click", () => {
  modal.classList.remove("active");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.remove("active");
  }
});
