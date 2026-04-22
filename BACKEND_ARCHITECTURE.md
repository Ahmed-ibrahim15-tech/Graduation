# Backend Architecture & Data Flow

This document explains the architecture, file structure, and data flow of the Node.js backend for the **AI-Integrated Finance Tracker**.

## Technology Stack
- **Node.js & Express.js**: The core web server handling API routing.
- **MongoDB & Mongoose**: The NoSQL database used to store users and financial transactions.
- **JWT (JSON Web Tokens)**: Used to securely authenticate API requests from the Frontend and Mobile tracks.

---

## Folder Structure & What Each File Does

The backend is structured to separate concerns, making it modular and easy for the AI and Mobile teams to integrate later.

```text
/backend
├── .env                           # Environment variables (Port, MongoDB URI, JWT Secret)
├── package.json                   # Dependencies list and scripts
├── server.js                      # Entry Point: Initializes Express, sets up CORS, connects to DB, and maps API routes.
└── src/
    ├── config/
    │   └── db.js                  # Database connection logic via Mongoose.
    ├── controllers/
    │   ├── authController.js      # Logic for user Registration and Login.
    │   └── transactionController.js # Logic for CRUD operations (Create, Read, Update, Delete) on transactions.
    ├── middleware/
    │   └── authMiddleware.js      # Intercepts incoming requests, verifies JWT tokens, and attaches the `user` object to the request.
    ├── models/
    │   ├── User.js                # Mongoose schema mapping to the MongoDB `users` collection. Contains password hashing logic.
    │   └── Transaction.js         # Mongoose schema mapping to the MongoDB `transactions` collection. Linked to the User model.
    └── routes/
        ├── authRoutes.js          # Maps `/api/auth` HTTP endpoints to `authController` functions.
        └── transactionRoutes.js   # Maps `/api/transactions` HTTP endpoints to `transactionController` functions.
```

---

## How Data Flows in the Backend

Whenever the Frontend (or a Mobile app) makes a request, it follows a strict path. Let's use the example of **Fetching Transactions**:

1. **The Request (Client ➔ Server)**
   The React frontend sends a `GET` request to `http://localhost:5000/api/transactions`. It includes a JWT token in its Authorization header.

2. **The Entry Point (`server.js`)**
   The server intercepts the request and sees the URL starts with `/api/transactions`. It forwards the request to `transactionRoutes.js`.

3. **The Router (`transactionRoutes.js`)**
   The router looks at the HTTP method (`GET`) and matches it to a specific sequence of functions:
   `router.get('/', protect, getTransactions)`

4. **The Middleware (`authMiddleware.js` -> `protect`)**
   Before reaching the database, the `protect` middleware runs:
   - It extracts the JWT token from the header.
   - It verifies the token using the `JWT_SECRET`.
   - If valid, it decodes the token, finds the user ID, fetches the user from MongoDB, and attaches it to `req.user`.
   - It calls `next()` to move to the controller. (If invalid, it rejects the request with a `401 Unauthorized`).

5. **The Controller (`transactionController.js` -> `getTransactions`)**
   The controller receives the authenticated request.
   - It uses the Mongoose `Transaction` model to search MongoDB: `Transaction.find({ user: req.user._id })`.
   - It retrieves all transactions belonging *only* to the logged-in user.

6. **The Response (Server ➔ Client)**
   The controller takes the raw data from MongoDB, converts it into JSON format, and sends it back to the client with a `200 OK` status.
