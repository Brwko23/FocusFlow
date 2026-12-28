# FocusFlow — Daily Planner & Habit Studio

> **Status:** Work in Progress (WIP) — UI redesign (Pink & Violet), Firebase Auth/Firestore integration, and local demo fallback are in place, with auth/tab verification still ongoing.

FocusFlow is a mobile-first daily planner, habit tracker, goal board, and quick coach web app built with HTML, CSS, and vanilla JavaScript modules.

## Project Structure

- `index.html` — Auth gate (`#authGate`), main app shell (`#appShell`), tabs (`Home`, `My Day`, `Goals`, `Insights`, `Coach`), and module entry point.
- `style.css` — Pink & Violet visual theme, centered auth card, responsive layout, and navigation styling.
- `firebase.js` — Modular Firebase SDK v11 initialization (`focusflow-da66f`), Email/Password auth helpers, and Firestore state sync.
- `app.js` — Application state, tab switching, UI rendering, Firestore persistence with `localStorage` caching, and local demo fallback.

## Firebase & Firestore Setup

- **Project ID:** `focusflow-da66f`
- **Database:** Cloud Firestore `(default)` (`eur3`)
- **Data Path:** `users/{userId}/focusflow/state`
- **Auth Method:** Email/Password (avoid/disable passwordless email-link sign-in)

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}


