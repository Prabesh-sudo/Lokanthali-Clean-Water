const DATA_URL = "data.json";
const STORAGE_RECORDS = "lokanthali-water-records";
const STORAGE_FAVOURITES = "lokanthali-water-favourites";

const recordsGrid = document.querySelector("#records-grid");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const sortSelect = document.querySelector("#sort-select");
const favouritesButton = document.querySelector("#show-favourites");
const form = document.querySelector("#record-form");
const formMessage = document.querySelector("#form-message");

let records = [];
let favourites = [];
let showOnlyFavourites = false;

const readJSON = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from localStorage:`, error);
    return fallback;
  }
};

const saveRecords = () =>
  localStorage.setItem(STORAGE_RECORDS, JSON.stringify(records));
const saveFavourites = () =>
  localStorage.setItem(STORAGE_FAVOURITES, JSON.stringify(favourites));

const loadRecords = async () => {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP status ${response.status}`);
    const fileRecords = await response.json();
    const savedRecords = readJSON(STORAGE_RECORDS, []);
    records = [...fileRecords, ...savedRecords];
    favourites = readJSON(STORAGE_FAVOURITES, []);
    renderRecords();
  } catch (error) {
    recordsGrid.innerHTML = "";
    document.querySelector("#results-message").textContent =
      "Water records could not be loaded. Run this project with VS Code Live Server or GitHub Pages, then check that data.json exists.";
    console.error("Data loading failed:", error);
  }
};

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
    .sort((a, b) =>
      sortSelect.value === "low-high"
        ? Number(a.durationHours) - Number(b.durationHours)
        : Number(b.durationHours) - Number(a.durationHours),
    );
};

const updateSummary = (visibleRecords) => {
  const totalDuration = visibleRecords.reduce(
    (sum, record) => sum + Number(record.durationHours),
    0,
  );
  const durationRecords = visibleRecords.filter((record) =>
    Number.isFinite(Number(record.durationHours)),
  );
  const average = durationRecords.length
    ? totalDuration / durationRecords.length
    : null;
  const regular = visibleRecords.filter(
    (record) => record.availability === "Regular",
  ).length;

  document.querySelector("#record-count").textContent = visibleRecords.length;
  document.querySelector("#average-duration").textContent =
    average === null ? "—" : average.toFixed(2);
  document.querySelector("#regular-count").textContent = regular;
};

const createRecordCard = (record) => {
  const article = document.createElement("article");
  article.className = "record-card";
  article.dataset.id = record.id;

  const safeAvailability = String(record.availability)
    .toLowerCase()
    .replaceAll(" ", "-");
  article.innerHTML = `
    <div class="record-top">
      <div>
        <h3>${escapeHTML(record.area)}</h3>
        <p class="record-meta">${escapeHTML(record.sourceType)} · Ward 1, Lokanthali</p>
      </div>
      <span class="status ${safeAvailability}">${escapeHTML(record.availability)}</span>
    </div>
    <div class="record-details">
      <div class="detail"><span>Supply days</span><strong>${escapeHTML(record.supplyDays)}</strong></div>
      <div class="detail"><span>Usual time</span><strong>${escapeHTML(record.supplyTime || "Not recorded")}</strong></div>
      <div class="detail"><span>Duration</span><strong>${Number(record.durationHours)} hours</strong></div>
      <div class="detail"><span>Checked date</span><strong>${escapeHTML(record.checkedDate)}</strong></div>
    </div>
    <p class="record-meta">Source: ${escapeHTML(record.sourceNote)}</p>
    ${record.notes ? `<p>${escapeHTML(record.notes)}</p>` : ""}
    <div class="card-actions">
      <span class="record-meta">Community record</span>
      <button class="favourite-button" type="button" data-action="favourite"
        aria-pressed="${favourites.includes(record.id)}">
        ${favourites.includes(record.id) ? "★ Saved" : "☆ Save"}
      </button>
    </div>`;
  return article;
};

const escapeHTML = (value) =>
  String(value ?? "").replace(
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

const renderRecords = () => {
  const visibleRecords = getVisibleRecords();
  recordsGrid.replaceChildren(...visibleRecords.map(createRecordCard));
  updateSummary(visibleRecords);

  const message = document.querySelector("#results-message");
  if (visibleRecords.length === 0) {
    message.textContent =
      records.length === 0
        ? "No local records have been added yet. Collect and add verified information using the form below."
        : "No records match your search or selected filter. Try another word or choose a different source type.";
  } else {
    message.textContent = `Showing ${visibleRecords.length} of ${records.length} record(s).`;
  }
};

const showError = (fieldName, message) => {
  const errorElement = document.querySelector(`#${fieldName}-error`);
  const inputElement = document.querySelector(`#${fieldName}`);
  if (errorElement) errorElement.textContent = message;
  if (inputElement)
    inputElement.classList.toggle("input-error", Boolean(message));
};

const validateForm = (formData) => {
  const rules = {
    area: formData.area.trim() ? "" : "Enter the area or tole.",
    sourceType: formData.sourceType ? "" : "Choose a water source type.",
    supplyDays: formData.supplyDays.trim()
      ? ""
      : "Enter the supply days or frequency.",
    duration:
      formData.durationHours !== "" &&
      Number(formData.durationHours) >= 0 &&
      Number(formData.durationHours) <= 24
        ? ""
        : "Enter a number from 0 to 24 hours.",
    availability: formData.availability
      ? ""
      : "Choose an availability category.",
    "checked-date": formData.checkedDate
      ? ""
      : "Select the date you checked the information.",
    "source-note": formData.sourceNote.trim()
      ? ""
      : "Explain where the information came from.",
  };

  Object.entries(rules).forEach(([field, message]) =>
    showError(field, message),
  );
  return Object.values(rules).every((message) => message === "");
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = {
    area: form.elements.area.value,
    sourceType: form.elements.sourceType.value,
    supplyDays: form.elements.supplyDays.value,
    supplyTime: form.elements.supplyTime.value,
    durationHours: form.elements.durationHours.value,
    availability: form.elements.availability.value,
    checkedDate: form.elements["checked-date"].value,
    sourceNote: form.elements["source-note"].value,
    notes: form.elements.notes.value,
  };

  if (!validateForm(formData)) {
    formMessage.textContent = "Please correct the highlighted fields.";
    formMessage.className = "form-message failure";
    return;
  }

  const newRecord = {
    id: `local-${Date.now()}`,
    ...formData,
    durationHours: Number(formData.durationHours),
  };
  records.push(newRecord);
  const savedRecords = readJSON(STORAGE_RECORDS, []);
  savedRecords.push(newRecord);
  localStorage.setItem(STORAGE_RECORDS, JSON.stringify(savedRecords));

  form.reset();
  document.querySelectorAll(".error").forEach((element) => {
    element.textContent = "";
  });
  document
    .querySelectorAll(".input-error")
    .forEach((element) => element.classList.remove("input-error"));
  formMessage.textContent =
    "Your record has been added to this browser. Please also add its source to sources.md for your assignment.";
  formMessage.className = "form-message success";
  renderRecords();
});

const validDurations = data
  .map((item) => Number(item.durationHours))
  .filter((value) => Number.isFinite(value));

const averageDuration = validDurations.length
  ? validDurations.reduce((total, value) => total + value, 0) /
    validDurations.length
  : 0;

document.getElementById("averageDuration").textContent =
  averageDuration.toFixed(2);
searchInput.addEventListener("input", renderRecords);
categoryFilter.addEventListener("change", renderRecords);
sortSelect.addEventListener("change", renderRecords);

favouritesButton.addEventListener("click", () => {
  showOnlyFavourites = !showOnlyFavourites;
  favouritesButton.setAttribute("aria-pressed", String(showOnlyFavourites));
  favouritesButton.textContent = showOnlyFavourites
    ? "★ Show all records"
    : "★ Show favourites";
  renderRecords();
});

/* Event delegation: one click listener handles favourite buttons in all cards. */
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

loadRecords();
