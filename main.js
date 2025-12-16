const API_URL = "https://dragonball-api.com/api/characters";

const gallery = document.getElementById("gallery");
const loadMoreBtn = document.getElementById("loadMore");

const loader = document.getElementById("topLoader");
const loaderBar = loader.querySelector(".progress-bar");

let currentPage = 1;
const limit = 10;

/* =========================
   LOADING BAR FUNCTIONS
========================= */

function startLoading() {
  loader.style.display = "block";
  loaderBar.style.width = "0%";

  setTimeout(() => {
    loaderBar.style.width = "70%";
  }, 100);
}

function finishLoading() {
  loaderBar.style.width = "100%";

  setTimeout(() => {
    loader.style.display = "none";
    loaderBar.style.width = "0%";
  }, 300);
}

/* =========================
   LOAD CHARACTERS
========================= */

async function loadCharacters() {
  try {
    startLoading();

    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";

    const response = await fetch(
      `${API_URL}?page=${currentPage}&limit=${limit}`
    );
    const data = await response.json();

    const characters = data.items;

    characters.forEach(character => {
      const col = document.createElement("div");
      col.className = "col-lg-3 col-md-4 col-sm-6";

      col.innerHTML = `
        <div class="card h-100 shadow-sm bg-secondary text-light border-0">
          <img
            src="${character.image}"
            onerror="this.src='https://via.placeholder.com/300x400?text=No+Image'"
            class="card-img-top"
            alt="${character.name}"
            style="height:260px; object-fit:cover;"
          >
          <div class="card-body text-center">
            <h5 class="card-title mb-1">${character.name}</h5>
            <p class="card-text small opacity-75">
              ${character.race || "Unknown"} • ${character.affiliation || "—"}
            </p>
          </div>
        </div>
      `;

      gallery.appendChild(col);
    });

    finishLoading();

    if (data.links.next) {
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = "Load More";
    } else {
      loadMoreBtn.disabled = true;
      loadMoreBtn.textContent = "No more characters";
    }

  } catch (error) {
    console.error(error);
    finishLoading();
    loadMoreBtn.textContent = "Error loading data";
  }
}

/* =========================
   EVENTS
========================= */

loadMoreBtn.addEventListener("click", () => {
  currentPage++;
  loadCharacters();
});

// INITIAL LOAD
loadCharacters();
