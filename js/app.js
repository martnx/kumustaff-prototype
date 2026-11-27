const VIEW_TITLES = {
  "home": "Home Overview",
  "schedules": "My Schedules",
  "status": "Weekly Well-Being Status",
  "rewards": "Rewards & Perks",
  "mgr-scheduler": "Smart Shift Planner",
  "mgr-alerts": "Confidential HR Burnout Alerts",
  "mgr-trades": "Shift Trade Approvals"
};

let selectedCalDay = 26;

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
    if (crewNav) crewNav.classList.remove("hidden");
    if (mgrNav) mgrNav.classList.add("hidden");
    navigateTo(targetView || "home");
  } else {
    if (crewNav) crewNav.classList.add("hidden");
    if (mgrNav) mgrNav.classList.remove("hidden");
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

  if (viewId === "schedules" || viewId === "mgr-scheduler") {
    renderSchedules();
  }
}

function formatTime12(time24) {
  if (!time24) return "";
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

  const newStartMs = new Date(`${date}T${start}:00`).getTime();
  let restConflict = false;
  let restHours = 24;

  store.shifts.forEach(s => {
    if (s.offDuty || !s.end) return;
    const prevEndMs = new Date(`${s.date}T${s.end}:00`).getTime();
    const diffHours = (newStartMs - prevEndMs) / (1000 * 60 * 60);
    if (diffHours >= 0 && diffHours < 12) {
      restConflict = true;
      restHours = Math.round(diffHours * 10) / 10;
    }
  });

  if (feedback) {
    feedback.classList.remove("hidden", "error", "success");

    if (restConflict) {
      feedback.classList.add("error");
      feedback.textContent = `⛔ Blocked: Only ${restHours} hrs rest after previous shift. Minimum 12 hours required.`;
      return;
    }
  } else if (restConflict) {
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

  if (feedback) {
    feedback.classList.add("success");
    feedback.textContent = `✅ Shift published for ${getDayLabel(date)} (${formatTime12(start)} – ${formatTime12(end)}).`;
  }
}

function renderSchedules() {
  const weeklyPanel = document.getElementById("weekly-panel");
  const mgrList = document.getElementById("mgr-shifts-list");

  const items = [...store.shifts].sort((a, b) => a.date.localeCompare(b.date));

  if (weeklyPanel) {
    if (items.length === 0) {
      weeklyPanel.innerHTML = `<div class="placeholder-card">No shifts scheduled yet. Add one in Manager / HR or click Load Demo.</div>`;
    } else {
      weeklyPanel.innerHTML = items.map(s => {
        const [dow, num] = s.dayLabel.split(" ");
        if (s.offDuty) {
          return `
            <div class="week-card off-duty">
              <div class="week-date-box"><span>${dow}</span><strong>${num}</strong></div>
              <div class="week-card-body">
                <div class="week-pills"><span class="pill-gray">Rest Day</span></div>
                <div class="week-time-row"><span>Off Duty</span></div>
              </div>
            </div>
          `;
        }
        const shiftType = s.type || (s.start === "08:00" ? "Day Shift" : s.start === "12:00" ? "Mid Shift" : "Closing Shift");
        return `
          <div class="week-card">
            <div class="week-date-box"><span>${dow}</span><strong>${num}</strong></div>
            <div class="week-card-body">
              <div class="week-pills">
                <span class="pill-green">✓ Shift Confirmed</span>
                ${s.restMet ? '<span class="pill-green">✓ Required Rest Time Met</span>' : ''}
              </div>
              <div class="week-time-row">
                <span>${formatTime12(s.start)} – ${formatTime12(s.end)}</span>
              </div>
              <div class="week-meta-row">
                <span>${shiftType}</span>
                <strong>${s.station}</strong>
              </div>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  if (mgrList) {
    const activeShifts = items.filter(s => !s.offDuty);
    mgrList.innerHTML = activeShifts.length
      ? activeShifts.map(s => `
          <div class="shift-item">
            <div>
              <strong>${s.dayLabel}</strong> • ${formatTime12(s.start)} – ${formatTime12(s.end)}
              <div style="font-size: 12px; color: #64748b;">Station: ${s.station}</div>
            </div>
            <span class="badge-green">✓ Rest Met</span>
          </div>
        `).join("")
      : `<p class="subtext">No shifts published yet.</p>`;
  }

  renderMonthlyCalendar();
  renderCalDetail(selectedCalDay);
}

function renderMonthlyCalendar() {
  const grid = document.getElementById("cal-days-grid");
  if (!grid) return;
  grid.innerHTML = "";

  for (let i = 0; i < 4; i++) {
    grid.appendChild(document.createElement("div"));
  }

  const meta = store.calendarHighlights || {};

  for (let day = 1; day <= 31; day++) {
    const info = meta[day] || {};
    const cell = document.createElement("div");
    cell.className = `cal-cell ${info.range || ""} ${selectedCalDay === day && !info.range ? "selected-circle" : ""}`;
    cell.dataset.day = day;

    cell.innerHTML = `
      ${info.warn ? '<span class="warn-corner-dot"></span>' : ""}
      <span>${day}</span>
      ${info.tag ? `<span class="cal-sub-tag ${info.warn ? "warn" : ""}">${info.tag}</span>` : ""}
      ${info.dots ? `<span class="cal-dots">${"<i></i>".repeat(info.dots)}</span>` : ""}
    `;
    grid.appendChild(cell);
  }
}

function renderCalDetail(day) {
  const box = document.getElementById("cal-detail-card");
  if (!box) return;

  const dateStr = `2026-10-${String(day).padStart(2, "0")}`;
  const dow = new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  const found = store.shifts.find(s => s.date === dateStr && !s.offDuty);

  box.innerHTML = `
    <div class="timeline-row">
      <div class="timeline-date">
        <span class="subtext">${dow}</span>
        <strong>${day}</strong>
        <span class="subtext">Oct</span>
      </div>
      <div class="timeline-cards">
        ${found ? `
          <div class="timeline-shift-box">
            <strong>${found.type || "Scheduled Shift"} (${found.station}):</strong>
            <div style="font-size:13px; margin:4px 0;">${formatTime12(found.start)} – ${formatTime12(found.end)}</div>
            <span class="pill-green">✓ Required Rest Time Met</span>
          </div>
        ` : `
          <div class="timeline-shift-box">
            <strong>No Shift Assigned</strong>
            <div style="font-size:13px; margin:4px 0;">Available / Rest Window</div>
          </div>
        `}
        <div class="timeline-off-box">Off Duty</div>
      </div>
    </div>
  `;
}

// Single delegated click listener (All returns safely inside this function!)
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
    resetStore(false);
    return;
  }

  if (e.target.closest("#btn-empty") && typeof resetStore === "function") {
    resetStore(true);
    return;
  }

  if (e.target.closest("#btn-add-shift")) {
    addShift();
    return;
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
    const activeShifts = store.shifts.filter(s => !s.offDuty);
    sel.innerHTML = activeShifts.length
      ? activeShifts.map(s => `<option value="${s.dayLabel} (${formatTime12(s.start)} - ${formatTime12(s.end)})">${s.dayLabel} — ${s.station}</option>`).join("")
      : `<option value="">No shifts available to trade</option>`;
    document.getElementById("trade-modal").classList.remove("hidden");
    return;
  }

  if (e.target.closest("#btn-close-trade")) {
    document.getElementById("trade-modal").classList.add("hidden");
    return;
  }

  if (e.target.closest("#btn-submit-trade")) {
    const shift = document.getElementById("trade-shift-select").value;
    if (!shift) return;
    const coworker = document.getElementById("trade-coworker-select").value;
    const reason = document.getElementById("trade-reason-input").value || "Personal schedule adjustment";
    store.tradeRequests.unshift({ id: Date.now(), shift, coworker, reason, status: "Pending" });
    saveStore();
    document.getElementById("trade-modal").classList.add("hidden");
    alert("Shift trade request submitted!");
    return;
  }
});

// Boot safely
window.addEventListener("DOMContentLoaded", () => {
  const initialRole = typeof store !== "undefined" ? store.role : "crew";
  const initialView = typeof store !== "undefined" ? store.activeView : "home";
  setRole(initialRole, initialView);
  renderSchedules();
});