const DATA_URL = "./data.json";

const STORAGE_RECORDS = "lokanthali-water-records";
const STORAGE_FAVOURITES = "lokanthali-water-favourites";

// HTML elements
const recordsGrid = document.querySelector("#records-grid");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-select");
const favouritesButton = document.querySelector("#show-favourites");
const form = document.querySelector("#record-form");
const formMessage = document.querySelector("#form-message");
const resultsMessage = document.querySelector("#results-message");

let records = [];
let favourites = [];
let showOnlyFavourites = false;

// Safely read localStorage
const readJSON = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Storage error:", error);
    return fallback;
  }
};

const saveRecords = () => {
  localStorage.setItem(STORAGE_RECORDS, JSON.stringify(records));
};

const saveFavourites = () => {
  localStorage.setItem(STORAGE_FAVOURITES, JSON.stringify(favourites));
};

// Convert duration into hours
const convertDuration = (value) => {
  if (typeof value === "number") return value;

  const text = String(value ?? "").toLowerCase();
  const number = parseFloat(text);

  if (!Number.isFinite(number)) return 0;

  if (text.includes("min")) return number / 60;

  return number;
};

// Support both CSV-style and JSON-style property names
const normalizeRecord = (record, index) => ({
  id: String(record.record_id ?? record.id ?? index + 1),
  area: record.area ?? "",
  ward: record.ward ?? 1,
  sourceType: record.source_type ?? record.sourceType ?? "",
  supplyDays: record.supply_days ?? record.supplyDays ?? "",
  supplyTime: record.supply_time ?? record.supplyTime ?? "",
  durationHours: convertDuration(record.duration_hours ?? record.durationHours),
  availability: record.availability ?? "",
  checkedDate: record.checked_date ?? record.checkedDate ?? "",
  sourceNote: record.source_note ?? record.sourceNote ?? "",
  notes: record.notes ?? "",
  price: record.price ?? "",
});

// Load records from data.json
const loadRecords = async () => {
  try {
    recordsGrid.innerHTML = "<p>Loading water records...</p>";

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Unable to load data.json");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("data.json must contain an array of records.");
    }

    const fileRecords = data.map(normalizeRecord);

    const savedRecords = readJSON(STORAGE_RECORDS, []).map(normalizeRecord);

    records = [
      ...fileRecords,
      ...savedRecords.filter(
        (saved) => !fileRecords.some((file) => file.id === saved.id),
      ),
    ];

    favourites = readJSON(STORAGE_FAVOURITES, []);

    renderRecords();
  } catch (error) {
    recordsGrid.innerHTML = "";

    resultsMessage.textContent =
      "Unable to load water records. Please check data.json and run the website using Live Server.";

    console.error("Loading error:", error);
  }
};

// Escape HTML to protect displayed content
const escapeHTML = (value) => {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );
};

// Get records after search and filtering
const getVisibleRecords = () => {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  return records
    .filter((record) => {
      const searchableText = [
        record.area,
        record.sourceType,
        record.supplyDays,
        record.supplyTime,
        record.availability,
        record.sourceNote,
        record.notes,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(searchText);

      const matchesCategory =
        selectedCategory === "all" || record.sourceType === selectedCategory;

      const matchesFavourite =
        !showOnlyFavourites || favourites.includes(record.id);

      return matchesSearch && matchesCategory && matchesFavourite;
    })
    .sort((a, b) => {
      if (sortSelect.value === "low-high") {
        return a.durationHours - b.durationHours;
      }

      return b.durationHours - a.durationHours;
    });
};

// Update dashboard statistics
const updateSummary = (visibleRecords) => {
  const total = visibleRecords.length;

  const average = total
    ? visibleRecords.reduce((sum, record) => sum + record.durationHours, 0) /
      total
    : 0;

  const regular = visibleRecords.filter(
    (record) => String(record.availability).toLowerCase() === "regular",
  ).length;

  document.querySelector("#record-count").textContent = total;

  document.querySelector("#average-duration").textContent = total
    ? average.toFixed(2)
    : "—";

  document.querySelector("#regular-count").textContent = regular;
};

// Create individual record cards
const createRecordCard = (record) => {
  const article = document.createElement("article");

  article.className = "record-card";
  article.dataset.id = record.id;

  const isFavourite = favourites.includes(record.id);

  const statusClass = String(record.availability)
    .toLowerCase()
    .replace(/\s+/g, "-");

  article.innerHTML = `
        <div class="record-top">
            <div>
                <h3>${escapeHTML(record.area)}</h3>
                <p class="record-meta">
                    ${escapeHTML(record.sourceType)}
                    · Ward ${escapeHTML(record.ward)}
                </p>
            </div>

            <span class="status ${escapeHTML(statusClass)}">
                ${escapeHTML(record.availability)}
            </span>
        </div>

        <div class="record-details">

            <div class="detail">
                <span>Supply days</span>
                <strong>${escapeHTML(record.supplyDays)}</strong>
            </div>

            <div class="detail">
                <span>Usual time</span>
                <strong>${escapeHTML(record.supplyTime || "Not recorded")}</strong>
            </div>

            <div class="detail">
                <span>Duration</span>
                <strong>${record.durationHours} hours</strong>
            </div>

            <div class="detail">
                <span>Checked date</span>
                <strong>${escapeHTML(record.checkedDate)}</strong>
            </div>

        </div>

        ${
          record.price
            ? `
            <p class="record-meta">
                Price: ${escapeHTML(record.price)}
            </p>
        `
            : ""
        }

        <p class="record-meta">
            Source: ${escapeHTML(record.sourceNote)}
        </p>

        ${
          record.notes
            ? `
            <p>${escapeHTML(record.notes)}</p>
        `
            : ""
        }

        <div class="card-actions">
            <span class="record-meta">Community record</span>

            <button
                class="favourite-button"
                type="button"
                data-action="favourite"
                aria-pressed="${isFavourite}"
            >
                ${isFavourite ? "★ Saved" : "☆ Save"}
            </button>
        </div>
    `;

  return article;
};

// Display all matching records
const renderRecords = () => {
  const visibleRecords = getVisibleRecords();

  recordsGrid.replaceChildren(...visibleRecords.map(createRecordCard));

  updateSummary(visibleRecords);

  if (visibleRecords.length === 0) {
    resultsMessage.textContent =
      records.length === 0
        ? "No water records available."
        : "No matching records found. Try another search.";
  } else {
    resultsMessage.textContent = `Showing ${visibleRecords.length} of ${records.length} records.`;
  }
};

// Form validation
const validateForm = (data) => {
  let valid = true;

  const rules = {
    area: data.area.trim() !== "",
    sourceType: data.sourceType !== "",
    supplyDays: data.supplyDays.trim() !== "",
    durationHours:
      data.durationHours !== "" &&
      Number(data.durationHours) >= 0 &&
      Number(data.durationHours) <= 24,
    availability: data.availability !== "",
    checkedDate: data.checkedDate !== "",
    sourceNote: data.sourceNote.trim() !== "",
  };

  Object.entries(rules).forEach(([field, isValid]) => {
    const error = document.querySelector(`#${field}-error`);
    const input = form.elements[field];

    if (!isValid) {
      valid = false;
    }

    if (error) {
      error.textContent = isValid ? "" : "Please enter a valid value.";
    }

    if (input) {
      input.classList.toggle("input-error", !isValid);
    }
  });

  return valid;
};

// Add new water record
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    area: form.elements.area.value,
    ward: form.elements.ward?.value || 1,
    sourceType: form.elements.sourceType.value,
    supplyDays: form.elements.supplyDays.value,
    supplyTime: form.elements.supplyTime.value,
    durationHours: form.elements.durationHours.value,
    availability: form.elements.availability.value,
    checkedDate: form.elements["checked-date"].value,
    sourceNote: form.elements["source-note"].value,
    notes: form.elements.notes.value,
  };

  if (!validateForm(data)) {
    formMessage.textContent = "Please correct the highlighted fields.";

    formMessage.className = "form-message failure";
    return;
  }

  const newRecord = {
    id: `local-${Date.now()}`,
    ...data,
    durationHours: Number(data.durationHours),
  };

  records.push(newRecord);
  saveRecords();

  form.reset();

  formMessage.textContent = "Your water record has been added successfully!";

  formMessage.className = "form-message success";

  renderRecords();
});

// Search and filter events
searchInput.addEventListener("input", renderRecords);

categoryFilter.addEventListener("change", renderRecords);

sortSelect.addEventListener("change", renderRecords);

// Favourite filter
favouritesButton.addEventListener("click", () => {
  showOnlyFavourites = !showOnlyFavourites;

  favouritesButton.setAttribute("aria-pressed", String(showOnlyFavourites));

  favouritesButton.textContent = showOnlyFavourites
    ? "★ Show all records"
    : "★ Show favourites";

  renderRecords();
});

// Favourite button event delegation
recordsGrid.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="favourite"]');

  if (!button) return;

  const card = button.closest(".record-card");
  const recordId = card.dataset.id;

  favourites = favourites.includes(recordId)
    ? favourites.filter((id) => id !== recordId)
    : [...favourites, recordId];

  saveFavourites();
  renderRecords();
});

// Start application
loadRecords();
