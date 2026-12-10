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

- **Tools & Rules Used**:
  - **Gemini in Google Antigravity**: Used as the primary coding agent for backend scaffolding, TDD test/implementation cycles, refactoring, and frontend implementation.
  - **Gemini in Chrome Browser**: Used for planning, prompt crafting, and reviewing architecture/edge cases.
  - **Karpathy Guidelines & Ponytail Rules (`AGENTS.md`)**: Enforced minimal, surgical diffs, zero speculative abstractions, and strict Red-Green-Refactor discipline.
  - **Impeccable Design Skill (`/impeccable`)**: Applied for frontend UI polish (spacing, typography, status badges, focus rings, and card hierarchy).
- **Usage Across Red-Green-Refactor TDD Phases**:
  - **Auth**: Wrote failing Supertest tests in `server/tests/auth.test.js` (RED), then implemented `authController`, `authRoutes`, and `authenticate`/`requireAdmin` middleware (GREEN).
  - **Events**: Wrote failing Supertest tests in `server/tests/events.test.js` for CRUD, search/filters, duplicate `event_code` blocking, and `add-seats` (RED), then implemented `eventService`, `eventController`, and `eventRoutes` (GREEN).
  - **Bookings**: Wrote failing Supertest tests in `server/tests/bookings.test.js` for atomic seat decrements, invalid ticket rejections, `GET /api/bookings/me`, and owner-only cancellation/double-cancel blocking (RED), then implemented `bookingService`, `bookingController`, and `bookingRoutes` (GREEN).
  - **Refactor**: Centralized error handling into `AppError` and `errorHandler`/`asyncHandler` without changing API behavior, keeping all 18 tests green.
- **Reflection**:
  - Strict TDD prompting prevented over-engineering and kept every endpoint grounded in an explicit test assertion. Writing the RED tests first surfaced edge cases early—such as non-integer ticket counts, past-event booking/cancellation guards, duplicate `event_code` updates, and double-cancellation—before any production code was written.
