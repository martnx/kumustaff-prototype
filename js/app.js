const VIEW_TITLES = {
  "home": "Home Overview",
  "schedules": "My Schedules",
  "status": "Weekly Well-Being Status",
  "rewards": "Rewards & Perks",
  "mgr-scheduler": "Smart Shift Planner",
  "mgr-alerts": "Confidential HR Burnout Alerts",
  "mgr-trades": "Shift Trade Approvals"
};

function setRole(role, targetView = null) {
  if (typeof store !== "undefined") {
    store.role = role;
  }

  document.querySelectorAll(".role-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.role === role);
  });

  const crewNav = document.getElementById("crew-nav");
  const mgrNav = document.getElementById("manager-nav");

  if (role === "crew") {
    crewNav.classList.remove("hidden");
    mgrNav.classList.add("hidden");
    navigateTo(targetView || "home");
  } else {
    crewNav.classList.add("hidden");
    mgrNav.classList.remove("hidden");
    navigateTo(targetView || "mgr-scheduler");
  }
}

function navigateTo(viewId) {
  const targetSection = document.getElementById(`view-${viewId}`);
  if (!targetSection) return;

  if (typeof store !== "undefined") {
    store.activeView = viewId;
    saveStore();
  }

  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  targetSection.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.view === viewId);
  });

  const titleEl = document.getElementById("page-title");
  if (titleEl) titleEl.textContent = VIEW_TITLES[viewId] || "KumuStaff";
}

// Single delegated click listener for both Desktop & Mobile touch taps
document.addEventListener("click", (e) => {
  const roleBtn = e.target.closest(".role-btn");
  if (roleBtn) {
    setRole(roleBtn.dataset.role);
    return;
  }

  const navLink = e.target.closest(".nav-link");
  if (navLink) {
    navigateTo(navLink.dataset.view);
    return;
  }

  if (e.target.closest("#btn-reset") && typeof resetStore === "function") {
    resetStore();
  }
});

// Boot safely
window.addEventListener("DOMContentLoaded", () => {
  const initialRole = typeof store !== "undefined" ? store.role : "crew";
  const initialView = typeof store !== "undefined" ? store.activeView : "home";
  setRole(initialRole, initialView);
});


function formatTime12(time24) {
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}

function getDayLabel(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
}

function addShift() {
  const date = document.getElementById("sched-date").value;
  const start = document.getElementById("sched-start").value;
  const end = document.getElementById("sched-end").value;
  const station = document.getElementById("sched-station").value;
  const feedback = document.getElementById("sched-feedback");

  if (!date || !start || !end) return;

  // Check rest gap against previous shift (12-hour minimum rule)
  const newStartMs = new Date(`${date}T${start}:00`).getTime();
  let restConflict = false;
  let restHours = 24;

  store.shifts.forEach(s => {
    const prevEndMs = new Date(`${s.date}T${s.end}:00`).getTime();
    const diffHours = (newStartMs - prevEndMs) / (1000 * 60 * 60);
    if (diffHours >= 0 && diffHours < 12) {
      restConflict = true;
      restHours = Math.round(diffHours * 10) / 10;
    }
  });

  feedback.classList.remove("hidden", "error", "success");

  if (restConflict) {
    feedback.classList.add("error");
    feedback.textContent = `⛔ Blocked: Only ${restHours} hrs rest after previous shift. Minimum 12 hours required.`;
    return;
  }

  store.shifts.push({
    id: Date.now(),
    date,
    dayLabel: getDayLabel(date),
    start,
    end,
    station,
    restMet: true
  });

  store.shifts.sort((a, b) => a.date.localeCompare(b.date));
  saveStore();
  renderSchedules();

  feedback.classList.add("success");
  feedback.textContent = `✅ Shift published for ${getDayLabel(date)} (${formatTime12(start)} – ${formatTime12(end)}).`;
}

function renderSchedules() {
  const html = store.shifts.map(s => `
    <div class="shift-item">
      <div>
        <strong>${s.dayLabel}</strong> • ${formatTime12(s.start)} – ${formatTime12(s.end)}
        <div style="font-size: 12px; color: #64748b;">Station: ${s.station}</div>
      </div>
      <span class="badge-green">✓ Rest Met</span>
    </div>
  `).join("");

  const crewList = document.getElementById("crew-shifts-list");
  const mgrList = document.getElementById("mgr-shifts-list");
  if (crewList) crewList.innerHTML = html || "<p>No shifts scheduled.</p>";
  if (mgrList) mgrList.innerHTML = html || "<p>No shifts scheduled.</p>";
}

// Toggle Weekly vs Monthly Calendar
  const switchTab = e.target.closest(".switch-tab");
  if (switchTab) {
    document.querySelectorAll(".switch-tab").forEach(t => t.classList.remove("active"));
    switchTab.classList.add("active");
    const isMonthly = switchTab.dataset.mode === "monthly";
    document.getElementById("weekly-panel").classList.toggle("hidden", isMonthly);
    document.getElementById("monthly-panel").classList.toggle("hidden", !isMonthly);
    document.getElementById("sched-heading").textContent = isMonthly ? "Monthly Schedule" : "Weekly Schedule";
    document.getElementById("sched-sub").textContent = isMonthly ? "October 2026" : "Oct 26 – Nov 1, 2026";
    return;
  }

  // Click a Day in Monthly Calendar
  const calCell = e.target.closest(".cal-cell");
  if (calCell && calCell.dataset.day) {
    selectedCalDay = Number(calCell.dataset.day);
    renderMonthlyCalendar();
    renderCalDetail(selectedCalDay);
    return;
  }

  // Request Trade Modal
  if (e.target.closest("#btn-open-trade")) {
    const sel = document.getElementById("trade-shift-select");
    sel.innerHTML = store.shifts.map(s => `<option value="${s.dayLabel} (${formatTime12(s.start)} - ${formatTime12(s.end)})">${s.dayLabel} — ${s.station}</option>`).join("");
    document.getElementById("trade-modal").classList.remove("hidden");
    return;
  }
  if (e.target.closest("#btn-close-trade")) {
    document.getElementById("trade-modal").classList.add("hidden");
    return;
  }
  if (e.target.closest("#btn-submit-trade")) {
    const shift = document.getElementById("trade-shift-select").value;
    const coworker = document.getElementById("trade-coworker-select").value;
    const reason = document.getElementById("trade-reason-input").value || "Personal schedule adjustment";
    store.tradeRequests.unshift({ id: Date.now(), shift, coworker, reason, status: "Pending" });
    saveStore();
    document.getElementById("trade-modal").classList.add("hidden");
    alert("Shift trade request submitted!");
    return;
  }