// ---------- Settings ----------
const API_KEY = "4a96fb84";

// Grab the elements we need from the page
const movieGrid = document.getElementById("movie-grid");
const sortSelect = document.getElementById("sort");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const subtitle = document.getElementById("subtitle");

// This will hold the 6 movies once we fetch them
let movies = [];

// ---------- Skeleton loading state ----------
// Shows 6 grey placeholder cards while we wait for the API to respond.
function showSkeletons() {
  movieGrid.innerHTML = ""; // clear anything that's there

  for (let i = 0; i < 6; i++) {
    const skeleton = document.createElement("div");
    skeleton.className = "skeleton";
    skeleton.innerHTML = `
      <div class="skeleton__image"></div>
      <div class="skeleton__body">
        <div class="skeleton__line"></div>
        <div class="skeleton__line skeleton__line--short"></div>
      </div>
    `;
    movieGrid.appendChild(skeleton);
  }
}

// ---------- Fetch movies from the API ----------
async function getMovies(searchTerm) {
  showSkeletons(); // show the loading state first
  subtitle.textContent = `Showing results for "${searchTerm}"`;

  // Build the URL using whatever the user searched for
  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${searchTerm}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    // The API sends back { Search: [...] } when it finds results
    if (data.Response === "True") {
      // Keep only the first 6 movies
      movies = data.Search.slice(0, 6);
      sortAndRender(); // sort using the current dropdown value, then show them
    } else {
      movies = [];
      showMessage("No movies found. Try a different search.");
    }
  } catch (error) {
    // This runs if the request fails (no internet, bad URL, etc.)
    showMessage("Something went wrong. Please try again.");
    console.error(error);
  }
}

// ---------- Sorting ----------
// Reads the dropdown, sorts the movies array, then re-renders.
function sortAndRender() {
  const value = sortSelect.value;

  if (value === "title-asc") {
    // A to Z
    movies.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (value === "title-desc") {
    // Z to A
    movies.sort((a, b) => b.Title.localeCompare(a.Title));
  } else if (value === "year-desc") {
    // Newest first (Year is text, so turn it into a number)
    movies.sort((a, b) => Number(b.Year) - Number(a.Year));
  } else if (value === "year-asc") {
    // Oldest first
    movies.sort((a, b) => Number(a.Year) - Number(b.Year));
  }

  renderMovies();
}

// ---------- Display the movie cards ----------
function renderMovies() {
  movieGrid.innerHTML = ""; // clear the skeletons / old cards

  movies.forEach((movie) => {
    // Some movies have no poster, so use a placeholder if needed
    const poster =
      movie.Poster && movie.Poster !== "N/A"
        ? movie.Poster
        : "https://via.placeholder.com/300x444?text=No+Image";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img class="card__image" src="${poster}" alt="${movie.Title} poster" />
      <div class="card__body">
        <h2 class="card__title">${movie.Title}</h2>
        <p class="card__year">${movie.Year}</p>
      </div>
    `;
    movieGrid.appendChild(card);
  });
}

// ---------- Helper to show a message in the grid ----------
function showMessage(text) {
  movieGrid.innerHTML = `<p class="message">${text}</p>`;
}

// ---------- Events ----------
// Re-sort whenever the dropdown changes
sortSelect.addEventListener("change", sortAndRender);

// Runs a search using whatever is typed in the box
function handleSearch() {
  const term = searchInput.value.trim();
  if (term === "") return; // ignore empty searches
  getMovies(term);
}

// Search when the button is clicked
searchButton.addEventListener("click", handleSearch);

// Also search when the user presses Enter in the input
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

// Start with a default search so the page isn't empty on load
getMovies("cool");
