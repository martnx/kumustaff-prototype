function getInitialTemplate(forceEmpty = START_EMPTY) {
  return structuredClone(forceEmpty ? EMPTY_TEMPLATE : DEMO_TEMPLATE);
}

let store = JSON.parse(localStorage.getItem("kumustaff_v4")) || getInitialTemplate();

function saveStore() {
  localStorage.setItem("kumustaff_v4", JSON.stringify(store));
}

function resetStore(useEmpty = false) {
  localStorage.removeItem("kumustaff_v4");
  store = getInitialTemplate(useEmpty);
  saveStore();
  location.reload();
}