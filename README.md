# KumuStaff — An Integrated Employee Scheduling, Well-Being & Rewards Management System

> **Interactive Front-End Prototype (Crew Mobile App & Manager/HR Portal)**  
> Developed for Strategic Innovation and Organizational Development — Polytechnic University of the Philippines (PUP)

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-1d63b8?style=for-the-badge)](https://martnx.github.io/kumustaff-prototype/)
[![Project Proposal](https://img.shields.io/badge/Project_Proposal-Google_Docs-4285F4?style=for-the-badge)](https://docs.google.com/document/d/1B0BXrVq6fcO4jDtJJxDLNy0gDi21To1opVCWYqcJU3o/edit?usp=sharing)
[![Tech Stack](https://img.shields.io/badge/Stack-HTML5_%7C_CSS3_%7C_Vanilla_JS-17a398?style=for-the-badge)](#project-architecture)

---

## Overview

**KumuStaff** is an HR technology solution designed for medium-to-large restaurants, cafés, and fast-food branches in the Philippines. It unifies three core workforce operations into one mobile-first platform:

1. **Employee Scheduling & Shift-Conflict Prevention:** Enables managers to prepare advance schedules while automatically blocking duplicate assignments and short-rest turnarounds (`< 12 hours` between shifts), alongside crew shift-trade requests.
2. **Confidential Employee Well-Being Monitoring (`RA 10173`):** Provides a daily 1-to-5 work exhaustion check-in scale. Repeated high exhaustion ratings (`4` or `5`) trigger private alerts exclusively for authorized HR personnel to review workloads without supervisor bias.
3. **Automated & Fair Rewards Management:** Recognizes attendance, punctuality, and reliability with automated email notifications, reward points, digital certificates, and store perks—while keeping HR-approved leaves excused and ensuring fatigue ratings never penalize reward eligibility.

---

## Project Documentation & Links

* 🌐 **Live Interactive Prototype:** [https://martnx.github.io/kumustaff-prototype/](https://martnx.github.io/kumustaff-prototype/)
* 📄 **Group Concept Paper / Project Proposal:** [KumuStaff — Concept Revision (Google Docs)](https://docs.google.com/document/d/1B0BXrVq6fcO4jDtJJxDLNy0gDi21To1opVCWYqcJU3o/edit?usp=sharing)

---

## Prototype Features

### 1. Frontline Crew View (`Crew View`)
* **Home Overview:** Personalized greeting, upcoming shift card with rest-period verification (`✓ Required Rest Met`), quick 1-to-5 exhaustion check-in, and achievement snapshot.
* **Weekly & Monthly Schedules:** Switch between chronological weekly shift cards and an interactive **December 2026** calendar with multi-day shift highlights, rest-day tags, turnaround indicators, and a **Request Trade** modal.
* **My Status (Well-Being Check-In):** Interactive 1-to-5 fatigue scale with optional private HR notes, recent check-in history, and Data Privacy Act (`RA 10173`) transparency notices.
* **My Rewards:** Tracks available reward points, custom SVG badges (*Perfect Attendance* and *Star Performer*), and instant perk redemptions (Free Meal Voucher, Digital Certificate of Appreciation).

### 2. Manager & HR Portal (`Manager / HR`)
* **Smart Shift Planner & Anti-Spam Validator:** Prevents duplicate same-day shift publishing, invalid time ranges, and quick-turnaround schedules with fewer than 12 hours of rest.
* **Confidential HR Burnout Alerts:** Displays automated HR-only alerts when consecutive `4` or `5` exhaustion scores are logged.
* **Shift Trade Approvals:** Centralizes shift-swap requests submitted by crew members.

### 3. Presentation & Demo Controls
* **Empty State:** Resets the workspace to a blank slate to demonstrate onboarding for a brand-new branch or employee.
* **Load Demo:** Populates sample December 2026 shifts, calendar markers, fatigue history, and badges from `js/demo-data.js`.

---

## Target KPI Benchmarks (Year 1)

| KPI Category | Metric Definition | Year 1 Target |
| :--- | :--- | :--- |
| **Schedule Conflict Reduction** | Reduction in quick-turnaround violations and shift conflicts per month | **≥ 80%** reduction within 60 days |
| **Employee Well-Being** | Post-shift check-in participation & HR follow-up on consecutive high ratings | **≥ 75%** participation; **100%** HR follow-up within 48 hrs |
| **Reward Participation** | Employees receiving incentives with zero unfair leave disqualifications | **≥ 65%** monthly participation; **0** leave penalty conflicts |
| **Workforce Retention** | Reduction in quarterly employee turnover and unscheduled absences | **≥ 20%** reduction in quarterly turnover |

---

## Project Architecture

```text
kumustaff-prototype/
├── index.html                  # Responsive dual-role shell & modal templates
├── README.md                   # Project documentation & proposal reference
├── css/
│   ├── base.css                # CSS variables, typography & mobile/desktop breakpoints
│   └── components.css          # Cards, calendar grid, fatigue scale, badges & modals
├── js/
│   ├── demo-data.js            # Modular config for Empty vs. Demo Mode (December 2026)
│   ├── state.js                # Client-side state persistence (localStorage)
│   └── app.js                  # View routing, rest-period rules & UI rendering
└── assets/
    ├── logo.svg                # Custom KumuStaff vector monogram
    └── badges/
        ├── perfect-attendance.svg
        └── star-performer.svg
