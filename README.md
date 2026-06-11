# Task Manager - Core REST API

A production-ready, secure, and stateless REST API featuring role-based routing controls, JWT authentication, and structured error handling. This project implements a fully versioned backend architecture coupled with a clean, responsive single-page client interface to interact with data streams seamlessly.
# Live Link : https://backend-auth-51wp.onrender.com/

---

## Architecture & Project Structure

The project utilizes a modular, decoupled folder layout designed to scale effortlessly as new resource entities or middleware hooks are added:

```text
├── src/
│   ├── config/          # Database connection strings and cluster pooling
│   ├── controllers/     # Request handlers and controller logic
│   ├── middleware/      # Authentication guards, RBAC, and error isolation
│   ├── models/          # Data schemas and collections
│   ├── routes/          # Versioned API route definitions (v1)
│   └── app.js           # Core application assembly and middleware stack
├── public/              # Static frontend workspace assets (UI Client)
├── server.js            # Infrastructure bootstrapper and port binding
└── .env                 # Environment configuration variables
```

---

## Technical Features & Security Implementations

* **Stateless Authentication:** Implemented user sign-up and login logic utilizing secure random salt hashing via `bcryptjs` and stateless session token verification via JSON Web Tokens (`jsonwebtoken`).
* **Role-Based Access Control (RBAC):** Built robust path-segregation hooks (`user` vs `admin`). Administrators can perform global cross-account lookups and modifications on any task record inside the collections, while standard user operations are strictly locked down to their own records.
* **Request Sanitization:** Configured deep query parameter cleansing using `express-mongo-sanitize` to completely neutralize NoSQL query injections, paired with `helmet` to patch HTTP response header vulnerabilities.
* **Centralized Error Boundary:** Implemented a unified error-handling middleware that intercepts lifecycle errors, formats database index conflicts (e.g., duplicate registration profiles), and prevents system stack traces from leaking to the frontend client.

---

## Local Configuration

### 1. Prerequisites & Installation

Ensure you have Node.js and a local or cloud-hosted MongoDB cluster ready. Clone the repository and pull the necessary packages:

```bash
npm install
```

### 2. Configure Environment Properties

Create a `.env` file in the root folder of your project workspace and populate it with your configuration credentials:

```env
PORT=
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=
NODE_ENV=development
```

### 3. Execution Pipeline

Boot the live listener and initialize the database pool connection hooks:

```bash
# To run in development hot-reload mode
npm run dev

# To run in native production mode
npm start
```

Once booted, point your web browser to `http://localhost:5000` to interact with the task portal.

---

## API Testing & Postman Documentation

All routes below (except auth) require the `Authorization` header populated with the JWT token: `Authorization: Bearer <your_jwt_token>`

### Authentication Endpoints

* **`POST /api/v1/auth/register`**: Registers a new user. Expects `name`, `email`, `password`, and `role` (user/admin). Returns JWT.
* **`POST /api/v1/auth/login`**: Authenticates a user. Expects `email` and `password`. Returns JWT.

### Task Resource Endpoints (Protected)

* **`GET /api/v1/tasks`**: Fetches tasks. Users see their own; Admins see all.
* **`POST /api/v1/tasks`**: Creates a new task. Expects `title` and `description`.
* **`PUT /api/v1/tasks/:id`**: Updates task status. Expects `status` (pending/completed).
* **`DELETE /api/v1/tasks/:id`**: Deletes a task. Restricted to the task owner or an admin.

---

## Production Scalability Blueprint

To step up this monolithic design into a high-throughput system capable of sustaining millions of concurrent request cycles, the following production strategies would be executed:

### 1. Architectural Decomposition (Microservices)

Decouple the intensive authentication layer (token generation, hashing, verification) from the operational CRUD lifecycle into separate microservices. This guarantees that traffic spikes during user authentication peaks do not throttle database performance or interrupt core data mutations.

### 2. In-Memory Distributed Caching

Introduce a distributed caching layer using Redis directly ahead of recurrent lookup workflows—such as authenticating user sessions or verifying authorization states. Implementing short-lived Time-To-Live (TTL) variables allows high-frequency reads to bypass primary database roundtrips entirely.

### 3. Advanced Datastore Optimization

Transition from a standalone instance to database read-replicas. By enforcing compound indexes on high-frequency reference filters (specifically `email` and creator `user_id` paths), lookup operations maintain an $O(1)$ or $O(\log N)$ search complexity, preventing query execution degradation as datasets grow.
