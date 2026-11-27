// ============================================================
// KUMUSTAFF EASY DEMO CONFIG (Edit your sample inputs here!)
// ============================================================

// Set to true to start completely EMPTY; set to false to load demo data
const START_EMPTY = false;

const EMPTY_TEMPLATE = {
  user: { name: "Martin Legaspi", branch: "Cubao Store #04", dateLabel: "October 29, 2026", points: 0 },
  shifts: [],
  calendarHighlights: {},
  fatigueHistory: [],
  badges: [],
  perks: [
    { id: "cert", title: "Digital Certificate of Appreciation", cost: 0, action: "Download" },
    { id: "meal", title: "Free Meal Voucher (100 points)", cost: 100, action: "Redeem" }
  ],
  hrAlerts: [],
  tradeRequests: []
};

const DEMO_TEMPLATE = {
  user: {
    name: "Martin",
    branch: "Cubao Branch #04",
    dateLabel: "October 29, 2026",
    points: 350
  },

  // Weekly & Monthly Shifts (Matches Wireframe Screens 2 & 3)
  shifts: [
    { id: 1, date: "2026-10-26", dayLabel: "Mon 26", start: "08:00", end: "16:00", type: "Day Shift", station: "Cashier", restMet: true },
    { id: 2, date: "2026-10-27", dayLabel: "Tue 27", start: "12:00", end: "20:00", type: "Mid Shift", station: "Server", restMet: true },
    { id: 3, date: "2026-10-28", dayLabel: "Wed 28", start: "14:00", end: "22:00", type: "Closing Shift", station: "Kitchen Crew", restMet: true },
    { id: 4, date: "2026-10-29", dayLabel: "Thu 29", offDuty: true },
    { id: 5, date: "2026-10-30", dayLabel: "Fri 30", start: "08:00", end: "16:00", type: "Day Shift", station: "Cashier", restMet: true }
  ],

  // Monthly Calendar Indicators (Matches Wireframe Screen 3)
  calendarHighlights: {
    6:  { warn: true, tag: "Turnaround" },
    7:  { range: "range-blue range-blue-start" },
    8:  { range: "range-blue" },
    9:  { range: "range-blue" },
    10: { range: "range-blue range-blue-end" },
    13: { warn: true, tag: "Rest" },
    16: { range: "range-teal range-teal-start" },
    17: { range: "range-teal" },
    18: { range: "range-teal" },
    19: { range: "range-teal range-teal-end" },
    20: { warn: true, tag: "Short rest" },
    25: { tag: "Off" },
    26: { tag: "Rest", dots: 1 },
    27: { warn: true, tag: "Rest" },
    30: { dots: 3 },
    31: { dots: 3 }
  },

  // Recent Fatigue Check-ins (Matches Wireframe Screen 4)
  fatigueHistory: [
    { date: "Yesterday", score: 3, label: "3 - Tired", note: "Busy dinner rush" },
    { date: "Tue, Oct 27", score: 2, label: "2 - Good", note: "" }
  ],

  // Earned Badges (Matches Wireframe Screen 5 using your SVGs)
  badges: [
    {
      title: "Perfect Attendance (Oct 2026)",
      desc: "You earned a digital certificate and 150 points!",
      icon: "assets/badges/perfect-attendance.svg"
    },
    {
      title: "Star Performer (This Month)",
      desc: "Recognized for great work and support!",
      icon: "assets/badges/star-performer.svg"
    }
  ],

  // Redeemable Incentives (Matches Wireframe Screen 5)
  perks: [
    { id: "cert", title: "Digital Certificate of Appreciation", cost: 0, action: "View/Download" },
    { id: "meal", title: "Free Meal Voucher (100 points)", cost: 100, action: "Redeem" }
  ],

  hrAlerts: [],
  tradeRequests: []
};