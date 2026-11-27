const VIEW_TITLES = {
  "home": "Home",
  "schedules": "My Schedules",
  "status": "My Status",
  "rewards": "My Rewards",
  "mgr-scheduler": "Smart Shift Planner",
  "mgr-alerts": "Confidential HR Burnout Alerts",
  "mgr-trades": "Shift Trade Approvals"
};

let selectedCalDay = 1;
let selectedFatigueScore = null;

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

  // Always render target view cleanly
  if (viewId === "home") renderHome();
  if (viewId === "schedules") renderSchedules();
  if (viewId === "status") renderStatus();
  if (viewId === "rewards") renderRewards();
  if (viewId === "mgr-scheduler") renderManagerScheduler();
  if (viewId === "mgr-alerts") renderManagerAlerts();
  if (viewId === "mgr-trades") renderManagerTrades();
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

// ============================================================
// 1. HOME SCREEN
// ============================================================
function renderHome() {
  const container = document.getElementById("view-home");
  if (!container) return;

  const shifts = store.shifts || [];
  const nextShift = shifts.find(s => !s.offDuty);
  const confirmedCount = shifts.filter(s => !s.offDuty).length;
  const topBadge = (store.badges || [])[0];
  const points = store.user?.points || 0;
  const checkInCount = (store.fatigueHistory || []).length;

  container.innerHTML = `
    <!-- Welcome Banner -->
    <div class="home-hero">
      <div>
        <h2>Hello, ${store.user?.name || "Martin"}!</h2>
        <p>${store.user?.dateLabel || "December 3, 2026"} • ${store.user?.branch || "Cubao Branch #04"}</p>
      </div>
      <span class="hero-status-pill">● Active Crew Member</span>
    </div>

    <div class="home-grid">
      <!-- Card 1: Your Next Shift -->
      <div class="card">
        <div class="card-row-between">
          <h3>Your Next Shift</h3>
          ${nextShift ? '<span class="pill-green">✓ Required Rest Met</span>' : '<span class="pill-gray">No Shifts</span>'}
        </div>

        ${nextShift ? `
          <div class="shift-highlight-box">
            <div class="shift-highlight-time">
              ${nextShift.dayLabel} • ${formatTime12(nextShift.start)} – ${formatTime12(nextShift.end)}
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
          <p class="subtext" style="margin: 12px 0;">No upcoming shifts assigned yet. Switch to <strong>Manager / HR</strong> to publish a shift or click <strong>Load Demo</strong>.</p>
        `}
      </div>

      <!-- Card 2: Quick Daily Exhaustion Check-In -->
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

      <!-- Card 3: Achievements & Weekly Snapshot (Spans Full Width on Desktop) -->
      <div class="card home-span-full">
        <div class="card-row-between">
          <h3>Your Achievements & Weekly Snapshot</h3>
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
          <p class="subtext" style="margin: 10px 0;">No badges unlocked yet. Complete your scheduled shifts on time to earn recognition!</p>
        `}

        <div class="kpi-mini-row">
          <div class="kpi-mini-box">
            <strong>${points} pts</strong>
            <span>Reward Points</span>
          </div>
          <div class="kpi-mini-box">
            <strong>${confirmedCount}</strong>
            <span>Shifts This Week</span>
          </div>
          <div class="kpi-mini-box">
            <strong>${checkInCount}</strong>
            <span>Wellness Logs</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// 2 & 3. SCHEDULES (WEEKLY + DECEMBER MONTHLY CALENDAR)
// ============================================================
function renderSchedules() {
  const weeklyPanel = document.getElementById("weekly-panel");
  const items = [...(store.shifts || [])].sort((a, b) => a.date.localeCompare(b.date));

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

  renderMonthlyCalendar();
  renderCalDetail(selectedCalDay);
}

function renderMonthlyCalendar() {
  const grid = document.getElementById("cal-days-grid");
  if (!grid) return;
  grid.innerHTML = "";

  // December 2026 starts on Tuesday (2 leading empty cells: Sun, Mon)
  for (let i = 0; i < 2; i++) {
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

  const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
  const dow = new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  const found = (store.shifts || []).find(s => s.date === dateStr && !s.offDuty);

  box.innerHTML = `
    <div class="timeline-row">
      <div class="timeline-date">
        <span class="subtext">${dow}</span>
        <strong>${day}</strong>
        <span class="subtext">Dec</span>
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

// ============================================================
// 4. STATUS SCREEN (1-5 FATIGUE CHECK-IN)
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

  const history = store.fatigueHistory || [];

  container.innerHTML = `
    <div class="card-stack">
      <div class="card">
        <div class="card-row-between">
          <div>
            <h3>Daily Fatigue Check-in</h3>
            <p class="subtext">${store.user?.dateLabel || "December 3, 2026"} • How are you feeling during your shifts?</p>
          </div>
          <span class="pill-green">This Week</span>
        </div>

        ${renderFatigueButtons()}

        <input type="text" id="fatigue-note-input" class="form-input" style="width:100%; margin:8px 0;" placeholder="Optional private note for HR (e.g., busy rush hour)..." />
        <button id="btn-submit-fatigue" class="btn-primary" style="width:100%;">Submit Daily Rating</button>
      </div>

      <div class="card">
        <h3>My Recent History</h3>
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
        `).join("") : `<p class="subtext" style="margin-top:8px;">No check-ins recorded yet.</p>`}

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

  const noteEl = document.getElementById("fatigue-note-input");
  const note = noteEl ? noteEl.value.trim() : "";
  const prevScore = (store.fatigueHistory || []).length > 0 ? store.fatigueHistory[0].score : 0;

  store.fatigueHistory.unshift({
    date: "Today (Dec 3)",
    score: selectedFatigueScore,
    label: labels[selectedFatigueScore],
    note
  });

  if (selectedFatigueScore >= 4 && prevScore >= 4) {
    store.hrAlerts.unshift({
      id: Date.now(),
      employee: `${store.user?.name || "Martin"} (${store.user?.branch || "Cubao #04"})`,
      detail: `Consecutive high fatigue ratings logged (${prevScore}/5 previously, ${selectedFatigueScore}/5 today).`,
      note: note || "No note provided.",
      time: "Just now"
    });
    alert("Rating saved! Consecutive high exhaustion detected — a private alert was sent to HR.");
  } else {
    alert("Daily fatigue check-in saved!");
  }

  selectedFatigueScore = null;
  saveStore();
  renderHome();
  renderStatus();
}

// ============================================================
// 5. REWARDS SCREEN
// ============================================================
function renderRewards() {
  const container = document.getElementById("view-rewards");
  if (!container) return;

  const points = store.user?.points || 0;
  const badges = store.badges || [];
  const perks = store.perks || [];

  container.innerHTML = `
    <div class="points-banner">
      <p style="font-size:12px; opacity:0.9;">Available Reward Points</p>
      <h2>${points} pts</h2>
      <span style="background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:999px; font-size:12px; font-weight:700;">
        ${points > 0 ? "★ Perfect Attendance – Certified!" : "Start earning points through shift attendance"}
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
    </div>
  `;
}

// ============================================================
// 6. MANAGER / HR VIEWS
// ============================================================
function renderManagerScheduler() {
  const container = document.getElementById("view-mgr-scheduler");
  if (!container) return;

  const activeShifts = (store.shifts || []).filter(s => !s.offDuty);

  container.innerHTML = `
    <div class="card">
      <h3>Assign New Shift (${store.user?.name || "Martin"})</h3>
      <p class="subtext">Automatically checks for overlapping shifts and enforces a 12-hour minimum rest period.</p>
      <div class="form-grid">
        <label>Date:
          <input type="date" id="sched-date" value="2026-12-04" class="form-input" />
        </label>
        <label>Station / Role:
          <select id="sched-station" class="form-input">
            <option value="Cashier">Cashier</option>
            <option value="Kitchen Crew">Kitchen Crew</option>
            <option value="Server">Server</option>
          </select>
        </label>
        <label>Start Time:
          <input type="time" id="sched-start" value="06:00" class="form-input" />
        </label>
        <label>End Time:
          <input type="time" id="sched-end" value="14:00" class="form-input" />
        </label>
      </div>
      <button id="btn-add-shift" class="btn-primary">Publish Shift</button>
      <div id="sched-feedback" class="feedback-banner hidden"></div>
    </div>

    <div class="card" style="margin-top: 16px;">
      <h3>Published December Store Schedule</h3>
      ${activeShifts.length ? activeShifts.map(s => `
        <div class="shift-item">
          <div>
            <strong>${s.dayLabel}</strong> • ${formatTime12(s.start)} – ${formatTime12(s.end)}
            <div style="font-size: 12px; color: #64748b;">Station: ${s.station}</div>
          </div>
          <span class="badge-green">✓ Rest Met</span>
        </div>
      `).join("") : `<p class="subtext">No shifts published yet.</p>`}
    </div>
  `;
}

function addShift() {
  const date = document.getElementById("sched-date").value;
  const start = document.getElementById("sched-start").value;
  const end = document.getElementById("sched-end").value;
  const station = document.getElementById("sched-station").value;
  const feedback = document.getElementById("sched-feedback");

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

    // 1. Block duplicate / same-day shift assignment
    if (s.date === date) {
      blockReason = `⛔ Blocked: Martin already has a shift on ${getDayLabel(date)} (${formatTime12(s.start)} – ${formatTime12(s.end)}).`;
      break;
    }

    const existingStartMs = new Date(`${s.date}T${s.start}:00`).getTime();
    const existingEndMs = new Date(`${s.date}T${s.end}:00`).getTime();

    // 2. Check rest gap after an earlier shift
    if (newStartMs >= existingEndMs && (newStartMs - existingEndMs) < TWELVE_HOURS_MS) {
      const hrs = Math.round(((newStartMs - existingEndMs) / (1000 * 60 * 60)) * 10) / 10;
      blockReason = `⛔ Blocked: Only ${hrs} hrs rest after ${s.dayLabel} shift. Minimum 12 hours required.`;
      break;
    }

    // 3. Check rest gap before a later shift
    if (existingStartMs >= newEndMs && (existingStartMs - newEndMs) < TWELVE_HOURS_MS) {
      const hrs = Math.round(((existingStartMs - newEndMs) / (1000 * 60 * 60)) * 10) / 10;
      blockReason = `⛔ Blocked: Only ${hrs} hrs rest before ${s.dayLabel} shift. Minimum 12 hours required.`;
      break;
    }
  }

  if (blockReason) {
    showShiftFeedback(blockReason, "error");
    return;
  }

  // Determine shift label automatically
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
    restMet: true
  });

  store.shifts.sort((a, b) => a.date.localeCompare(b.date));
  saveStore();
  renderManagerScheduler();
  renderSchedules();
  renderHome();

  showShiftFeedback(`✅ Shift published for ${getDayLabel(date)} (${formatTime12(start)} – ${formatTime12(end)}).`, "success");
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
      ${alerts.length ? alerts.map(a => `
        <div class="privacy-banner" style="border-left-color:#ea580c; background:#fff7ed; margin-bottom:10px;">
          <strong>⚠️ ${a.employee}</strong> • <span class="subtext">${a.time}</span>
          <div style="margin:4px 0;">${a.detail}</div>
          <div class="subtext">Crew Note: "${a.note}"</div>
        </div>
      `).join("") : `<div class="placeholder-card">No burnout alerts triggered yet. Submit consecutive 4 or 5 ratings in Crew View > Status to test.</div>`}
    </div>
  `;
}

function renderManagerTrades() {
  const container = document.getElementById("view-mgr-trades");
  if (!container) return;

  const trades = store.tradeRequests || [];
  container.innerHTML = `
    <div class="card">
      <h3>Shift Trade Approval Queue</h3>
      ${trades.length ? trades.map(t => `
        <div class="shift-item">
          <div>
            <strong>${t.shift}</strong> → Swap with <strong>${t.coworker}</strong>
            <div class="subtext">Reason: ${t.reason}</div>
          </div>
          <span class="badge-green">${t.status}</span>
        </div>
      `).join("") : `<div class="placeholder-card">No shift trade requests yet. Click "Request Trade" in Crew View > Schedules.</div>`}
    </div>
  `;
}

// ============================================================
// DELEGATED CLICK LISTENER & BOOT
// ============================================================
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
    document.getElementById("sched-sub").textContent = isMonthly ? "December 2026" : "Dec 1 – Dec 7, 2026";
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
    const sel = document.getElementById("trade-shift-select");
    const activeShifts = (store.shifts || []).filter(s => !s.offDuty);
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

window.addEventListener("DOMContentLoaded", () => {
  if (!store || !store.user) {
    store = getInitialTemplate(false);
    saveStore();
  }

  // Pre-render all screens immediately on load
  renderHome();
  renderSchedules();
  renderStatus();
  renderRewards();
  renderManagerScheduler();
  renderManagerAlerts();
  renderManagerTrades();

  // Always start cleanly on the saved role/view (defaults to Crew -> Home)
  setRole(store.role || "crew", store.activeView || "home");
});

