const DEFAULT_STATE = {
  role: "crew",
  activeView: "home",
  points: 350,
  shifts: [
    { id: 1, date: "2026-10-26", dayLabel: "Mon 26", start: "08:00", end: "16:00", station: "Cashier", restMet: true },
    { id: 2, date: "2026-10-27", dayLabel: "Tue 27", start: "12:00", end: "20:00", station: "Server", restMet: true },
    { id: 3, date: "2026-10-28", dayLabel: "Wed 28", start: "14:00", end: "22:00", station: "Kitchen Crew", restMet: true }
  ],
  fatigueHistory: [
    { date: "Oct 28", score: 4, label: "Very Tired", note: "Dinner rush" },
    { date: "Oct 27", score: 2, label: "Good", note: "" }
  ],
  hrAlerts: [],
  tradeRequests: []
};

let store = JSON.parse(localStorage.getItem("kumustaff_v2")) || structuredClone(DEFAULT_STATE);

function saveStore() {
  localStorage.setItem("kumustaff_v2", JSON.stringify(store));
}

function resetStore() {
  localStorage.removeItem("kumustaff_v2");
  store = structuredClone(DEFAULT_STATE);
  location.reload();
}