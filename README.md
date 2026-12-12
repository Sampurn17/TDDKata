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
  - **API Client (`src/api.js`)**: `fetch` wrapper targeting `VITE_API_URL` with Bearer token injection and 401 interception.
  - **UI**: AuthContext (token-based role decoding), ProtectedRoute guards, Layout with Sidebar, Events dashboard with debounced search/filters synced to URL, Bookings page, Admin Events management, and responsive design with unified mobile header.

## API Endpoints

### Authentication
| Method | Path | Auth Required | Notes |
|--------|------|---------------|-------|
| POST | `/api/auth/register` | No | Register new user (admin role requires `adminCode` matching `ADMIN_SECRET`) |
| POST | `/api/auth/login` | No | Returns JWT token |
| GET | `/api/auth/me` | Yes | Returns current user profile with populated wishlist |

### Events
| Method | Path | Auth Required | Notes |
|--------|------|---------------|-------|
| GET | `/api/events` | Yes | List all events |
| GET | `/api/events/search` | Yes | Search/filter events (query params: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `sort`) |
| GET | `/api/events/:id` | Yes | Get single event by ID |
| POST | `/api/events` | Admin | Create event (validates `ticket_price >= 0`, `seats_available >= 0`, unique `event_code`) |
| PUT | `/api/events/:id` | Admin | Update event (enforces unique `event_code` per event) |
| DELETE | `/api/events/:id` | Admin | Delete event |
| POST | `/api/events/:id/book` | Yes | Book tickets (atomic seat decrement with `$inc` and `$gte` guard) |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to existing event |

### Bookings
| Method | Path | Auth Required | Notes |
|--------|------|---------------|-------|
| GET | `/api/bookings/me` | Yes | List current user's bookings (populated with event) |
| GET | `/api/bookings` | Admin | List all bookings system-wide (populated with event and user) |
| POST | `/api/bookings/:id/cancel` | Yes | Cancel booking (atomic seat restoration, owner-only, confirmed-only, pre-event-only) |

### Users
| Method | Path | Auth Required | Notes |
|--------|------|---------------|-------|
| POST | `/api/users/wishlist/:eventId` | Yes | Toggle event in user's wishlist |

## Local Setup

### Environment Variables

#### Backend (`server/.env`)
```env
# MongoDB connection strings
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
MONGODB_URI_TEST=mongodb+srv://<user>:<password>@<cluster>/<test-db>

# Authentication
JWT_SECRET=your_jwt_secret_here
ADMIN_SECRET=your_admin_secret_code_here

# Server configuration
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

#### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

See `server/.env.example` for a template.

### Installation & Running

#### 1. Backend (`server/`)
```powershell
cd server
npm install
# Create .env file (see above)
npm start
```

#### 2. Seed Database (Optional)
```powershell
cd server
npm run seed
```

**Seeded Credentials** (for testing/review):
- **Admin**: `admin@example.com` / `password123` (role: `admin`)
- **User**: `user@example.com` / `password123` (role: `user`)

**Admin Registration Decision**: Public users cannot create admin accounts via the register form. Admin accounts are either seeded via `npm run seed` or registered programmatically with the correct `adminCode` (which must match the `ADMIN_SECRET` environment variable). This prevents unauthorized privilege escalation. The register form UI does not expose a role dropdown — admins are created out-of-band.

#### 3. Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` and connects to `http://localhost:5000/api`.

## Test Report

```text
> server@1.0.0 test:coverage
> jest --runInBand --coverage

-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-----------------------|---------|----------|---------|---------|-------------------
All files              |   95.45 |    83.58 |   97.36 |   98.23 |                   
 src                   |      90 |       50 |       0 |      90 |                   
  app.js               |      90 |       50 |       0 |      90 | 11,20             
 src/config            |   85.71 |       50 |     100 |   85.71 |                   
  db.js                |   85.71 |       50 |     100 |   85.71 | 7                 
 src/controllers       |   96.87 |    89.28 |     100 |   98.87 |                   
  authController.js    |   95.12 |    91.66 |     100 |   97.22 | 18                
  bookingController.js |     100 |      100 |     100 |     100 |                   
  eventController.js   |     100 |      100 |     100 |     100 |                   
  userController.js    |   93.75 |       75 |     100 |     100 | 7                 
 src/middleware        |   92.59 |    83.33 |     100 |   95.83 |                   
  auth.js              |   93.75 |       90 |     100 |   93.75 | 16                
  errorHandler.js      |    90.9 |       75 |     100 |     100 | 8-9               
 src/models            |     100 |      100 |     100 |     100 |                   
  Booking.js           |     100 |      100 |     100 |     100 |                   
  Event.js             |     100 |      100 |     100 |     100 |                   
  User.js              |     100 |      100 |     100 |     100 |                   
 src/routes            |     100 |      100 |     100 |     100 |                   
  authRoutes.js        |     100 |      100 |     100 |     100 |                   
  bookingRoutes.js     |     100 |      100 |     100 |     100 |                   
  eventRoutes.js       |     100 |      100 |     100 |     100 |                   
  userRoutes.js        |     100 |      100 |     100 |     100 |                   
 src/services          |   93.87 |    82.25 |     100 |     100 |                   
  bookingService.js    |   94.28 |     90.9 |     100 |     100 | 11,44             
  eventService.js      |   93.65 |     77.5 |     100 |     100 | 27-29,34-35,57-79 
 src/utils             |     100 |    94.44 |     100 |     100 |                   
  AppError.js          |     100 |        0 |     100 |     100 | 2                 
  validateEvent.js     |     100 |      100 |     100 |     100 |                   
-----------------------|---------|----------|---------|---------|-------------------
Test Suites: 3 passed, 3 total
Tests:       56 passed, 56 total
Snapshots:   0 total
Time:        36.049 s, estimated 40 s
Ran all test suites.
```

## Screenshots

Screenshots are available in `docs/screenshots/` (if present):
- `events-dashboard.png` — Events page with search and filters
- `booking-modal.png` — Ticket booking confirmation dialog
- `my-bookings.png` — User bookings list with cancel functionality
- `admin-events.png` — Admin event management page

## Deployment

**Live Demo**: _[Deployment link placeholder]_

## My AI Usage

This project was developed using multiple AI assistants across different phases:

### **Phase 1: Backend & Initial Frontend (Gemini)**
- **Tools Used**:
  - **Gemini in Google Antigravity**: Primary coding agent for backend scaffolding, TDD test/implementation cycles, refactoring, and initial frontend implementation.
  - **Gemini in Chrome Browser**: Planning, prompt crafting, and reviewing architecture/edge cases.
  - **Karpathy Guidelines & Ponytail Rules (`AGENTS.md`)**: Enforced minimal, surgical diffs, zero speculative abstractions, and strict Red-Green-Refactor discipline.

- **TDD Red-Green-Refactor Workflow**:
  - **Core Endpoints (Strict TDD)**: 
    - **Auth**: Wrote failing Supertest tests for register/login/JWT (RED), then implemented `authController`, `authRoutes`, and middleware (GREEN).
    - **Events**: Wrote failing tests for basic CRUD and search (RED), then implemented `eventService`, `eventController`, and `eventRoutes` (GREEN).
    - **Bookings**: Wrote failing tests for atomic booking and cancellation (RED), then implemented `bookingService`, `bookingController`, and `bookingRoutes` (GREEN).
  - **Hardening (Tests Added Afterward)**: After the core endpoints were working, additional tests were added to cover validation edge cases (negative prices, non-integer seats, zero/negative `add-seats`), concurrency safeguards (atomic `$inc` with `$gte` guard, double-cancellation blocking), duplicate `event_code` blocking on updates, and regex injection protection in search queries. These hardening tests revealed bugs that were then fixed, bringing coverage to 95.45% statements.
  - **Refactor**: Centralized error handling into `AppError` and `errorHandler`/`asyncHandler` without changing API behavior, keeping all tests green.
  
- **Early Stumbles**: The first RED commits failed on database connection errors before I configured `MONGODB_URI_TEST` and created `jest.setup.js` with safe defaults for `ADMIN_SECRET` and `JWT_SECRET`. Once the test database was wired, the TDD cycle ran smoothly.

- **Session Logs**: 
  - `prompts/chrome-gemini-chat.txt` — Raw conversation with Gemini in Chrome
  - `prompts/antigravity-session.md` — Detailed Antigravity session log

### **Phase 2: Bug Fixes, UI Refinement & Design System (Claude in Kiro)**
- **Tools Used**:
  - **Claude Sonnet 4.5 in Kiro IDE**: Visual refinement, bug fixes, design system implementation, and micro-interactions.
  - **Claude Haiku 3.5 in Kiro IDE**: Surgical edits for token replacement, accessibility fixes, and form label additions.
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

- **Additional Work with Claude (Phase 3)**:
  - **Surgical Refactors**: Fixed timezone shift in admin event form (convert to local datetime-local string accounting for offset), replaced EventDetailsPage and ProfilePage to use `GET /events/:id` instead of fetching full list, removed fake notification badge from Sidebar.
  - **BookingsPage Redesign**: Replaced TicketStub with Card layout showing booking ID, tickets, total price, booked date, status, and event date; handled deleted events (`event: null`) gracefully.
  - **EventsPage Enhancements**: Added debounced live search (300ms), Clear filters button, URL query string sync, end date filter includes whole day (23:59:59.999).
  - **Visual & Accessibility Cleanup**: 
    - Defined design tokens once in `index.css` using Tailwind v4 `@theme` block with sapphire palette
    - Replaced hardcoded `#4F46E5` and `#F97316` with CSS variables across all pages
    - Fixed contrast failures (`#A8C4EC` on white → `text-slate-600` in light mode)
    - Unified mobile header (hamburger, profile dropdown, theme toggle in one bar)
    - Dialog accessibility (role, aria-modal, Escape key, focus trap, restore focus on close)
    - Toast auto-dismiss (4 seconds) with `aria-live="polite"`
    - Added `htmlFor`/`id` pairs and real labels to AdminEventsPage form

- **Session Log**: `prompts/kiro-claude-sonnet-session.md` — Complete Kiro session with Claude Sonnet and Haiku

### **Candid Reflection**
- **TDD with Gemini**: Strict TDD prompting prevented over-engineering and kept every endpoint grounded in explicit test assertions. Writing RED tests first surfaced edge cases early—such as non-integer ticket counts, past-event booking/cancellation guards, duplicate `event_code` updates, and double-cancellation—before any production code was written. However, early test commits had scope bugs (using `setMobileOpen` instead of function parameters, missing database configuration) that I had to catch and fix manually.

- **Design Refinement with Claude**: Surgical, cohesive updates transformed the UI without breaking functionality. The design system brought visual consistency across dark/light themes while enhancing user experience with thoughtful micro-interactions. Claude occasionally misunderstood coverage reports—for example, suggesting that uncovered lines in `eventService.js` (lines 27-29, 34-35, 57-79) were critical gaps when they were actually edge-case branches (deleted events, optional filters, missing `ADMIN_SECRET`) already covered by surrounding tests. I had to verify coverage manually and confirm the actual gaps were acceptable.

- **Agent Reliability**: Both Gemini and Claude followed AGENTS.md principles well (minimal diffs, no speculative code), but required human oversight to catch test scoping issues, accessibility edge cases (focus trap logic), and to validate coverage interpretations. The TDD workflow was solid once the test infrastructure was configured correctly.

### **Session Artifacts**
All AI session logs are preserved in `prompts/`:
- `chrome-gemini-chat.txt` — Raw Chrome Gemini conversation
- `antigravity-session.md` — Gemini Antigravity detailed session
- `kiro-claude-sonnet-session.md` — Kiro + Claude Sonnet and Haiku complete session
