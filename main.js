let allCharacters = [];
let filteredCharacters = [];
let currentPage = 1;
let itemsPerPage = 12;
let totalPages = 1;
// 'az' = ascending, 'za' = descending
let currentSort = "az";
let isSearching = false;

// DOM Elements
const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");
const charactersGrid = document.getElementById("charactersGrid");
const loadingSpinner = document.getElementById("loadingSpinner");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");
const sortToggle = document.getElementById("sortToggle");
const sortToggleLabel = document.getElementById("sortToggleLabel");
const characterModal = new bootstrap.Modal(
  document.getElementById("characterModal")
);

// Initialize the application
function initApp() {
  // Set current year in footer
  document.getElementById("currentYear").textContent = new Date().getFullYear();

  // Set up navigation
  setupNavigation();

  // Load characters
  loadCharacters();

  // Set up search and sort
  setupSearchAndSort();

  // Set up pagination
  setupPagination();
}

// Navigation
function setupNavigation() {
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      // Remove active class from all links
      navLinks.forEach((l) => l.classList.remove("active"));

      // Add active class to clicked link
      link.classList.add("active");

      // Get the page to show
      const pageId = link.getAttribute("data-page");

      // Hide all pages
      pages.forEach((page) => page.classList.remove("active"));

      // Show selected page
      document.getElementById(pageId).classList.add("active");

      if (pageId === "characters" && allCharacters.length === 0) {
        loadCharacters();
      }
    });
  });
}

// API Functions
async function loadCharacters() {
  try {
    loadingSpinner.style.display = "block";
    charactersGrid.innerHTML = "";

    const response = await fetch(
      `https://dragonball-api.com/api/characters?limit=1000`
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    allCharacters = data.items || [];

    allCharacters.sort((a, b) => a.name.localeCompare(b.name));
    currentSort = "az";
    filteredCharacters = [...allCharacters]; // Initialize filtered characters

    currentPage = 1;
    totalPages = Math.ceil(filteredCharacters.length / itemsPerPage) || 1;

    renderCurrentPage();

    updatePagination();

    loadingSpinner.style.display = "none";
  } catch (error) {
    console.error("Error loading characters:", error);
    charactersGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
        <h3>Error Loading Characters</h3>
        <p>Unable to load characters from the API. Please try again later.</p>
        <button class="btn glass-btn mt-3" onclick="loadCharacters()">
          <i class="fas fa-redo me-1"></i> Retry
        </button>
      </div>
    `;
    loadingSpinner.style.display = "none";
  }
}

function renderCurrentPage() {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pageCharacters = filteredCharacters.slice(startIndex, endIndex);
  displayCharacters(pageCharacters);
}

function displayCharacters(characters) {
  charactersGrid.innerHTML = "";

  if (characters.length === 0) {
    charactersGrid.innerHTML = `
      <div class="col-12 text-center py-5">
        <i class="fas fa-search fa-3x text-light mb-3"></i>
        <h3>No Characters Found</h3>
        <p>Try adjusting your search terms.</p>
      </div>
    `;
    return;
  }

  characters.forEach((character) => {
    const characterCard = createCharacterCard(character);
    charactersGrid.appendChild(characterCard);
  });
}

function createCharacterCard(character) {
  const col = document.createElement("div");
  col.className = "col-md-4 col-lg-3 mb-4";

  const card = document.createElement("div");
  card.className = "character-card glass-card h-100";
  card.innerHTML = `
    <div class="character-image" style="background-image: url('${
      character.image || getFallbackImage(character.name)
    }')"></div>
    <div class="p-3">
      <h4 class="character-name">${character.name}</h4>
      <div class="d-flex justify-content-between align-items-center">
        <span class="badge bg-warning text-dark">${
          character.race || "Unknown"
        }</span>
        <span class="text-light small">${character.affiliation || ""}</span>
      </div>
    </div>
  `;

  card.addEventListener("click", () => showCharacterModal(character));

  col.appendChild(card);
  return col;
}


function getFallbackImage(characterName) {

  const fallbackImages = {
    goku: "https://images.unsplash.com/photo-1618331835717-801e976710b2?q=80&w=2070",
    vegeta:
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=2070",
    frieza:
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?q=80&w=2070",
    gohan:
      "https://images.unsplash.com/photo-1618331833071-1c0c6ee3d19e?q=80&w=2070",
    piccolo: "https://wallpaperaccess.com/full/1912725.jpg",
    trunks: "https://wallpaperaccess.com/full/1912732.jpg",
    cell: "https://wallpaperaccess.com/full/1912741.jpg",
    buu: "https://wallpaperaccess.com/full/1912750.jpg",
  };

  const lowerName = characterName.toLowerCase();
  for (const key in fallbackImages) {
    if (lowerName.includes(key)) {
      return fallbackImages[key];
    }
  }

  return "https://images.unsplash.com/photo-1618331833071-1c0c6ee3d19e?q=80&w=2070";
}


function showCharacterModal(character) {

  document.getElementById("modalCharacterName").textContent = character.name;
  document.getElementById("modalCharacterGender").textContent =
    character.gender || "Unknown";
  document.getElementById("modalCharacterRace").textContent =
    character.race || "Unknown";
  document.getElementById("modalCharacterBirthDate").textContent =
    character.birthDate || "Unknown";
  document.getElementById("modalCharacterHeight").textContent = character.height
    ? `${character.height} cm`
    : "Unknown";
  document.getElementById("modalCharacterDescription").textContent =
    character.description || "No description available.";

  const modalImage = document.getElementById("modalCharacterImage");
  modalImage.style.backgroundImage = `url('${
    character.image || getFallbackImage(character.name)
  }')`;

  const transformationsContainer = document.querySelector(
    ".transformations-container"
  );
  transformationsContainer.innerHTML = "";

  if (character.transformations && character.transformations.length > 0) {
    character.transformations.forEach((transformation) => {
      const badge = document.createElement("span");
      badge.className = "transformation-badge";
      badge.textContent = transformation;
      transformationsContainer.appendChild(badge);
    });
  } else {
    document.getElementById("modalCharacterTransformations").style.display =
      "none";
  }

  characterModal.show();
}

function setupSearchAndSort() {

  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();

    if (searchTerm.length > 0) {
      isSearching = true;
      filteredCharacters = allCharacters.filter((character) =>
        character.name.toLowerCase().includes(searchTerm)
      );
      
      currentPage = 1;
      totalPages = Math.ceil(filteredCharacters.length / itemsPerPage) || 1;
      
      sortFilteredCharacters();
      
      renderCurrentPage();
      updatePagination();
      
      if (filteredCharacters.length <= itemsPerPage) {
        pagination.style.display = "none";
      } else {
        pagination.style.display = "flex";
      }
    } else {
      isSearching = false;
      filteredCharacters = [...allCharacters];
      currentPage = 1;
      totalPages = Math.ceil(filteredCharacters.length / itemsPerPage) || 1;
      
      sortFilteredCharacters();
      
      renderCurrentPage();
      updatePagination();
      pagination.style.display = "flex";
    }
  });

  if (sortToggle) {
    updateSortButtonUI();

    sortToggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();

      if (currentSort === "az") {
        currentSort = "za";
      } else {
        currentSort = "az";
      }

      sortFilteredCharacters();

      // Update UI
      updateSortButtonUI();

      currentPage = 1;
      renderCurrentPage();
      updatePagination();
    });
  }
}

function sortFilteredCharacters() {
  filteredCharacters.sort((a, b) => {
    if (currentSort === "az") {
      return a.name.localeCompare(b.name);
    } else {
      return b.name.localeCompare(a.name);
    }
  });
}

function updateSortButtonUI() {
  if (!sortToggle || !sortToggleLabel) {
    return;
  }

  const iconEl = sortToggle.querySelector("i");

  if (currentSort === "az") {

    if (iconEl) {
      iconEl.className = "fas fa-sort-alpha-down me-1";
    }
    sortToggleLabel.textContent = "A-Z";
    sortToggle.classList.remove("active");
  } else {

    if (iconEl) {
      iconEl.className = "fas fa-sort-alpha-up me-1";
    }
    sortToggleLabel.textContent = "Z-A";
    sortToggle.classList.add("active");
  }
}


function setupPagination() {
  updatePagination();
}

function updatePagination() {
  pagination.innerHTML = "";

  if (totalPages <= 1) return;


  const prevLi = document.createElement("li");
  prevLi.className = `page-item ${currentPage === 1 ? "disabled" : ""}`;
  prevLi.innerHTML = `
    <a class="page-link" href="#" aria-label="Previous">
      <span aria-hidden="true">&laquo;</span>
    </a>
  `;
  prevLi.addEventListener("click", (e) => {
    e.preventDefault();
    if (currentPage > 1) {
      currentPage -= 1;
      renderCurrentPage();
      updatePagination();
    }
  });
  pagination.appendChild(prevLi);


  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    const pageLi = document.createElement("li");
    pageLi.className = `page-item ${i === currentPage ? "active" : ""}`;
    pageLi.innerHTML = `<a class="page-link" href="#">${i}</a>`;

    pageLi.addEventListener("click", (e) => {
      e.preventDefault();
      if (i !== currentPage) {
        currentPage = i;
        renderCurrentPage();
        updatePagination();
      }
    });

    pagination.appendChild(pageLi);
  }


  const nextLi = document.createElement("li");
  nextLi.className = `page-item ${
    currentPage === totalPages ? "disabled" : ""
  }`;
  nextLi.innerHTML = `
    <a class="page-link" href="#" aria-label="Next">
      <span aria-hidden="true">&raquo;</span>
    </a>
  `;
  nextLi.addEventListener("click", (e) => {
    e.preventDefault();
    if (currentPage < totalPages) {
      currentPage += 1;
      renderCurrentPage();
      updatePagination();
    }
  });
  pagination.appendChild(nextLi);
}


if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}