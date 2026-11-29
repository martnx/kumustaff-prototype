// ============================================================
// KUMUSTAFF EASY DEMO CONFIG (December 2026)
// ============================================================

const START_EMPTY = false;

const EMPTY_TEMPLATE = {
  user: { name: "Martin Legaspi", branch: "Cubao Store #04", dateLabel: "December 3, 2026", points: 0 },
  shifts: [],
  calendarHighlights: {},
  fatigueHistory: [],
  badges: [],
  perks: [
    { id: "cert", title: "Digital Certificate of Appreciation", cost: 0, action: "Download" },
    { id: "meal", title: "Free Meal Voucher (100 points)", cost: 100, action: "Redeem" }
  ],
  hrAlerts: [],
  tradeRequests: [],
  pointLogs: []
};

const DEMO_TEMPLATE = {
  user: {
    name: "Hev Abi",
    branch: "Tomas Morato Branch #04",
    dateLabel: "December 3, 2026",
    points: 350
  },
  pointLogs: [
  {
    id: 1,
    employee: "Martin",
    category: "Attendance & Punctuality",
    reason: "Zero late clock-ins & 100% shift attendance (Nov–Dec)",
    points: 150,
    date: "Dec 1, 2026"
  },
  {
    id: 2,
    employee: "Martin",
    category: "Cashier Upsize & Add-On Sales",
    reason: "Hit 15+ Large Drink Upsizes & Meal Add-Ons during lunch rush",
    points: 100,
    date: "Dec 2, 2026"
  },
  {
    id: 3,
    employee: "Martin",
    category: "Teamwork & Station Support",
    reason: "Covered closing cashier station during peak queue",
    points: 100,
    date: "Dec 3, 2026"
  }
],

  // Weekly & Monthly Shifts (December 2026)
  shifts: [
    { id: 1, date: "2026-12-01", dayLabel: "Tue 1", start: "08:00", end: "16:00", type: "Day Shift", station: "Cashier", restMet: true },
    { id: 2, date: "2026-12-02", dayLabel: "Wed 2", start: "12:00", end: "20:00", type: "Mid Shift", station: "Server", restMet: true },
    { id: 3, date: "2026-12-03", dayLabel: "Thu 3", start: "14:00", end: "22:00", type: "Closing Shift", station: "Kitchen Crew", restMet: true },
    { id: 4, date: "2026-12-04", dayLabel: "Fri 4", offDuty: true },
    { id: 5, date: "2026-12-05", dayLabel: "Sat 5", start: "08:00", end: "16:00", type: "Day Shift", station: "Cashier", restMet: true }
  ],

  // Monthly Calendar Indicators (December 2026)
  calendarHighlights: {
    1:  { tag: "Shift", dots: 1 },
    3:  { warn: true, tag: "Closing" },
    4:  { tag: "Rest" },
    7:  { range: "range-blue range-blue-start" },
    8:  { range: "range-blue" },
    9:  { range: "range-blue" },
    10: { range: "range-blue range-blue-end" },
    13: { tag: "Off" },
    15: { warn: true, tag: "Turnaround" },
    16: { range: "range-teal range-teal-start" },
    17: { range: "range-teal" },
    18: { range: "range-teal" },
    19: { range: "range-teal range-teal-end" },
    22: { warn: true, tag: "Short rest" },
    25: { tag: "Holiday", dots: 2 },
    28: { dots: 3 },
    30: { dots: 3 }
  },

  // Recent Fatigue Check-ins
  fatigueHistory: [
    { date: "Yesterday (Dec 2)", score: 3, label: "3 - Tired", note: "Busy dinner rush" },
    { date: "Tue, Dec 1", score: 2, label: "2 - Good", note: "" }
  ],

  // Earned Badges
  badges: [
    {
      title: "Perfect Attendance (Nov 2026)",
      desc: "You earned a digital certificate and 150 points!",
      icon: "assets/badges/perfect-attendance.svg"
    },
    {
      title: "Star Performer (This Month)",
      desc: "Recognized for great work and support!",
      icon: "assets/badges/star-performer.svg"
    }
  ],

  // Redeemable Incentives
  perks: [
    { id: "cert", title: "Digital Certificate of Appreciation", cost: 0, action: "View/Download" },
    { id: "meal", title: "Free Meal Voucher (100 points)", cost: 100, action: "Redeem" }
  ],

  hrAlerts: [],
  tradeRequests: []
};

