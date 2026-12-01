# 🌄 Munnar Stays — Resort & Homestay Booking App

A React + JSON Server project for booking rooms, huts, cottages and villas in Munnar.

## Tech Stack
React 19 (Vite) · React Router · Redux Toolkit · Context API · Axios · JSON Server · Bootstrap 5 · React Toastify

## How to Run

**1. Start the server** (terminal 1)
```bash
cd server
npm install
npm start          # runs on http://localhost:3000
```

**2. Start the React app** (terminal 2)
```bash
cd client
npm install
npm run dev        # opens on http://localhost:5173
```

**Demo logins**
| Role  | Email                  | Password |
|-------|------------------------|----------|
| User  | user@test.com          | user123  |
| Admin | admin@munnarstays.com  | admin123 |

Coupon codes: `MUNNAR10` (10% off), `WINTER15` (15% off)

## Features
**User**
- Browse stays with search (debounced), filter by type / price / guests, sort by price or rating
- Wishlist ❤️ saved in localStorage
- Room details with amenities, reviews and star ratings
- Booking form with validation, live price calculation, coupon codes
- **Availability check**: overlapping dates are blocked
- "Book on WhatsApp" with pre-filled message
- My Bookings: view, cancel upcoming bookings, print
- Register / Login, dark mode 🌙

**Admin**
- Dashboard: total bookings, pending, confirmed, revenue, room nights, most booked stays
- Manage bookings: filter by status, change status (Pending / Confirmed / Cancelled)
- Manage rooms: add, edit, delete, hide

## React Concepts Used (from class syllabus)
| Concept | Where |
|---|---|
| Functional components, props, JSX | `components/`, `pages/` |
| useState | All forms and filters |
| useEffect | Fetch data on page load, set page title, theme |
| useMemo | Filtered rooms (`Rooms.jsx`), totals (`RoomDetails.jsx`), dashboard stats (`Admin.jsx`) |
| useCallback + React.memo | `toggleWishlist` in `Rooms.jsx` → `RoomCard` |
| useRef | Focus search (`FilterPanel.jsx`), coupon input + scroll (`RoomDetails.jsx`) |
| Custom hooks | `hooks/useLocalStorage.js`, `hooks/useDebounce.js`, `hooks/useReveal.js` (scroll fade-in) |
| Conditional rendering | Loader, sold out badge, login/logout, admin links |
| List rendering with keys | Rooms, bookings, reviews, tables |
| Controlled components | Booking, login, register, admin room form |
| Uncontrolled component | Coupon input (`useRef`) |
| Routing, useParams, useNavigate | `App.jsx`, `/rooms/:id`, redirects after login/booking |
| Protected routes | `components/ProtectedRoute.jsx` |
| State lifting | Filters in `Rooms.jsx` shared with `FilterPanel` |
| Context API (avoid props drilling) | `context/AuthContext.jsx`, `context/ThemeContext.jsx` |
| Redux Toolkit | `redux/` — `configureStore`, `createSlice`, `createAsyncThunk`, `extraReducers`, `useSelector`, `useDispatch` |
| Axios instance + interceptors | `api/axiosInstance.js` |
| Common API function | `api/axiosService.js` |
| API service layer | `services/apiService.js` |
| HTTP methods | GET, POST, PUT (edit room), PATCH (booking status), DELETE (room) |
| localStorage, JSON.stringify/parse | Login session, wishlist, theme |
| Array methods | filter, map, sort, reduce, some, includes, find |
| CSS Module | `RoomCard`, `FilterPanel`, `Home`, `RoomDetails`, `MyBookings`, `Auth`, `Admin` `.module.css` files |
| Keyframes, media queries | `index.css` + modules (full list in `DESIGN-NOTES.md`) |

## Folder Structure
```
munnar-stays/
├── server/              JSON Server (db.json + index.js for deployment)
└── client/src/
    ├── api/             axiosInstance.js, axiosService.js
    ├── services/        apiService.js
    ├── redux/           store.js, roomSlice.js, bookingSlice.js
    ├── context/         AuthContext.jsx, ThemeContext.jsx
    ├── hooks/           useLocalStorage.js, useDebounce.js
    ├── components/      Navbar, Footer, RoomCard, FilterPanel, ProtectedRoute, Loader, StarRating
    ├── pages/           Home, Rooms, RoomDetails, MyBookings, Login, Register, Admin, NotFound
    └── utils/           helpers.js
```

## Live site (Vercel)
- Website: https://munnar-stays.vercel.app
- API: https://munnar-stays-api.vercel.app

Both are Vercel projects, deployed from this folder with the Vercel CLI.

| Part | Vercel project | How it works |
|---|---|---|
| `client/` | `munnar-stays` | Vite build. `client/.env.production` sets `VITE_API_URL` to the live API. `client/vercel.json` sends every path to `index.html`, so refreshing `/rooms/12` works. |
| `server/` | `munnar-stays-api` | `server/api/index.js` runs JSON Server as a Vercel function. `server/vercel.json` sends every path to it. `index.js` is still used on your own computer. |

Things to know about the live API:
- **Data is saved in an Upstash Redis database** (free, connected in Vercel → `munnar-stays-api` → Storage). Vercel can't write to files, so `server/api/index.js` loads the data from Redis at the start of every request and saves it back after every change. Bookings, sign-ups and admin edits survive page reloads, cold starts and redeploys. No npm package is needed: it talks to Upstash's REST API with `fetch`.
- **Starting data:** the very first request copies `server/seed.json` into Redis (key `munnar-stays:db`). To start over, delete that key in the Upstash console. If no database is connected, the API falls back to keeping data in memory, which resets when the function restarts.
- **`seed.json` is a copy of `db.json` without personal test accounts.** `db.json` itself is not uploaded (`server/.vercelignore`). Changing `seed.json` only affects a fresh start (after the Redis key is deleted).
- **Safety for a public site:** the API never sends passwords back, the full `/users` list can't be read, and users can't be edited or deleted.

**Redeploy after changes**
```bash
cd server && vercel deploy --prod   # API
cd client && vercel deploy --prod   # website
```

> Note: login with JSON Server is for learning only. Passwords are stored as plain text in `db.json`; a real app would use a backend with hashed passwords and tokens.
