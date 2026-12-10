# Event Booking System (TDD Kata)

A full-stack Event Booking application built with strict Test-Driven Development (TDD) and SOLID layering.

## Overview & Architecture

- **Backend (`server/`)**: Node.js, Express, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, `cors`, Jest, and Supertest.
  - **Routes (`src/routes/`)**: Define HTTP endpoints and attach `authenticate` / `requireAdmin` middleware.
  - **Controllers (`src/controllers/`)**: Thin request/response handlers wrapped with `asyncHandler`.
  - **Services (`src/services/`)**: Business logic, atomic seat updates (`$inc` with `$gte` guard), and `AppError` exceptions.
  - **Models (`src/models/`)**: `User`, `Event`, and `Booking` Mongoose schemas.
  - **Middleware & Utils (`src/middleware/`, `src/utils/`)**: JWT auth/admin guards, centralized `errorHandler`, and `AppError`.
- **Frontend (`client/`)**: React 18, Vite 6, and TailwindCSS v4 (`@tailwindcss/vite`).
  - **API Client (`src/api.js`)**: `fetch` wrapper targeting `http://localhost:5000/api` with Bearer token injection.
  - **UI (`src/App.jsx`)**: Login/Register forms, Upcoming Events dashboard with search/filters, Booking modal, My Bookings page, and Admin Panel.

## Local Setup

### 1. Backend (`server/`)
```powershell
cd server
npm install
```
Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
JWT_SECRET=your_jwt_secret_here
```
Start the backend server:
```powershell
npm start
```

### 2. Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` and connects to `http://localhost:5000/api`.

## Test Report

```text
> server@1.0.0 test
> jest --runInBand

PASS tests/events.test.js (9.298 s)
PASS tests/bookings.test.js
PASS tests/auth.test.js

Test Suites: 3 passed, 3 total
Tests:       18 passed, 18 total
Snapshots:   0 total
Time:        16.506 s
Ran all test suites.
```

## Screenshots

### Events Dashboard
![Events Dashboard](./docs/screenshots/events-dashboard.png)

### Booking Modal
![Booking Modal](./docs/screenshots/booking-modal.png)

### My Bookings
![My Bookings](./docs/screenshots/my-bookings.png)

### Admin Panel
![Admin Panel](./docs/screenshots/admin-panel.png)

## My AI Usage

This project was developed using multiple AI assistants across different phases:

### **Phase 1: Backend & Initial Frontend (Gemini)**
- **Tools Used**:
  - **Gemini in Google Antigravity**: Primary coding agent for backend scaffolding, TDD test/implementation cycles, refactoring, and initial frontend implementation.
  - **Gemini in Chrome Browser**: Planning, prompt crafting, and reviewing architecture/edge cases.
  - **Karpathy Guidelines & Ponytail Rules (`AGENTS.md`)**: Enforced minimal, surgical diffs, zero speculative abstractions, and strict Red-Green-Refactor discipline.

- **TDD Red-Green-Refactor Workflow**:
  - **Auth**: Wrote failing Supertest tests in `server/tests/auth.test.js` (RED), then implemented `authController`, `authRoutes`, and `authenticate`/`requireAdmin` middleware (GREEN).
  - **Events**: Wrote failing tests for CRUD, search/filters, duplicate `event_code` blocking, and `add-seats` (RED), then implemented `eventService`, `eventController`, and `eventRoutes` (GREEN).
  - **Bookings**: Wrote failing tests for atomic seat decrements, invalid ticket rejections, `GET /api/bookings/me`, and owner-only cancellation/double-cancel blocking (RED), then implemented `bookingService`, `bookingController`, and `bookingRoutes` (GREEN).
  - **Refactor**: Centralized error handling into `AppError` and `errorHandler`/`asyncHandler` without changing API behavior, keeping all 18 tests green.

- **Session Logs**: 
  - `prompts/chrome-gemini-chat.txt` - Raw conversation with Gemini in Chrome
  - `prompts/antigravity-session.md` - Detailed Antigravity session log

### **Phase 2: Bug Fixes, UI Refinement & Design System (Claude Sonnet in Kiro)**
- **Tools Used**:
  - **Claude Sonnet 4.5 in Kiro IDE**: Visual refinement, bug fixes, design system implementation, and micro-interactions.
  - **AGENTS.md Rules**: Surgical changes only, preserving all existing functionality.
  - **Impeccable Design Principles**: Applied for UI polish, spacing, typography, and consistent design language.

- **Major Improvements**:
  - **Profile API Bug Fix**: Fixed JWT payload mismatch (`req.user.id` vs `req.user._id`), added wishlist population, split test suites. All 20 tests passing.
  - **Header & Theme Controls**: Moved logout to header beside theme toggle, removed from sidebar.
  - **User Profile Dropdown**: Created top-right dropdown with avatar, name, role, wishlist count, and quick actions.
  - **Design System Implementation**:
    - **Color Palette**: Unified Sapphire Nightfall dark (`#262B40`, `#2C444C`, `#0474C4`, `#A8C4EC`) and warm cream light (`#FDFBD4`, `#EBFDD4`, `#FDE7D4`)
    - **Typography**: Plus Jakarta Sans weight 500 for headings, WCAG AA contrast
    - **Spacing**: Strict 4px grid (4, 8, 12, 16, 24, 32, 48)
    - **Radii**: 6px tags, 8px inputs/buttons, 14px cards
  - **Micro-Interactions**:
    - Animated category filter tabs with smooth sliding indicator
    - Cursor-tracking spotlight effect on event cards
    - Perforated ticket stub edges with notches
    - Enhanced hover states and transitions
  - **UI Consistency**: Updated all pages (Events, Event Details, Bookings, Profile, Admin) with unified dark mode support.

- **Session Log**: `prompts/kiro-claude-sonnet-session.md` - Complete Kiro session with Claude Sonnet

### **Reflection**
- **TDD with Gemini**: Strict TDD prompting prevented over-engineering and kept every endpoint grounded in explicit test assertions. Writing RED tests first surfaced edge cases early—such as non-integer ticket counts, past-event booking/cancellation guards, duplicate `event_code` updates, and double-cancellation—before any production code was written.
- **Design Refinement with Claude**: Surgical, cohesive updates transformed the UI without breaking functionality. The design system brought visual consistency across dark/light themes while enhancing user experience with thoughtful micro-interactions.

### **Session Artifacts**
All AI session logs are preserved in `prompts/`:
- `chrome-gemini-chat.txt` - Raw Chrome Gemini conversation
- `antigravity-session.md` - Gemini Antigravity detailed session
- `kiro-claude-sonnet-session.md` - Kiro + Claude Sonnet complete session
