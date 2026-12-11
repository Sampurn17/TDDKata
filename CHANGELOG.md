# Changelog - Bug Fixes and UI Unification

## Date: December 11, 2026

### 🐛 Bug Fixes

#### 1. Profile API Fixed
- **Issue**: `/api/auth/me` endpoint was not returning populated wishlist data
- **Root Cause**: JWT payload contains `id` but code was inconsistent
- **Fix**: Added `.populate('wishlist')` to `getMe` controller
- **Tests**: Split test suite into separate `GET /api/auth/me` and `POST /api/users/wishlist/:eventId` tests
- **Result**: ✅ All 7 auth tests pass

---

### 🎨 UI/UX Improvements

#### 2. Header & Theme Controls Redesigned
**Before**: 
- Logout button at bottom of sidebar
- Theme toggle also in sidebar

**After**:
- Clean header bar (sticky, h-14) appears when authenticated
- Theme toggle (Moon/Sun) and Logout icons side-by-side in header
- Sidebar footer only shows sign-in for unauthenticated users
- Consistent dark mode styling throughout

#### 3. HomePage Hero Banner Logic
**Before**: Large featured event hero always visible

**After**:
- Hero banner hidden when user is logged in
- Simple "Welcome back!" message with explore button for authenticated users
- Faster path to event browsing for returning users

#### 4. Full-Bleed Collage Auth Page
**Before**: Standard centered form with simple background

**After**:
- Edge-to-edge photo collage (6 high-res event images, 2×3 / 3×2 grid)
- Gradient overlay: `from-slate-950/60 via-slate-950/50 to-slate-950/70`
- Animated frosted glass modal (`backdrop-blur-md`, `bg-white/90`)
- Smooth upward float animation: `cubic-bezier(0.22, 1, 0.36, 1)`
- **Sliding pill tab bar** for Login ↔ Register with horizontal glide animation (300ms)
- Increased border radius (16px) and subtle hairline border

---

### 🌓 Dark Mode Unification

Updated all pages and components for consistent dark mode:

**Pages Updated**:
- ✅ HomePage
- ✅ EventsPage  
- ✅ EventDetailsPage
- ✅ BookingsPage
- ✅ ProfilePage
- ✅ AdminPage
- ✅ AdminEventsPage
- ✅ AuthPage

**Components Updated**:
- ✅ Badge (all variants: default, accent, success, muted)
- ✅ Sidebar
- ✅ App shell with new header

**Consistency Enforced**:
- Text colors: proper contrast in both themes
- Borders: `border-slate-200 dark:border-slate-700`
- Backgrounds: `bg-white dark:bg-slate-800` or `bg-[#F8FAFC] dark:bg-[#0F172A]`
- Hover states: smooth transitions with dark mode variants
- Input fields: unified styling with focus states
- Buttons: consistent heights (44px for primary actions)
- Cards: uniform border radius (14px)
- Dialogs: proper dark mode backdrop and content

---

### 🎯 Theme Palette

**Sapphire Nightfall (Dark)**:
- Primary: `#262B40`, `#2C444C`
- Accent: `#0474C4`
- Text: `#A8C4EC`
- Surfaces: `#0F172A`, `slate-800`

**Warm Cream (Light)**:
- Base: `#FDFBD4`, `#EBFDD4`, `#FDE7D4`
- Surfaces: `#F8FAFC`, `white`
- Text: `#0F172A`, `slate-600`

---

### ✅ Test Results

All server tests passing:
```
Test Suites: 3 passed, 3 total
Tests:       20 passed, 20 total
- Auth API: 7 passed
- Events API: 8 passed  
- Bookings API: 5 passed
```

---

### 📦 Files Changed

**Server**:
- `src/controllers/authController.js` - Added wishlist population
- `tests/auth.test.js` - Split into separate test suites

**Client**:
- `src/App.jsx` - Added header bar with theme/logout controls
- `src/components/Sidebar.jsx` - Removed logout button
- `src/pages/HomePage.jsx` - Conditional hero banner, dark mode
- `src/pages/AuthPage.jsx` - Full redesign with collage and animated pill
- `src/pages/EventsPage.jsx` - Dark mode consistency
- `src/pages/EventDetailsPage.jsx` - Dark mode consistency
- `src/pages/BookingsPage.jsx` - Dark mode consistency
- `src/pages/AdminPage.jsx` - Dark mode consistency
- `src/pages/AdminEventsPage.jsx` - Dark mode consistency
- `src/components/ui/Badge.jsx` - Dark mode variants

**Documentation**:
- `prompts/kiro-claude-sonnet-session.md` - Session log appended
- `CHANGELOG.md` - This file created

---

### 🚀 Next Steps

Recommended improvements:
1. Add loading skeletons for better perceived performance
2. Implement toast notifications system-wide
3. Add email verification for user registration
4. Implement password reset flow
5. Add real-time seat availability with WebSockets
6. Enhance admin analytics dashboard
7. Add event search with fuzzy matching
8. Implement user avatar uploads
