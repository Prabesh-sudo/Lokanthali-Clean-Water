"use strict";

// ==========================================
// 1. CONFIGURATION
// ==========================================

const DATA_URL = "./data.json";

const STORAGE_RECORDS = "lokanthali-water-records";
const STORAGE_FAVOURITES = "lokanthali-water-favourites";

// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const recordsGrid = document.querySelector("#records-grid");
const resultsMessage = document.querySelector("#results-message");

const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-select");

const favouritesButton = document.querySelector("#show-favourites");

const form = document.querySelector("#record-form");
const formMessage = document.querySelector("#form-message");

const recordCount = document.querySelector("#record-count");
const averageDuration = document.querySelector("#average-duration");
const regularCount = document.querySelector("#regular-count");

// Check required HTML elements
if (
  !recordsGrid ||
  !resultsMessage ||
  !searchInput ||
  !categoryFilter ||
  !sortSelect ||
  !favouritesButton ||
  !form
) {
  throw new Error("Required HTML elements are missing. Check index.html.");
}

// ==========================================
// 3. APPLICATION DATA
// ==========================================

let records = [];
let favourites = [];
let showOnlyFavourites = false;

// ==========================================
// 4. LOCAL STORAGE FUNCTIONS
// ==========================================

const readJSON = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    return parsed ?? fallback;
  } catch (error) {
    console.error("Storage reading error:", error);
    return fallback;
  }
};

const saveRecords = () => {
  try {
    localStorage.setItem(
      STORAGE_RECORDS,
      JSON.stringify(records.filter((record) => record.isLocal)),
    );
  } catch (error) {
    console.error("Could not save records:", error);
  }
};

const saveFavourites = () => {
  try {
    localStorage.setItem(STORAGE_FAVOURITES, JSON.stringify(favourites));
  } catch (error) {
    console.error("Could not save favourites:", error);
  }
};

// ==========================================
// 5. DATA NORMALIZATION
// ==========================================

// Convert duration into hours.
// Invalid or unknown durations remain null.

const convertDuration = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 && value <= 24 ? value : null;
  }

  const text = String(value).trim().toLowerCase();

  const match = text.match(/(\d+(?:\.\d+)?)/);

  if (!match) return null;

  const number = Number(match[1]);

  if (text.includes("min")) {
    return number / 60;
  }

  if (text.includes("hour") || text.includes("hr")) {
    return number <= 24 ? number : null;
  }

  return number <= 24 ? number : null;
};

// Convert different source names into comparable values.

const normalizeSource = (value) => {
  if (Array.isArray(value)) {
    return value.map(normalizeSource).join(", ");
  }

  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
};

// Convert database/CSV field names into one consistent structure.

const normalizeRecord = (record, index) => {
  if (!record || typeof record !== "object") {
    throw new Error(`Invalid record at position ${index + 1}`);
  }

  return {
    id: String(record.record_id ?? record.id ?? index + 1),

    area: String(record.area ?? "").trim(),

    ward: record.ward ?? 1,

    sourceType: normalizeSource(record.source_type ?? record.sourceType),

    supplyDays: String(record.supply_days ?? record.supplyDays ?? ""),

    supplyTime: String(record.supply_time ?? record.supplyTime ?? ""),

    durationHours: convertDuration(
      record.duration_hours ?? record.durationHours,
    ),

    availability: String(record.availability ?? "").trim(),

    checkedDate: String(record.checked_date ?? record.checkedDate ?? ""),

    sourceNote: String(record.source_note ?? record.sourceNote ?? ""),

    notes: String(record.notes ?? ""),

    price: String(record.price ?? ""),

    isLocal: Boolean(record.isLocal),
  };
};

// ==========================================
// 6. LOAD RECORDS FROM JSON
// ==========================================

const loadRecords = async () => {
  try {
    recordsGrid.innerHTML = "<p>Loading water records...</p>";

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(
        `Could not load data.json. HTTP status: ${response.status}`,
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("data.json must contain a JSON array.");
    }

    const fileRecords = data.map(normalizeRecord);

    const savedRecords = readJSON(STORAGE_RECORDS, []);

    if (!Array.isArray(savedRecords)) {
      throw new Error("Saved browser records are invalid.");
    }

    const localRecords = savedRecords.map(normalizeRecord);

    // Keep JSON records and locally added records separate.
    const fileIds = new Set(fileRecords.map((record) => record.id));

    records = [
      ...fileRecords,
      ...localRecords.filter((record) => !fileIds.has(record.id)),
    ];

    const savedFavourites = readJSON(STORAGE_FAVOURITES, []);

    favourites = Array.isArray(savedFavourites)
      ? savedFavourites.map(String)
      : [];

    renderRecords();
  } catch (error) {
    console.error("Data loading failed:", error);

    recordsGrid.replaceChildren();

    resultsMessage.textContent =
      "Unable to load records. Check data.json, its JSON format and your website connection.";
  }
};

// ==========================================
// 7. SAFE HTML DISPLAY
// ==========================================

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

// ==========================================
// 8. SEARCH, FILTER AND SORT
// ==========================================

const getVisibleRecords = () => {
  const searchText = searchInput.value.trim().toLowerCase();

  const selectedCategory = categoryFilter.value.toLowerCase();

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

      const sources = record.sourceType
        .split(",")
        .map((source) => source.trim().toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || sources.includes(selectedCategory);

      const matchesFavourite =
        !showOnlyFavourites || favourites.includes(record.id);

      return matchesSearch && matchesCategory && matchesFavourite;
    })

    .sort((a, b) => {
      const first = a.durationHours;
      const second = b.durationHours;

      // Unknown durations appear after numeric durations.
      if (first === null) return 1;
      if (second === null) return -1;

      return sortSelect.value === "low-high" ? first - second : second - first;
    });
};

// ==========================================
// 9. UPDATE SUMMARY STATISTICS
// ==========================================

const updateSummary = (visibleRecords) => {
  const total = visibleRecords.length;

  const validDurations = visibleRecords.filter(
    (record) => record.durationHours !== null,
  );

  const totalDuration = validDurations.reduce(
    (sum, record) => sum + record.durationHours,
    0,
  );

  const average = validDurations.length
    ? totalDuration / validDurations.length
    : null;

  const regular = visibleRecords.filter(
    (record) => record.availability.toLowerCase() === "regular",
  ).length;

  recordCount.textContent = total;

  averageDuration.textContent = average === null ? "—" : average.toFixed(2);

  regularCount.textContent = regular;
};

// ==========================================
// 10. CREATE INDIVIDUAL RECORD CARDS
// ==========================================

const createRecordCard = (record) => {
  const article = document.createElement("article");

  article.className = "record-card";

  article.dataset.id = record.id;

  const isFavourite = favourites.includes(record.id);

  const statusClass = record.availability.toLowerCase().replace(/\s+/g, "-");

  const durationText =
    record.durationHours === null
      ? "Not recorded"
      : `${record.durationHours.toFixed(2)} hours`;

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
        ${escapeHTML(record.availability || "Unknown")}
      </span>

    </div>

    <div class="record-details">

      <div class="detail">
        <span>Supply days</span>
        <strong>${escapeHTML(record.supplyDays || "Not recorded")}</strong>
      </div>

      <div class="detail">
        <span>Usual time</span>
        <strong>${escapeHTML(record.supplyTime || "Not recorded")}</strong>
      </div>

      <div class="detail">
        <span>Duration</span>
        <strong>${escapeHTML(durationText)}</strong>
      </div>

      <div class="detail">
        <span>Checked date</span>
        <strong>${escapeHTML(record.checkedDate || "Not recorded")}</strong>
      </div>

    </div>

    ${
      record.price
        ? `<p class="record-meta">Price: ${escapeHTML(record.price)}</p>`
        : ""
    }

    <p class="record-meta">
      Source: ${escapeHTML(record.sourceNote || "Not specified")}
    </p>

    ${record.notes ? `<p>${escapeHTML(record.notes)}</p>` : ""}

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

// ==========================================
// 11. DISPLAY RECORDS
// ==========================================

const renderRecords = () => {
  const visibleRecords = getVisibleRecords();

  // map() creates a separate card for each record.
  const cards = visibleRecords.map(createRecordCard);

  recordsGrid.replaceChildren(...cards);

  updateSummary(visibleRecords);

  if (visibleRecords.length === 0) {
    resultsMessage.textContent =
      records.length === 0
        ? "No records found. Please check your data.json file."
        : "No matching records. Try another search or filter.";
  } else {
    resultsMessage.textContent = `Showing ${visibleRecords.length} of ${records.length} records.`;
  }
};

// ==========================================
// 12. FORM VALIDATION
// ==========================================

const validateForm = (data) => {
  const rules = {
    area: data.area.trim() !== "",

    sourceType: data.sourceType.trim() !== "",

    supplyDays: data.supplyDays.trim() !== "",

    durationHours:
      data.durationHours !== "" &&
      Number.isFinite(Number(data.durationHours)) &&
      Number(data.durationHours) >= 0 &&
      Number(data.durationHours) <= 24,

    availability: data.availability !== "",

    checkedDate: data.checkedDate !== "",

    sourceNote: data.sourceNote.trim() !== "",
  };

  // Actual HTML IDs are different from some input names.
  const errorIds = {
    area: "area-error",
    sourceType: "source-type-error",
    supplyDays: "supply-days-error",
    durationHours: "duration-error",
    availability: "availability-error",
    checkedDate: "checked-date-error",
    sourceNote: "source-note-error",
  };

  Object.entries(rules).forEach(([field, valid]) => {
    const errorElement = document.getElementById(errorIds[field]);

    const inputElement = form.elements[field];

    if (errorElement) {
      errorElement.textContent = valid ? "" : "Please enter a valid value.";
    }

    if (inputElement) {
      inputElement.classList.toggle("input-error", !valid);
    }
  });

  return Object.values(rules).every(Boolean);
};

// ==========================================
// 13. ADD NEW WATER RECORD
// ==========================================

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    area: form.elements.area.value,

    ward: 1,

    sourceType: form.elements.sourceType.value,

    supplyDays: form.elements.supplyDays.value,

    supplyTime: form.elements.supplyTime.value,

    durationHours: form.elements.durationHours.value,

    availability: form.elements.availability.value,

    checkedDate: form.elements.checkedDate.value,

    sourceNote: form.elements.sourceNote.value,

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

    isLocal: true,
  };

  records.push(newRecord);

  saveRecords();

  form.reset();

  formMessage.textContent = "Record added successfully to this browser.";

  formMessage.className = "form-message success";

  renderRecords();
});

// ==========================================
// 14. SEARCH AND FILTER EVENTS
// ==========================================

searchInput.addEventListener("input", renderRecords);

categoryFilter.addEventListener("change", renderRecords);

sortSelect.addEventListener("change", renderRecords);

// ==========================================
// 15. FAVOURITES
// ==========================================

favouritesButton.addEventListener("click", () => {
  showOnlyFavourites = !showOnlyFavourites;

  favouritesButton.setAttribute("aria-pressed", String(showOnlyFavourites));

  favouritesButton.textContent = showOnlyFavourites
    ? "★ Show all records"
    : "★ Show favourites";

  renderRecords();
});

// ==========================================
// 16. EVENT DELEGATION
// ==========================================

recordsGrid.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="favourite"]');

  if (!button) return;

  const card = button.closest(".record-card");

  if (!card) return;

  const recordId = card.dataset.id;

  favourites = favourites.includes(recordId)
    ? favourites.filter((id) => id !== recordId)
    : [...favourites, recordId];

  saveFavourites();

  renderRecords();
});

// ==========================================
// 17. START APPLICATION
// ==========================================

loadRecords();
