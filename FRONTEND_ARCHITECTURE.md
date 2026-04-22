# Frontend Architecture & Data Flow

This document explains the architecture, file structure, and data flow of the React frontend for the **AI-Integrated Finance Tracker**.

## Technology Stack
- **React.js (Vite)**: The core UI library used to build a snappy Single Page Application (SPA).
- **Tailwind CSS**: A utility-first CSS framework for creating clean, modern, and responsive designs.
- **React Router**: Manages navigation between the Login page and Dashboard.
- **Axios**: Handles HTTP requests to the backend server.
- **Lucide React**: Provides SVG icons for the UI.

---

## Folder Structure & What Each File Does

The frontend is highly component-driven. State is managed using React Context so that user data is globally available across the app.

```text
/frontend
├── package.json                   # Dependencies list and scripts
├── tailwind.config.js             # Configuration for Tailwind design tokens (colors, plugins)
├── index.html                     # The root HTML file
└── src/
    ├── main.jsx                   # Entry Point: Renders the React App into the DOM.
    ├── App.jsx                    # Root component: Defines global routing and wraps the app in the `AuthProvider`.
    ├── index.css                  # Global styles and Tailwind base imports.
    ├── components/
    │   ├── Navbar.jsx             # Reusable UI navigation header and Logout button.
    │   └── TransactionForm.jsx    # The form UI used to input new expenses (Amount, Category, Description).
    ├── contexts/
    │   └── AuthContext.jsx        # Global State Manager: Handles user login/logout logic, token storage, and user sessions across the app.
    ├── pages/
    │   ├── Login.jsx              # The Authentication page (Login / Sign-up form).
    │   └── Dashboard.jsx          # The main interface showing expense summaries and the transaction list.
    └── services/
        └── api.js                 # Centralized API file: Uses Axios to talk to the backend, automatically injecting the JWT token into every request.
```

---

## How Data Flows in the Frontend

To understand the frontend flow, let's track the **User Login and Dashboard Loading** process.

1. **User Authentication (Login.jsx ➔ AuthContext.jsx)**
   - The user types their email and password on the `Login.jsx` page and clicks "Sign In".
   - The form triggers `login(email, password)` which is pulled from the `AuthContext`.
   - `AuthContext` calls `loginUser` inside `api.js`, which sends an HTTP POST to the backend.
   - The backend responds with user details and a **JWT Token**.
   - `AuthContext` saves the JWT token into the browser's `localStorage` and updates its internal React state to know the user is "logged in".

2. **Navigation (App.jsx)**
   - Because the user state changed, `App.jsx` evaluates its `ProtectedRoute` logic.
   - It redirects the user from the `/` route (Login) to the `/dashboard` route.

3. **Data Fetching (Dashboard.jsx ➔ api.js)**
   - When `Dashboard.jsx` mounts, the `useEffect` hook triggers the `fetchTransactions()` function.
   - `fetchTransactions` calls the `getTransactions()` method from `api.js`.
   - `api.js` has an *Axios Interceptor*. Before the request leaves the browser, it silently attaches the JWT token from `localStorage` into the headers: `Authorization: Bearer <token>`.

4. **State Update & Re-render (Dashboard.jsx)**
   - The backend responds with an array of transactions.
   - `Dashboard.jsx` calls `setTransactions(data)`, which updates the local component state.
   - React automatically re-renders the UI, updating the "Total Expenses", "Transactions Count", and drawing the list of recent transactions on the screen.

5. **Adding a Transaction (TransactionForm.jsx ➔ Dashboard.jsx)**
   - When the user adds a new expense, `TransactionForm.jsx` emits the data back up to its parent (`Dashboard.jsx`) via the `onAdd` prop.
   - `Dashboard.jsx` sends the new data to the backend via `api.js`.
   - Upon success, it prepends the new transaction to the existing React state array, instantly updating the UI without a page refresh.
