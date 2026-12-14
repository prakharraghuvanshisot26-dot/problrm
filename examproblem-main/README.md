# SkillSwap — Peer-to-Peer Skill Exchange & Time-Credit Platform

**Your knowledge is your currency.** Teach one hour. Learn one hour. Exchange knowledge, not money.

## Product Overview

SkillSwap is a peer-to-peer skill exchange platform for students. Every member starts with **10 time credits** and can spend credits to book 1-on-1 mentoring sessions or earn credits by teaching their own skills. Credits are held in escrow at booking time and transferred to the mentor only after the session is completed.

## Features

- **Public Landing Page**: Clear value proposition, live marketplace preview, 3-step explanation, and roll-number badge (`src/data/seedData.ts`).
- **Personalized Dashboard**: Live statistics (Available Credits, Sessions Completed, Upcoming Sessions, Skills Offered), credit flow chart, recommended skills, popular mentors, and recent activity.
- **Skill Marketplace**: 14 seeded peer offers across 13 categories with simultaneous search (skill title & mentor name), category & difficulty filters, credit/rating sorting, and `Fully Booked` status.
- **Session Booking Engine**: Validates sufficient balance, slot availability, past-slot rejection, max 3 active bookings, time overlap detection, and self-booking prevention before modifying state. Generates unique `SS-YYYY-NNNNN` booking IDs.
- **Credit Wallet & Ledger**: Reconciled double-entry style ledger (`startingCredits + sum(ledger) === balance`), internal platform reserve ledger for late-cancellation forfeitures, and CSV export.
- **My Sessions**: Tabbed management (`All`, `Upcoming`, `Completed`, `Cancelled`), time-based cancellation refunds (100% >= 2h before start, 50% rounded down < 2h before start), and 1–5 star ratings.
- **Mentor Desk**: Create new skill offers with validated future slots, view incoming learner bookings sorted by start time, and complete sessions at or after their scheduled start time.
- **Shared Demo Member System**: Instant switching between 4 demo members sharing the exact same LocalStorage dataset, plus a confirmed **Reset Demo Data** action in Settings.

## Technology Stack

- **Frontend**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Charts**: Recharts
- **State Management**: Zustand
- **Persistence**: LocalStorage (`skillswap_state_v1`)
- **Testing**: Vitest

## Setup Instructions

```bash
npm install
npm run dev
```

Run automated tests:

```bash
npm test
```

Build for production:

```bash
npm run build
```

## Demo Accounts

All 4 demo members start with **10 credits** and share a unified application dataset:

1. **Aditya Sharma** — Python and Web Development (`m-aditya`)
2. **Rahul Verma** — Graphic Design & Video Editing (`m-rahul`)
3. **Priya Singh** — UI/UX Design and Photography (`m-priya`)
4. **Arjun Mehta** — Communication and Public Speaking (`m-arjun`)

Switch accounts anytime using the profile dropdown in the top bar or in **Settings**.

## Business Logic Architecture

All domain rules live in modular services under `src/services/`:

- `walletService.ts`: Central credit ledger (`Booking`, `Refund`, `Earning`) and `reserveLedger` accounting.
- `bookingService.ts`: Atomic booking validation and unique `SS-YYYY-NNNNN` ID generation.
- `sessionService.ts`: Cancellation refund calculation and mentor session completion guards.
- `marketplaceService.ts`: Simultaneous filtering/sorting and Mentor Desk offer creation.
- `ratingService.ts`: Single-rating-per-completed-booking enforcement and average rating recalculation.
- `storageService.ts`: LocalStorage persistence with schema & wallet-reconciliation validation on load.

## Deployment (Vercel)

`vercel.json` is included for SPA routing. To deploy to Vercel:

1. Push this repository to GitHub/GitLab/Bitbucket, or install the Vercel CLI (`npm i -g vercel`).
2. Run `vercel` (or import the repo in the Vercel Dashboard with Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist`).
