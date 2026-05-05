# 🎟️ TicketBook — Event Ticket Booking System

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Configure your database
Edit the `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password_here
PORT=3000
```

### 3. Run the server
```
npm start
```

### 4. Open in browser
```
http://localhost:3000/pages/login.html
```

---

## Default Credentials

| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@admin.com    | admin123  |

Register a new account to use the user flow.

---

## Features
- User registration & login
- Browse and search events
- Book tickets (with transaction safety)
- View your bookings
- Request cancellations
- Admin: add/delete events, approve cancellations (restores tickets)

---

## Bug Fixes Applied
1. Hardcoded DB password moved to `.env`
2. `deleteEvent`, `getCancellations`, `approveCancellation` were missing from backend
3. `GET /api/events/:id` route was missing — event detail page always failed
4. `department` column was missing from DB schema
5. All HTML pages were missing `<!DOCTYPE html>` / `<head>` / `<body>` tags
6. `view()` function in events.js was inside `loadEvents()` — not callable globally
7. `goLogin()` was called in register page but never defined
8. Login returned plain text on failure — frontend crashed trying to parse it as JSON
9. Cancellation approval didn't restore available ticket count
10. No admin guard — any user could access the admin page
11. No session guard on bookings page
12. All error responses now return consistent JSON
