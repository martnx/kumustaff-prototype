// ============================================================
// KUMUSTAFF MASTER SEED DATA — FULL NOVEMBER & DECEMBER 2026
// All 5 Crew Members have a complete 30-day Nov + 12-day Dec schedule
// ============================================================

function buildFullRosterShifts() {
  const schedules = [
    {
      crew: "Legaspi, John Martin M.",
      station: "Server / Dining",
      offDaysOfWeek: [0, 4], // Off Sun & Thu
      pattern: [
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "14:00", end: "22:00", type: "Closing Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" }
      ]
    },
    {
      crew: "Dichos, Herjean Sheena H.",
      station: "Shift Lead",
      offDaysOfWeek: [1, 5], // Off Mon & Fri
      pattern: [
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "14:00", end: "22:00", type: "Closing Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" }
      ]
    },
    {
      crew: "Padayhag, Jedlar C.",
      station: "Kitchen Crew",
      offDaysOfWeek: [2, 6], // Off Tue & Sat
      pattern: [
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "14:00", end: "22:00", type: "Closing Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" }
      ]
    },
    {
      crew: "Tagurmacon, Stephano R.",
      station: "Barista / Drinks",
      offDaysOfWeek: [0, 3], // Off Sun & Wed
      pattern: [
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "14:00", end: "22:00", type: "Closing Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" }
      ]
    },
    {
      crew: "Venturina, Yam Inri A.",
      station: "Cashier",
      offDaysOfWeek: [1, 4], // Off Mon & Thu
      pattern: [
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" },
        { start: "08:00", end: "16:00", type: "Day Shift" },
        { start: "14:00", end: "22:00", type: "Closing Shift" },
        { start: "12:00", end: "20:00", type: "Mid Shift" }
      ]
    },
    {
      crew: "Store Manager / HR Admin",
      station: "Branch Management & HR",
      offDaysOfWeek: [0, 6], // Off Sun & Sat (standard Mon–Fri admin schedule)
      pattern: [
        { start: "09:00", end: "18:00", type: "Admin / Floor Supervision" },
        { start: "09:00", end: "18:00", type: "Admin / Floor Supervision" },
        { start: "10:00", end: "19:00", type: "Mid Supervision Shift" },
        { start: "09:00", end: "18:00", type: "Admin / Floor Supervision" },
        { start: "09:00", end: "18:00", type: "Admin / HR Audit Shift" }
      ]
    }
  ];

  const allShifts = [];
  let idCounter = 1000;

  // Generate all 30 days of November 2026 + Advance Dec 1–12, 2026
  const dateRanges = [
    { year: 2026, month: 11, days: 30 },
    { year: 2026, month: 12, days: 12 }
  ];

  for (const emp of schedules) {
    let workDayIndex = 0;

    for (const range of dateRanges) {
      for (let day = 1; day <= range.days; day++) {
        const dateStr = `${range.year}-${String(range.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const dateObj = new Date(`${dateStr}T00:00:00`);
        const dowNum = dateObj.getDay(); // 0 = Sun ... 6 = Sat
        const dowShort = dateObj.toLocaleDateString("en-US", { weekday: "short" });
        const dayLabel = `${dowShort} ${day}`;

        if (emp.offDaysOfWeek.includes(dowNum)) {
          allShifts.push({
            id: idCounter++,
            date: dateStr,
            dayLabel,
            offDuty: true,
            crew: emp.crew
          });
        } else {
          const slot = emp.pattern[workDayIndex % emp.pattern.length];
          workDayIndex++;
          allShifts.push({
            id: idCounter++,
            date: dateStr,
            dayLabel,
            start: slot.start,
            end: slot.end,
            type: slot.type,
            station: emp.station,
            restMet: true,
            crew: emp.crew
          });
        }
      }
    }
  }

  return allShifts;
}

const DEMO_TEMPLATE = {
  activeAccountId: "emp-1",

  // 6 Switchable Accounts (5 Crew Members + 1 Store Manager / HR Admin)
  accounts: [
    { id: "emp-1", name: "Legaspi, John Martin M.", shortName: "Martin", role: "Server / Dining", accountType: "crew", branch: "Cubao Branch #04", points: 400 },
    { id: "emp-2", name: "Dichos, Herjean Sheena H.", shortName: "Herjean", role: "Shift Lead", accountType: "crew", branch: "Cubao Branch #04", points: 450 },
    { id: "emp-3", name: "Padayhag, Jedlar C.", shortName: "Jedlar", role: "Kitchen Crew", accountType: "crew", branch: "Cubao Branch #04", points: 320 },
    { id: "emp-4", name: "Tagurmacon, Stephano R.", shortName: "Stephano", role: "Barista / Drinks", accountType: "crew", branch: "Cubao Branch #04", points: 380 },
    { id: "emp-5", name: "Venturina, Yam Inri A.", shortName: "Yam", role: "Cashier", accountType: "crew", branch: "Cubao Branch #04", points: 350 },
    { id: "mgr-1", name: "Store Manager / HR Admin", shortName: "Manager", role: "Branch Manager & HR", accountType: "manager", branch: "Cubao Branch #04", points: 0 }
  ],

  user: {
    name: "Legaspi, John Martin M.",
    shortName: "Martin",
    role: "Server / Dining",
    branch: "Cubao Branch #04",
    dateLabel: "November 29, 2026",
    points: 400
  },

  crewRoster: [
    { id: "emp-1", name: "Legaspi, John Martin M.", station: "Server / Dining", points: 400 },
    { id: "emp-2", name: "Dichos, Herjean Sheena H.", station: "Shift Lead", points: 450 },
    { id: "emp-3", name: "Padayhag, Jedlar C.", station: "Kitchen Crew", points: 320 },
    { id: "emp-4", name: "Tagurmacon, Stephano R.", station: "Barista / Drinks", points: 380 },
    { id: "emp-5", name: "Venturina, Yam Inri A.", station: "Cashier", points: 350 }
  ],

  // Full 30-day November 2026 + Advance December 1–12, 2026 for ALL 5 crew members
  shifts: buildFullRosterShifts(),

  calendarHighlights: {
    "2026-11": {
      30: { tag: "Holiday" }
    },
    "2026-12": {
      24: { tag: "Holiday" },
      25: { tag: "Christmas" },
      30: { tag: "Rizal Day" }
    }
  },

  // Fatigue Logs Tagged Per Employee
  fatigueHistory: [
    { employee: "Legaspi, John Martin M.", date: "Sun, Nov 29", score: 3, label: "3 - Tired", note: "Weekend dining rush & full table turnovers at Cubao branch" },
    { employee: "Legaspi, John Martin M.", date: "Fri, Nov 27", score: 2, label: "2 - Good", note: "Smooth morning dining floor shift" },
    { employee: "Dichos, Herjean Sheena H.", date: "Sun, Nov 29", score: 2, label: "2 - Good", note: "Managed floor rotation smoothly" },
    { employee: "Padayhag, Jedlar C.", date: "Sat, Nov 28", score: 4, label: "4 - Very Tired", note: "Heavy dinner prep volume on Fri/Sat nights" },
    { employee: "Tagurmacon, Stephano R.", date: "Sat, Nov 28", score: 3, label: "3 - Tired", note: "Afternoon drink rush" },
    { employee: "Venturina, Yam Inri A.", date: "Sun, Nov 22", score: 1, label: "1 - Energetic", note: "Well rested after day off" }
  ],

  badges: [
    { title: "Perfect Attendance (Nov 2026)", desc: "Zero unexcused absences & 100% punctual clock-ins!", icon: "assets/badges/perfect-attendance.svg" },
    { title: "Customer Service & Upsize Star (Nov 2026)", desc: "Recognized for top dining service & cashier drink upsizing!", icon: "assets/badges/star-performer.svg" }
  ],

  perks: [
    { id: "cert", title: "Digital Certificate of Appreciation (Nov 2026)", cost: 0, action: "View/Download" },
    { id: "meal", title: "Free Crew Meal Voucher (100 points)", cost: 100, action: "Redeem" },
    { id: "coffee", title: "Free Iced Coffee / Drink Pass (50 points)", cost: 50, action: "Redeem" }
  ],

  pointLogs: [
    { id: 1, employee: "Legaspi, John Martin M.", category: "Dining Service & Peak Rush Support", reason: "Zero customer wait complaints & full table turnaround support during weekend peak", points: 100, date: "Nov 29, 2026" },
    { id: 2, employee: "Dichos, Herjean Sheena H.", category: "Shift Lead Reliability Bonus", reason: "Zero rest-period violations across 4 November weekend rushes", points: 150, date: "Nov 28, 2026" },
    { id: 3, employee: "Tagurmacon, Stephano R.", category: "Barista Drink Upsize Goal", reason: "22 Seasonal Drink Upsizes during peak afternoon traffic", points: 100, date: "Nov 27, 2026" },
    { id: 4, employee: "Padayhag, Jedlar C.", category: "Kitchen Prep & Shift Coverage", reason: "Covered open prep shift with 14-hour rest gap verified", points: 100, date: "Nov 24, 2026" },
    { id: 5, employee: "Venturina, Yam Inri A.", category: "Cashier Drink Upsize & Add-On Sales", reason: "18 Large Drink Upsizes & 10 Combo Add-Ons verified on POS #1", points: 150, date: "Nov 22, 2026" }
  ],

  hrAlerts: [
    {
      id: 501,
      employee: "Padayhag, Jedlar C. (Kitchen Crew)",
      detail: "Logged consecutive 4/5 (Very Tired) ratings after consecutive dinner rush shifts.",
      note: "Heavy prep volume on Fri/Sat nights — requesting rotation to day prep.",
      time: "Nov 28, 2026"
    }
  ],

  tradeRequests: [
    {
      id: 601,
      shift: "2026-12-01 (Tue 1) — Legaspi, John Martin M.",
      coworker: "Venturina, Yam Inri A. (Off Duty — 16 hrs Rest Met ✓)",
      reason: "PUP Thesis Defense Day",
      status: "Pending HR/Manager Review"
    }
  ]
};