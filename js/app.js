// ============================================================
// KUMUSTAFF MAIN APPLICATION CONTROLLER (js/app.js)
// ============================================================

const VIEW_TITLES = {
  "home": "Home",
  "schedules": "My Schedules",
  "status": "My Status",
  "rewards": "My Rewards",
  "mgr-scheduler": "Smart Shift Planner",
  "mgr-alerts": "Confidential HR Burnout Alerts",
  "mgr-trades": "Shift Trade Approvals",
  "mgr-rewards": "Rewards & Performance Recognition"
};

let selectedCalDay = 30;
let selectedCalMonth = "2026-11";
let selectedFatigueScore = null;
let selectedMgrCrew = "ALL";
let tradeCalMonth = "2026-12";
let selectedTradeDate = null;

// ============================================================
// ACCOUNT SWITCHING, NAVIGATION & ROLE SWITCHING
// ============================================================
function switchAccount(accountId) {
  const accounts = store.accounts || [];
  const chosen = accounts.find(a => a.id === accountId);
  if (!chosen) return;

  store.activeAccountId = chosen.id;

  const rosterEntry = (store.crewRoster || []).find(r => r.name === chosen.name);
  const latestPoints = rosterEntry ? rosterEntry.points : chosen.points;

  store.user = {
    name: chosen.name,
    shortName: chosen.shortName,
    role: chosen.role,
    branch: chosen.branch,
    dateLabel: "November 30, 2026",
    points: latestPoints
  };

  saveStore();

  if (chosen.accountType === "manager") {
    setRole("manager", "mgr-scheduler");
  } else {
    // Stay on the current crew tab (Home, Schedules, Status, or Rewards) and refresh it live!
    const currentCrewView = ["home", "schedules", "status", "rewards"].includes(store.activeView)
      ? store.activeView
      : "home";
    setRole("crew", currentCrewView);
  }
}

function setRole(role, targetView = null) {
  store.role = role;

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

  store.activeView = viewId;
  saveStore();

  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  targetSection.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.view === viewId);
  });

  const titleEl = document.getElementById("page-title");
  if (titleEl) titleEl.textContent = VIEW_TITLES[viewId] || "KumuStaff";

  if (viewId === "home") renderHome();
  if (viewId === "schedules") renderSchedules();
  if (viewId === "status") renderStatus();
  if (viewId === "rewards") renderRewards();
  if (viewId === "mgr-scheduler") renderManagerScheduler();
  if (viewId === "mgr-alerts") renderManagerAlerts();
  if (viewId === "mgr-trades") renderManagerTrades();
  if (viewId === "mgr-rewards") renderManagerRewards();
}

// ============================================================
// HELPER FORMATTERS
// ============================================================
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

// ============================================================
// 1. CREW HOME SCREEN (PER ACTIVE ACCOUNT)
// ============================================================
function renderHome() {
  const container = document.getElementById("view-home");
  if (!container) return;

  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const myShifts = (store.shifts || []).filter(s => !s.offDuty && s.crew === activeName);
  const nextShift = myShifts[0];
  const confirmedCount = myShifts.length;
  const topBadge = (store.badges || [])[0];
  const points = store.user?.points || 0;
  const myLogs = (store.fatigueHistory || []).filter(h => (h.employee || "Legaspi, John Martin M.") === activeName);

  container.innerHTML = `
    <div class="home-hero">
      <div>
        <h2>Hello, ${store.user?.shortName || activeName}!</h2>
        <p>${store.user?.dateLabel || "November 29, 2026"} • ${store.user?.branch || "Cubao Branch #04"}</p>
      </div>
      <span class="hero-status-pill">● ${store.user?.role || "Active Crew"}</span>
    </div>

    <div class="home-grid">
      <div class="card">
        <div class="card-row-between">
          <h3>Your Next Shift</h3>
          ${nextShift ? '<span class="pill-green">✓ Required Rest Met</span>' : '<span class="pill-gray">No Shifts</span>'}
        </div>

        ${nextShift ? `
          <div class="shift-highlight-box">
            <div class="shift-highlight-time">
              ${nextShift.date} (${nextShift.dayLabel}) • ${formatTime12(nextShift.start)} – ${formatTime12(nextShift.end)}
            </div>
            <div class="subtext">
              ${nextShift.type || "Scheduled Shift"} • Station: <strong>${nextShift.station}</strong>
            </div>
          </div>

          <div class="home-action-row">
            <button id="btn-open-trade" class="btn-primary">Request Swap</button>
            <button class="btn-subtle nav-link" data-view="schedules">Full Schedule</button>
          </div>
        ` : `
          <p class="subtext" style="margin: 12px 0;">No upcoming shifts assigned to ${activeName} yet.</p>
        `}
      </div>

      <div class="card">
        <div class="card-row-between">
          <h3>How are you feeling today?</h3>
          <span style="font-size:11px; font-weight:700; color:var(--primary);">🔒 Private (HR Only)</span>
        </div>
        <p class="subtext">Daily exhaustion — Tap 1-to-5 scale after your shift</p>

        ${renderFatigueButtons()}

        <button id="btn-submit-fatigue" class="btn-primary" style="width:100%; margin-top:6px;">
          Submit Daily Check-In
        </button>
      </div>

      <div class="card home-span-full">
        <div class="card-row-between">
          <h3>Your Achievements & Snapshot</h3>
          <button class="btn-subtle nav-link" data-view="rewards">View My Rewards →</button>
        </div>

        ${topBadge ? `
          <div class="achievement-preview-box">
            <img src="${topBadge.icon}" alt="${topBadge.title}" />
            <div>
              <strong>${topBadge.title}</strong>
              <p class="subtext">${topBadge.desc}</p>
            </div>
          </div>
        ` : `
          <p class="subtext" style="margin: 10px 0;">No badges unlocked yet.</p>
        `}

        <div class="kpi-mini-row">
          <div class="kpi-mini-box">
            <strong>${points} pts</strong>
            <span>Reward Points</span>
          </div>
          <div class="kpi-mini-box">
            <strong>${confirmedCount}</strong>
            <span>Assigned Shifts</span>
          </div>
          <div class="kpi-mini-box">
            <strong>${myLogs.length}</strong>
            <span>Wellness Logs</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// 2 & 3. CREW SCHEDULES (WEEKLY CARDS + NOV/DEC CALENDAR)
// ============================================================
function renderSchedules() {
  const weeklyPanel = document.getElementById("weekly-panel");
  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const items = [...(store.shifts || [])]
    .filter(s => s.crew === activeName)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (weeklyPanel) {
    if (items.length === 0) {
      weeklyPanel.innerHTML = `<div class="placeholder-card">No shifts scheduled for ${activeName} yet.</div>`;
    } else {
      weeklyPanel.innerHTML = items.map(s => {
        const [dow, num] = s.dayLabel.split(" ");
        if (s.offDuty) {
          return `
            <div class="week-card off-duty">
              <div class="week-date-box"><span>${dow}</span><strong>${num}</strong></div>
              <div class="week-card-body">
                <div class="week-pills"><span class="pill-gray">Rest Day</span></div>
                <div class="week-time-row"><span>Off Duty (${s.date})</span></div>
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
                <span>${s.date} • ${shiftType}</span>
                <strong>${s.station}</strong>
              </div>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  renderMonthlyCalendar();
  renderCalDetail(selectedCalDay);
}

function renderMonthlyCalendar() {
  const grid = document.getElementById("cal-days-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const isDec = selectedCalMonth === "2026-12";
  const leadingBlanks = isDec ? 2 : 0; // Nov 1 = Sun (0), Dec 1 = Tue (2)
  const totalDays = isDec ? 31 : 30;
  const activeName = store.user?.name || "Legaspi, John Martin M.";

  for (let i = 0; i < leadingBlanks; i++) {
    grid.appendChild(document.createElement("div"));
  }

  const monthMeta = (store.calendarHighlights && store.calendarHighlights[selectedCalMonth]) || {};

  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `${selectedCalMonth}-${String(day).padStart(2, "0")}`;
    const userDayShifts = (store.shifts || []).filter(s => s.date === dateStr && s.crew === activeName);
    const activeShift = userDayShifts.find(s => !s.offDuty);
    const isOff = userDayShifts.some(s => s.offDuty);

    const staticInfo = monthMeta[day] || {};
    const isHoliday = ["Holiday", "Christmas", "Rizal Day"].includes(staticInfo.tag);

    let subTag = "";
    let isWarn = false;
    let dots = 0;
    let rangeClass = "";

    if (activeShift) {
      dots = 2;
      rangeClass = "range-teal";
      if (activeShift.type === "Closing Shift") {
        subTag = "Closing";
        isWarn = true;
      }
    } else if (isOff) {
      subTag = "Off";
    } else if (isHoliday) {
      subTag = staticInfo.tag;
    }

    const cell = document.createElement("div");
    cell.className = `cal-cell ${rangeClass} ${selectedCalDay === day ? "selected-circle" : ""}`;
    cell.dataset.day = day;

    cell.innerHTML = `
      ${isWarn ? '<span class="warn-corner-dot"></span>' : ""}
      <span>${day}</span>
      ${subTag ? `<span class="cal-sub-tag ${isWarn ? "warn" : ""}">${subTag}</span>` : ""}
      ${dots ? `<span class="cal-dots">${"<i></i>".repeat(dots)}</span>` : ""}
    `;
    grid.appendChild(cell);
  }
}

function renderCalDetail(day) {
  const box = document.getElementById("cal-detail-card");
  if (!box) return;

  const isDec = selectedCalMonth === "2026-12";
  const monthShort = isDec ? "Dec" : "Nov";
  const dateStr = `${selectedCalMonth}-${String(day).padStart(2, "0")}`;
  const dow = new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  const activeName = store.user?.name || "Legaspi, John Martin M.";

  // Filter strictly by the active account selected in the top dropdown
  const dayShifts = (store.shifts || []).filter(s => s.date === dateStr && s.crew === activeName && !s.offDuty);
  const isOffDuty = (store.shifts || []).some(s => s.date === dateStr && s.crew === activeName && s.offDuty);

  box.innerHTML = `
    <div class="timeline-row">
      <div class="timeline-date">
        <span class="subtext">${dow}</span>
        <strong>${day}</strong>
        <span class="subtext">${monthShort}</span>
      </div>
      <div class="timeline-cards">
        ${dayShifts.length ? dayShifts.map(found => `
          <div class="timeline-shift-box" style="margin-bottom:8px;">
            <strong>${found.type || "Scheduled Shift"} — ${found.station}</strong>
            <div style="font-size:12px; color:var(--primary); font-weight:700;">Assigned: ${found.crew}</div>
            <div style="font-size:13px; margin:4px 0;">${formatTime12(found.start)} – ${formatTime12(found.end)}</div>
            <span class="pill-green">✓ Required Rest Time Met</span>
          </div>
        `).join("") : `
          <div class="timeline-off-box">
            <strong>${isOffDuty ? "Scheduled Rest Day / Off Duty" : "Open / No Shift Scheduled"}</strong>
            <div class="subtext" style="margin-top:2px;">${activeName} • ${monthShort} ${day}, 2026</div>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderTradeCalendar() {
  const grid = document.getElementById("trade-cal-grid");
  const selectedBox = document.getElementById("trade-selected-box");
  const hiddenInput = document.getElementById("trade-shift-select");
  const coworkerSel = document.getElementById("trade-coworker-select");
  if (!grid) return;

  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const isDec = tradeCalMonth === "2026-12";
  const leadingBlanks = isDec ? 2 : 0;
  const totalDays = isDec ? 31 : 30;

  // Highlight month buttons
  document.querySelectorAll(".trade-month-btn").forEach(b => {
    b.style.background = b.dataset.month === tradeCalMonth ? "var(--primary)" : "";
    b.style.color = b.dataset.month === tradeCalMonth ? "#fff" : "";
  });

  grid.innerHTML = "";
  for (let i = 0; i < leadingBlanks; i++) {
    grid.appendChild(document.createElement("div"));
  }

  const myShifts = (store.shifts || []).filter(s => !s.offDuty && s.crew === activeName);

  // Auto-select the first available shift in the chosen month if none selected yet
  if (!selectedTradeDate || !selectedTradeDate.startsWith(tradeCalMonth)) {
    const firstInMonth = myShifts.find(s => s.date.startsWith(tradeCalMonth));
    selectedTradeDate = firstInMonth ? firstInMonth.date : null;
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `${tradeCalMonth}-${String(day).padStart(2, "0")}`;
    const hasShift = myShifts.find(s => s.date === dateStr);
    const isSelected = selectedTradeDate === dateStr;

    const cell = document.createElement("div");
    cell.className = `cal-cell ${hasShift ? "range-teal" : ""} ${isSelected ? "selected-circle" : ""}`;
    cell.style.minHeight = "34px";
    cell.style.fontSize = "12px";
    if (!hasShift) {
      cell.style.opacity = "0.4";
      cell.style.cursor = "not-allowed";
    } else {
      cell.dataset.tradeDate = dateStr;
    }

    cell.innerHTML = `<span>${day}</span>`;
    grid.appendChild(cell);
  }

  // Update selected shift details & auto-filter coworkers who are OFF DUTY on that date
  const chosenShift = myShifts.find(s => s.date === selectedTradeDate);
  if (chosenShift) {
    const label = `${chosenShift.date} (${chosenShift.dayLabel}) • ${formatTime12(chosenShift.start)} – ${formatTime12(chosenShift.end)} — ${activeName}`;
    if (hiddenInput) hiddenInput.value = label;
    if (selectedBox) {
      selectedBox.innerHTML = `
        <strong>Selected Shift:</strong> ${chosenShift.date} (${chosenShift.dayLabel})<br>
        <span class="subtext">${chosenShift.type} (${chosenShift.station}) • ${formatTime12(chosenShift.start)} – ${formatTime12(chosenShift.end)}</span>
      `;
    }

    if (coworkerSel) {
      const roster = (store.crewRoster || []).filter(r => r.name !== activeName);
      const offDutyCrew = roster.filter(emp => {
        const busy = (store.shifts || []).some(s => s.date === chosenShift.date && s.crew === emp.name && !s.offDuty);
        return !busy;
      });

      const listToShow = offDutyCrew.length ? offDutyCrew : roster;
      coworkerSel.innerHTML = listToShow.map(emp => {
        const statusTag = offDutyCrew.some(o => o.name === emp.name)
          ? "Off Duty — 12-Hr Rest Met ✓"
          : "Station Swap Eligible ✓";
        return `<option value="${emp.name} (${statusTag})">${emp.name} (${emp.station} • ${statusTag})</option>`;
      }).join("");
    }
  } else {
    if (hiddenInput) hiddenInput.value = "";
    if (selectedBox) selectedBox.innerHTML = `<span class="subtext">No shifts scheduled in this month. Switch month tab above.</span>`;
  }
}

function renderCalDetail(day) {
  const box = document.getElementById("cal-detail-card");
  if (!box) return;

  const isDec = selectedCalMonth === "2026-12";
  const monthShort = isDec ? "Dec" : "Nov";
  const dateStr = `${selectedCalMonth}-${String(day).padStart(2, "0")}`;
  const dow = new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  const dayShifts = (store.shifts || []).filter(s => s.date === dateStr && !s.offDuty);

  box.innerHTML = `
    <div class="timeline-row">
      <div class="timeline-date">
        <span class="subtext">${dow}</span>
        <strong>${day}</strong>
        <span class="subtext">${monthShort}</span>
      </div>
      <div class="timeline-cards">
        ${dayShifts.length ? dayShifts.map(found => `
          <div class="timeline-shift-box" style="margin-bottom:8px;">
            <strong>${found.type || "Scheduled Shift"} — ${found.station}</strong>
            <div style="font-size:12px; color:var(--primary); font-weight:700;">Assigned: ${found.crew || store.user?.name}</div>
            <div style="font-size:13px; margin:4px 0;">${formatTime12(found.start)} – ${formatTime12(found.end)}</div>
            <span class="pill-green">✓ Required Rest Time Met</span>
          </div>
        `).join("") : `
          <div class="timeline-off-box">
            <strong>Open / Rest Window</strong>
            <div class="subtext" style="margin-top:2px;">No shift scheduled for ${monthShort} ${day}, 2026</div>
          </div>
        `}
      </div>
    </div>
  `;
}

// ============================================================
// 4. CREW STATUS SCREEN (1-5 FATIGUE CHECK-IN PER ACCOUNT)
// ============================================================
function renderFatigueButtons() {
  const scale = [
    { score: 1, emoji: "😄", label: "1-Energetic" },
    { score: 2, emoji: "🙂", label: "2-Good" },
    { score: 3, emoji: "😐", label: "3-Tired" },
    { score: 4, emoji: "😫", label: "4-Very Tired" },
    { score: 5, emoji: "🥵", label: "5-Exhausted" }
  ];

  return `
    <div class="fatigue-grid">
      ${scale.map(item => `
        <button type="button" class="fatigue-btn ${selectedFatigueScore === item.score ? "selected" : ""}" data-score="${item.score}">
          <span class="emoji">${item.emoji}</span>
          <span>${item.label}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function renderStatus() {
  const container = document.getElementById("view-status");
  if (!container) return;

  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const history = (store.fatigueHistory || []).filter(h => (h.employee || "Legaspi, John Martin M.") === activeName);

  container.innerHTML = `
    <div class="card-stack">
      <div class="card">
        <div class="card-row-between">
          <div>
            <h3>Daily Fatigue Check-in — ${store.user?.shortName || activeName}</h3>
            <p class="subtext">${store.user?.dateLabel || "November 29, 2026"} • ${store.user?.role || "Crew"}</p>
          </div>
          <span class="pill-green">November 2026</span>
        </div>

        ${renderFatigueButtons()}

        <input type="text" id="fatigue-note-input" class="form-input" style="width:100%; margin:8px 0;" placeholder="Optional private note for HR (e.g., busy rush hour)..." />
        <button id="btn-submit-fatigue" class="btn-primary" style="width:100%;">Submit Daily Rating</button>
      </div>

      <div class="card">
        <h3>My Recent History (${activeName})</h3>
        ${history.length ? history.map(h => `
          <div class="history-row">
            <div>
              <strong>${h.date}</strong>
              ${h.note ? `<div class="subtext">"${h.note}"</div>` : ""}
            </div>
            <span class="${h.score >= 4 ? "pill-gray" : "pill-green"}" style="${h.score >= 4 ? "background:#fee2e2; color:#991b1b;" : ""}">
              Checked in as ${h.label}
            </span>
          </div>
        `).join("") : `<p class="subtext" style="margin-top:8px;">No check-ins recorded yet for ${activeName}.</p>`}

        <div class="privacy-banner">
          🔒 <strong>Confidentiality Policy (RA 10173):</strong> Select 1 to 5 to record your exhaustion. If you repeatedly rate <strong>4 or 5</strong>, authorized HR personnel will be notified privately to review your workload.
        </div>
      </div>
    </div>
  `;
}

function submitFatigueRating() {
  if (!selectedFatigueScore) {
    alert("Please tap a rating from 1 to 5 first.");
    return;
  }

  const labels = {
    1: "1 - Energetic",
    2: "2 - Good",
    3: "3 - Tired",
    4: "4 - Very Tired",
    5: "5 - Exhausted"
  };

  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const noteEl = document.getElementById("fatigue-note-input");
  const note = noteEl ? noteEl.value.trim() : "";

  const myHistory = (store.fatigueHistory || []).filter(h => (h.employee || "Legaspi, John Martin M.") === activeName);
  const prevScore = myHistory.length > 0 ? myHistory[0].score : 0;

  if (!store.fatigueHistory) store.fatigueHistory = [];
  store.fatigueHistory.unshift({
    employee: activeName,
    date: "Today (Nov 29)",
    score: selectedFatigueScore,
    label: labels[selectedFatigueScore],
    note
  });

  if (selectedFatigueScore >= 4 && prevScore >= 4) {
    if (!store.hrAlerts) store.hrAlerts = [];
    store.hrAlerts.unshift({
      id: Date.now(),
      employee: `${activeName} (${store.user?.role || "Crew"})`,
      detail: `Consecutive high fatigue ratings logged (${prevScore}/5 previously, ${selectedFatigueScore}/5 today).`,
      note: note || "No note provided.",
      time: "Just now"
    });
    alert(`Rating saved for ${activeName}! Consecutive high exhaustion detected — a private alert was sent to HR.`);
  } else {
    alert(`Daily fatigue check-in saved for ${activeName}!`);
  }

  selectedFatigueScore = null;
  saveStore();
  renderHome();
  renderStatus();
  renderManagerAlerts();
}

// ============================================================
// 5. CREW REWARDS SCREEN (PER ACTIVE ACCOUNT)
// ============================================================
function renderRewards() {
  const container = document.getElementById("view-rewards");
  if (!container) return;

  const activeName = store.user?.name || "Legaspi, John Martin M.";
  const points = store.user?.points || 0;
  const badges = store.badges || [];
  const perks = store.perks || [];
  const myLogs = (store.pointLogs || []).filter(log => log.employee === activeName);

  container.innerHTML = `
    <div class="points-banner">
      <p style="font-size:12px; opacity:0.9;">Available Reward Points — ${activeName}</p>
      <h2>${points} pts</h2>
      <span style="background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700;">
        ${points > 0 ? `★ ${store.user?.role || "Crew"} Recognition Active` : "Start earning points through shift attendance"}
      </span>
    </div>

    <div class="card-stack">
      <div class="card">
        <h3>Achievements / Badges</h3>
        ${badges.length ? `
          <div class="badges-grid">
            ${badges.map(b => `
              <div class="badge-card">
                <img src="${b.icon}" alt="${b.title}" />
                <div style="font-size:13px; font-weight:700;">${b.title}</div>
                <p class="subtext" style="margin-top:4px;">${b.desc}</p>
              </div>
            `).join("")}
          </div>
        ` : `<p class="subtext" style="margin-top:8px;">No badges unlocked yet.</p>`}
      </div>

      <div class="card">
        <h3>Benefits / Incentives</h3>
        ${perks.map(p => `
          <div class="perk-item">
            <div>
              <strong style="font-size:13px;">${p.title}</strong>
              <div class="subtext">${p.cost > 0 ? `${p.cost} points required` : "Free official record"}</div>
            </div>
            <button class="${p.cost > 0 ? "btn-primary" : "btn-subtle"} btn-redeem" data-id="${p.id}" data-cost="${p.cost}" data-title="${p.title}">
              ${p.action}
            </button>
          </div>
        `).join("")}
        <p class="subtext" style="margin-top:10px;">
          ⚖️ Rewards are automatically based on attendance and performance guidelines. Fatigue check-ins never deduct points.
        </p>
      </div>

      <div class="card">
        <h3>Recent Points Earned (${activeName})</h3>
        ${myLogs.length ? myLogs.map(log => `
          <div class="history-row">
            <div>
              <strong>${log.category}</strong>
              <div class="subtext">${log.reason} (${log.date})</div>
            </div>
            <span class="pill-green">+${log.points} pts</span>
          </div>
        `).join("") : `<p class="subtext" style="margin-top:8px;">No points logged yet for ${activeName}.</p>`}
      </div>
    </div>
  `;
}

// ============================================================
// 6. MANAGER / HR VIEWS (WITH HORIZONTAL & VERTICAL SCROLLBARS)
// ============================================================
function renderManagerScheduler() {
  const container = document.getElementById("view-mgr-scheduler");
  if (!container) return;

  const roster = store.crewRoster || [];
  const allShifts = (store.shifts || []).filter(s => !s.offDuty);

  const filteredShifts = selectedMgrCrew === "ALL"
    ? allShifts
    : allShifts.filter(s => (s.crew || "Legaspi, John Martin M.") === selectedMgrCrew);

  const selectedEmpObj = roster.find(r => r.name === selectedMgrCrew);
  const empPoints = selectedEmpObj
    ? selectedEmpObj.points
    : roster.reduce((sum, r) => sum + (r.points || 0), 0);

  const rosterOptions = roster.length
    ? roster.map(emp => `<option value="${emp.name}">${emp.name} (${emp.station})</option>`).join("")
    : `<option value="Legaspi, John Martin M.">Legaspi, John Martin M. (Server / Dining)</option>`;

  container.innerHTML = `
    <!-- 1. TOP CARD: Assign Advance Shift Form -->
    <div class="card">
      <div class="card-row-between">
        <div>
          <h3>Assign Advance Shift (12-Hour Rest Rule Active)</h3>
          <p class="subtext">Schedule upcoming December shifts in advance. Automatically blocks duplicate shifts and short-rest turnarounds (&lt; 12 hrs).</p>
        </div>
        <span class="pill-green">12-Hr Guard Active</span>
      </div>

      <div class="form-grid" style="margin-top: 12px;">
        <label>Assign To Employee:
          <select id="sched-crew" class="form-input">
            ${rosterOptions}
          </select>
        </label>
        <label>Station / Role:
          <select id="sched-station" class="form-input">
            <option value="Server / Dining">Server / Dining</option>
            <option value="Shift Lead">Shift Lead</option>
            <option value="Kitchen Crew">Kitchen Crew</option>
            <option value="Barista / Drinks">Barista / Drinks</option>
            <option value="Cashier">Cashier</option>
          </select>
        </label>
        <label>Date:
          <input type="date" id="sched-date" value="2026-12-14" class="form-input" />
        </label>
        <label>Start Time:
          <input type="time" id="sched-start" value="08:00" class="form-input" />
        </label>
        <label>End Time:
          <input type="time" id="sched-end" value="16:00" class="form-input" />
        </label>
      </div>
      <button id="btn-add-shift" class="btn-primary">Publish Advance Shift</button>
      <div id="sched-feedback" class="feedback-banner hidden"></div>
    </div>

    <!-- 2. BOTTOM CARD: Crew Roster & Scrollable Data Inspector -->
    <div class="card" style="margin-top: 16px;">
      <div class="card-row-between">
        <div>
          <h3>Crew Roster & Employee Data Inspector</h3>
          <p class="subtext">Select a team member below to inspect their Nov–Dec shifts, points, and rest compliance.</p>
        </div>
        <span class="pill-green">${roster.length || 5} Active Crew</span>
      </div>

      <div class="crew-scroll-bar">
        <button type="button" class="crew-chip ${selectedMgrCrew === "ALL" ? "active" : ""}" data-crew="ALL">
          👥 All Crew (${allShifts.length} shifts)
        </button>
        ${roster.map(emp => `
          <button type="button" class="crew-chip ${selectedMgrCrew === emp.name ? "active" : ""}" data-crew="${emp.name}">
            ${emp.name.split(",")[0]} • ${emp.station.split("/")[0].trim()}
          </button>
        `).join("")}
      </div>

      <div class="emp-summary-strip">
        <div class="kpi-mini-box">
          <strong>${filteredShifts.length}</strong>
          <span>Scheduled Shifts</span>
        </div>
        <div class="kpi-mini-box">
          <strong>${empPoints} pts</strong>
          <span>${selectedMgrCrew === "ALL" ? "Total Team Points" : "Employee Points"}</span>
        </div>
        <div class="kpi-mini-box">
          <strong>100%</strong>
          <span>12-Hr Rest Met</span>
        </div>
      </div>

      <div class="scrollable-data-box">
        ${filteredShifts.length ? filteredShifts.map(s => `
          <div class="shift-item" style="background:#fff; padding:10px 12px; border-radius:10px; margin-bottom:8px; border:1px solid var(--border);">
            <div>
              <strong>${s.date} (${s.dayLabel})</strong> • ${formatTime12(s.start)} – ${formatTime12(s.end)}
              <div class="subtext">
                <strong>${s.crew || "Legaspi, John Martin M."}</strong> • Station: ${s.station}
              </div>
            </div>
            <span class="badge-green">✓ Rest Met</span>
          </div>
        `).join("") : `<p class="subtext" style="padding:12px; text-align:center;">No active shifts assigned to this employee yet.</p>`}
      </div>
    </div>
  `;
}

function addShift() {
  const crew = document.getElementById("sched-crew")?.value || "Legaspi, John Martin M.";
  const date = document.getElementById("sched-date").value;
  const start = document.getElementById("sched-start").value;
  const end = document.getElementById("sched-end").value;
  const station = document.getElementById("sched-station").value;

  if (!date || !start || !end) return;

  if (end <= start) {
    showShiftFeedback("⛔ End time must be later than start time.", "error");
    return;
  }

  const newStartMs = new Date(`${date}T${start}:00`).getTime();
  const newEndMs = new Date(`${date}T${end}:00`).getTime();
  const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

  let blockReason = null;

  for (const s of (store.shifts || [])) {
    if (s.offDuty || !s.start || !s.end) continue;
    if ((s.crew || "Legaspi, John Martin M.") !== crew) continue;

    if (s.date === date) {
      blockReason = `⛔ Blocked: ${crew} already has a shift on ${getDayLabel(date)} (${formatTime12(s.start)} – ${formatTime12(s.end)}).`;
      break;
    }

    const existingStartMs = new Date(`${s.date}T${s.start}:00`).getTime();
    const existingEndMs = new Date(`${s.date}T${s.end}:00`).getTime();

    if (newStartMs >= existingEndMs && (newStartMs - existingEndMs) < TWELVE_HOURS_MS) {
      const hrs = Math.round(((newStartMs - existingEndMs) / (1000 * 60 * 60)) * 10) / 10;
      blockReason = `⛔ Blocked: Only ${hrs} hrs rest for ${crew} after ${s.dayLabel} shift. Minimum 12 hours required.`;
      break;
    }

    if (existingStartMs >= newEndMs && (existingStartMs - newEndMs) < TWELVE_HOURS_MS) {
      const hrs = Math.round(((existingStartMs - newEndMs) / (1000 * 60 * 60)) * 10) / 10;
      blockReason = `⛔ Blocked: Only ${hrs} hrs rest for ${crew} before ${s.dayLabel} shift. Minimum 12 hours required.`;
      break;
    }
  }

  if (blockReason) {
    showShiftFeedback(blockReason, "error");
    return;
  }

  const startHour = Number(start.split(":")[0]);
  const shiftType = startHour < 11 ? "Day Shift" : startHour < 14 ? "Mid Shift" : "Closing Shift";

  store.shifts.push({
    id: Date.now(),
    date,
    dayLabel: getDayLabel(date),
    start,
    end,
    type: shiftType,
    station,
    crew,
    restMet: true
  });

  store.shifts.sort((a, b) => a.date.localeCompare(b.date));
  saveStore();
  renderManagerScheduler();
  renderSchedules();
  renderHome();

  showShiftFeedback(`✅ Advance shift published for ${crew} on ${date} (${formatTime12(start)} – ${formatTime12(end)}).`, "success");
}

function showShiftFeedback(message, type) {
  const feedback = document.getElementById("sched-feedback");
  if (!feedback) return;
  feedback.classList.remove("hidden", "error", "success");
  feedback.classList.add(type);
  feedback.textContent = message;
}

function renderManagerAlerts() {
  const container = document.getElementById("view-mgr-alerts");
  if (!container) return;

  const alerts = store.hrAlerts || [];
  container.innerHTML = `
    <div class="card">
      <h3>Confidential HR Burnout Alerts</h3>
      <p class="subtext" style="margin-bottom:12px;">Restricted to authorized HR personnel. Triggered automatically when a crew member logs consecutive 4 or 5 exhaustion ratings.</p>
      <div class="scrollable-data-box">
        ${alerts.length ? alerts.map(a => `
          <div class="privacy-banner" style="border-left-color:#ea580c; background:#fff7ed; margin-top:0; margin-bottom:10px;">
            <strong>⚠️ ${a.employee}</strong> • <span class="subtext">${a.time}</span>
            <div style="margin:4px 0;">${a.detail}</div>
            <div class="subtext">Crew Note: "${a.note}"</div>
          </div>
        `).join("") : `<div class="placeholder-card">No burnout alerts triggered yet. Submit consecutive 4 or 5 ratings in Crew View > Status to test.</div>`}
      </div>
    </div>
  `;
}

function renderManagerTrades() {
  const container = document.getElementById("view-mgr-trades");
  if (!container) return;

  const trades = store.tradeRequests || [];
  container.innerHTML = `
    <div class="card">
      <div class="card-row-between">
        <div>
          <h3>Shift Trade Approval Queue</h3>
          <p class="subtext">Review coworker swap requests. Approving automatically updates the assigned crew member on the schedule.</p>
        </div>
        <span class="pill-green">${trades.filter(t => t.status.includes("Pending")).length} Pending</span>
      </div>

      <div class="scrollable-data-box" style="margin-top:12px;">
        ${trades.length ? trades.map(t => {
          const isPending = t.status.includes("Pending");
          const isApproved = t.status.includes("Approved");
          const badgeStyle = isApproved
            ? "background:#dcfce7; color:#166534;"
            : isPending
              ? "background:#fef3c7; color:#92400e;"
              : "background:#fee2e2; color:#991b1b;";

          return `
            <div class="shift-item" style="background:#fff; padding:12px 14px; border-radius:10px; margin-bottom:10px; border:1px solid var(--border); flex-wrap:wrap; gap:10px;">
              <div style="flex:1; min-width:220px;">
                <strong>${t.shift}</strong>
                <div style="font-size:13px; color:var(--primary); font-weight:700; margin:2px 0;">→ Swap with: ${t.coworker}</div>
                <div class="subtext">Reason: "${t.reason}"</div>
              </div>

              <div style="display:flex; align-items:center; gap:6px;">
                ${isPending ? `
                  <button type="button" class="btn-primary btn-trade-action" data-id="${t.id}" data-action="approve" style="padding:6px 12px; font-size:12px;">✓ Approve</button>
                  <button type="button" class="btn-subtle btn-trade-action" data-id="${t.id}" data-action="reject" style="padding:6px 12px; font-size:12px; color:#991b1b; border-color:#fecaca;">✕ Reject</button>
                ` : `
                  <span class="badge-green" style="${badgeStyle}">${t.status}</span>
                `}
              </div>
            </div>
          `;
        }).join("") : `<div class="placeholder-card">No shift trade requests yet. Click "Request Swap" in Crew View.</div>`}
      </div>
    </div>
  `;
}

function handleTradeDecision(tradeId, action) {
  const trade = (store.tradeRequests || []).find(t => t.id === tradeId);
  if (!trade) return;

  if (action === "approve") {
    trade.status = "Approved ✓";

    // Automatically transfer the shift to the replacement coworker in store.shifts
    const dateMatch = trade.shift.match(/^(\d{4}-\d{2}-\d{2})/);
    const newCrewName = trade.coworker.split(" (")[0].trim();

    if (dateMatch && newCrewName) {
      const targetDate = dateMatch[1];
      const existingNewCrewOff = (store.shifts || []).find(s => s.date === targetDate && s.crew === newCrewName && s.offDuty);
      const originalShift = (store.shifts || []).find(s => s.date === targetDate && !s.offDuty && trade.shift.includes(s.crew));

      if (originalShift) {
        const oldCrewName = originalShift.crew;
        originalShift.crew = newCrewName;

        // Mark original requester as Off Duty on that date, and remove Off Duty from replacement crew
        if (existingNewCrewOff) {
          existingNewCrewOff.crew = oldCrewName;
        }
      }
    }
  } else {
    trade.status = "Rejected ✕";
  }

  saveStore();
  renderManagerTrades();
  renderManagerScheduler();
  renderSchedules();
  renderHome();
}

function renderManagerRewards() {
  const container = document.getElementById("view-mgr-rewards");
  if (!container) return;

  const roster = store.crewRoster || [];
  const logs = store.pointLogs || [];

  const rosterOptions = roster.length
    ? roster.map(emp => `<option value="${emp.name}">${emp.name} (${emp.station} • ${emp.points} pts)</option>`).join("")
    : `<option value="Venturina, Yam Inri A.">Venturina, Yam Inri A. (Cashier)</option>`;

  container.innerHTML = `
    <div class="card">
      <div class="card-row-between">
        <div>
          <h3>Award Performance & Cashier Upsize Points</h3>
          <p class="subtext">Recognize verified attendance, shift coverage, and cashier drink upsizing milestones.</p>
        </div>
        <span class="pill-green">Fair Reward Rules Active</span>
      </div>

      <div class="form-grid" style="margin-top: 12px;">
        <label>Employee:
          <select id="award-employee" class="form-input">
            ${rosterOptions}
          </select>
        </label>

        <label>Recognition Milestone / Category:
          <select id="award-category" class="form-input">
            <option value="Cashier Drink Upsize Goal (+50 pts)" data-pts="50">🥤 Cashier Drink Upsize Goal (+50 pts)</option>
            <option value="Top Daily Upsize & Add-On Sales (+100 pts)" data-pts="100">🍟 Top Daily Upsize & Add-On Sales (+100 pts)</option>
            <option value="Shift Coverage / Reliability (+50 pts)" data-pts="50">🤝 Shift Coverage / Reliability (+50 pts)</option>
            <option value="Perfect Attendance Bonus (+150 pts)" data-pts="150">⭐ Perfect Attendance Bonus (+150 pts)</option>
            <option value="Star Performer Recognition (+100 pts)" data-pts="100">🏆 Star Performer Recognition (+100 pts)</option>
          </select>
        </label>

        <label style="grid-column: 1 / -1;">Verified Reason / POS Reference (Required for Audit):
          <input type="text" id="award-reason" class="form-input" placeholder="e.g., 16 Large Drink Upsizes & 9 Meal Add-Ons recorded on Cashier POS #1" />
        </label>
      </div>

      <button id="btn-award-points" class="btn-primary">Credit Reward Points</button>
      <div id="award-feedback" class="feedback-banner hidden"></div>

      <div class="privacy-banner" style="margin-top: 14px;">
        ⚖️ <strong>Fair Reward Safeguard:</strong> All point awards require a documented operational reason. Confidential fatigue check-in scores (1–5) are excluded from this module and never deduct employee points.
      </div>
    </div>

    <div class="card" style="margin-top: 16px;">
      <h3>Verified Points & Recognition Audit Log</h3>
      <div class="scrollable-data-box" style="margin-top:10px;">
        ${logs.length ? logs.map(item => `
          <div class="shift-item" style="background:#fff; padding:10px 12px; border-radius:10px; margin-bottom:8px; border:1px solid var(--border);">
            <div>
              <strong>${item.category}</strong> • <span class="subtext">${item.date}</span>
              <div class="subtext"><strong>${item.employee}</strong>: "${item.reason}"</div>
            </div>
            <span class="badge-green">+${item.points} pts</span>
          </div>
        `).join("") : `<div class="placeholder-card">No reward points awarded yet.</div>`}
      </div>
    </div>
  `;
}

function awardCrewPoints() {
  const empSelect = document.getElementById("award-employee");
  const catSelect = document.getElementById("award-category");
  const reasonInput = document.getElementById("award-reason");
  const feedback = document.getElementById("award-feedback");

  if (!catSelect || !reasonInput) return;

  const employeeName = empSelect ? empSelect.value : "Venturina, Yam Inri A.";
  const selectedOption = catSelect.options[catSelect.selectedIndex];
  const points = Number(selectedOption.dataset.pts || 50);
  const category = selectedOption.value.replace(/\s*\(\+\d+\s*pts\)/, "");
  const reason = reasonInput.value.trim();

  if (!reason) {
    if (feedback) {
      feedback.classList.remove("hidden", "success");
      feedback.classList.add("error");
      feedback.textContent = "⛔ Please enter a verified reason or POS upsize count before awarding points.";
    }
    return;
  }

  const rosterEmp = (store.crewRoster || []).find(r => r.name === employeeName);
  if (rosterEmp) {
    rosterEmp.points = (rosterEmp.points || 0) + points;
  }

  if (store.user && store.user.name === employeeName) {
    store.user.points = (store.user.points || 0) + points;
  }

  if (!store.pointLogs) store.pointLogs = [];
  store.pointLogs.unshift({
    id: Date.now(),
    employee: employeeName,
    category,
    reason,
    points,
    date: "Nov 29, 2026"
  });

  saveStore();
  renderManagerRewards();
  renderManagerScheduler();
  renderRewards();
  renderHome();

  const updatedFeedback = document.getElementById("award-feedback");
  if (updatedFeedback) {
    updatedFeedback.classList.remove("hidden", "error");
    updatedFeedback.classList.add("success");
    updatedFeedback.textContent = `✅ Credited +${points} pts to ${employeeName} for ${category}!`;
  }
}

// ============================================================
// DELEGATED LISTENERS & BOOT
// ============================================================
document.addEventListener("change", (e) => {
  if (e.target.id === "account-switcher") {
    switchAccount(e.target.value);
  }
});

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

  if (e.target.closest("#btn-add-shift")) {
    addShift();
    return;
  }

  if (e.target.closest("#btn-award-points")) {
    awardCrewPoints();
    return;
  }

  const crewChip = e.target.closest(".crew-chip");
  if (crewChip) {
    selectedMgrCrew = crewChip.dataset.crew;
    renderManagerScheduler();
    return;
  }

  const fatigueBtn = e.target.closest(".fatigue-btn");
  if (fatigueBtn) {
    selectedFatigueScore = Number(fatigueBtn.dataset.score);
    renderHome();
    renderStatus();
    return;
  }

  if (e.target.closest("#btn-submit-fatigue")) {
    submitFatigueRating();
    return;
  }

  const redeemBtn = e.target.closest(".btn-redeem");
  if (redeemBtn) {
    const cost = Number(redeemBtn.dataset.cost);
    const title = redeemBtn.dataset.title;
    if (cost === 0) {
      alert(`Downloading: ${title}`);
      return;
    }
    if ((store.user?.points || 0) < cost) {
      alert("Not enough reward points yet!");
      return;
    }
    store.user.points -= cost;
    const rosterEmp = (store.crewRoster || []).find(r => r.name === store.user.name);
    if (rosterEmp) rosterEmp.points = store.user.points;
    saveStore();
    renderRewards();
    renderHome();
    alert(`Redeemed ${title}! (-${cost} pts)`);
    return;
  }

  const switchTab = e.target.closest(".switch-tab");
  if (switchTab) {
    document.querySelectorAll(".switch-tab").forEach(t => t.classList.remove("active"));
    switchTab.classList.add("active");
    const isMonthly = switchTab.dataset.mode === "monthly";
    document.getElementById("weekly-panel").classList.toggle("hidden", isMonthly);
    document.getElementById("monthly-panel").classList.toggle("hidden", !isMonthly);
    document.getElementById("sched-heading").textContent = isMonthly ? "Monthly Schedule" : "Weekly Schedule";
    document.getElementById("sched-sub").textContent = isMonthly ? "November – December 2026" : "Nov 1 – Dec 12, 2026";
    return;
  }

  const monthBtn = e.target.closest(".cal-month-btn");
  if (monthBtn) {
    selectedCalMonth = monthBtn.dataset.month;
    selectedCalDay = 1;
    document.querySelectorAll(".cal-month-btn").forEach(b => {
      b.style.background = b.dataset.month === selectedCalMonth ? "var(--primary)" : "";
      b.style.color = b.dataset.month === selectedCalMonth ? "#fff" : "";
    });
    renderMonthlyCalendar();
    renderCalDetail(selectedCalDay);
    return;
  }

  const calCell = e.target.closest(".cal-cell");
  if (calCell && calCell.dataset.day) {
    selectedCalDay = Number(calCell.dataset.day);
    renderMonthlyCalendar();
    renderCalDetail(selectedCalDay);
    return;
  }

if (e.target.closest("#btn-open-trade")) {
    tradeCalMonth = "2026-12";
    selectedTradeDate = null;
    renderTradeCalendar();
    document.getElementById("trade-modal").classList.remove("hidden");
    return;
  }

  const tradeMonthBtn = e.target.closest(".trade-month-btn");
  if (tradeMonthBtn) {
    tradeCalMonth = tradeMonthBtn.dataset.month;
    selectedTradeDate = null;
    renderTradeCalendar();
    return;
  }

  const tradeDateCell = e.target.closest("[data-trade-date]");
  if (tradeDateCell) {
    selectedTradeDate = tradeDateCell.dataset.tradeDate;
    renderTradeCalendar();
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
    if (!store.tradeRequests) store.tradeRequests = [];
    store.tradeRequests.unshift({ id: Date.now(), shift, coworker, reason, status: "Pending HR/Manager Review" });
    saveStore();
    renderManagerTrades();
    document.getElementById("trade-modal").classList.add("hidden");
    alert("Shift trade request submitted!");
    return;
  }

  const tradeActionBtn = e.target.closest(".btn-trade-action");
  if (tradeActionBtn) {
    handleTradeDecision(Number(tradeActionBtn.dataset.id), tradeActionBtn.dataset.action);
    return;
  }

});

function bootApp() {
  if (!store || !store.user || !store.accounts) {
    store = getInitialTemplate();
    saveStore();
  }

  const switcher = document.getElementById("account-switcher");
  if (switcher && store.activeAccountId) {
    switcher.value = store.activeAccountId;
  }

  renderHome();
  renderSchedules();
  renderStatus();
  renderRewards();
  renderManagerScheduler();
  renderManagerAlerts();
  renderManagerTrades();
  renderManagerRewards();

  setRole(store.role || "crew", store.activeView || "home");
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}