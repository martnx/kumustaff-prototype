// ============================================================
// KUMUSTAFF STATE & STORAGE (js/state.js)
// ============================================================

const STORAGE_KEY = "kumustaff_6accounts_v1";

// Optional secret URL reset (?reset=1) if you ever need a clean slate before presenting
if (location.search.includes("reset=1")) {
  localStorage.removeItem(STORAGE_KEY);
  history.replaceState(null, "", location.pathname);
}

function getInitialTemplate() {
  return structuredClone(DEMO_TEMPLATE);
}

let savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));

// Auto-refresh localStorage if DEMO_TEMPLATE.version changed
if (!savedData || (DEMO_TEMPLATE.version && savedData.version !== DEMO_TEMPLATE.version)) {
  savedData = getInitialTemplate();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(savedData));
}

let store = savedData;

function saveStore() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}