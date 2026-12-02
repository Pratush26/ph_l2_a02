# 🎉 EventHive – Assignment 2 By Next Level Web Development Course
**Event & Ticket Booking Platform**

*A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.*

## 🔗 Links

| | |
| :--- | :--- |
| 🌐 **Live API** | https://event-hive-henna.vercel.app/ <!-- TODO: replace with live URL --> |
| 🎥 **Video Walkthrough** | https://drive.google.com/file/d/1kbOL0AYDtLEULXQFjsdr8g2YpVk9qKCI/view?usp=sharing <!-- TODO: replace with video link --> |
| 💻 **GitHub Repository** | https://github.com/Pratush26/ph_l2_a02 <!-- TODO: replace with repo link --> |

---

## ✨ Features

- **JWT authentication** with `attendee` / `organizer` roles. Accepts both `Authorization: Bearer <token>` and `Authorization: <token>`.
- **Event management** (create / update / delete), restricted to the organizer who owns the event.
- **Public event browsing** with case-insensitive partial search (`ILIKE`) on title and description.
- **Ticket booking** inside a database transaction with row-level locks, so seats can't be oversold. Checks run in order: event not found → own event → past event → not enough seats.
- **Automatic price calculation** (`total_price = price × tickets_booked`), done in SQL `NUMERIC` so there's no floating-point error.
- **Seat recalculation** when `total_seats` changes. It can't go below the number of tickets already sold.
- **Booking cancellation** that puts the seats back, rejects cancelling twice (`409`), and blocks cancelling once the event has started.
- **Zod validation** with field-level errors and one consistent success/error response format.
- **Layered architecture**: route → controller → service → repository.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| Runtime | Node.js |
| Framework | Express 5 |
| Language | TypeScript (strict mode) |
| Database | PostgreSQL (`pg` driver, hosted on Neon) |
| Validation | Zod 4 |
| Auth | `jsonwebtoken`, `bcryptjs` |
| Build / Dev | `tsup`, `tsx` |
| Deployment | Vercel |

---

## 🚀 Getting Started

### Prerequisites
- Node.js **20+**
- PostgreSQL **13+** (`gen_random_uuid()` is used for UUID primary keys)

### Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO

# 2. Install dependencies
npm install

# 3. Create your environment file and fill in the values
cp .env.example .env

# 4. Create the database tables, indexes and triggers
psql "$DATABASE_URL" -f schema.sql

# 5. Start the development server (hot reload)
npm run dev
```

The server starts at `http://localhost:<PORT>`. All API routes are under `/api/v1`.

### Production Build

```bash
npm run build   # bundles src/ into dist/ with tsup
npm start       # runs dist/server.js
```

### 🔑 Environment Variables

See [`.env.example`](./.env.example).

| Variable | Description |
| :--- | :--- |
| `PORT` | Port the server listens on (e.g. `5000`) |
| `NODE_ENV` | `development` or `production` (error details are hidden in production) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign access tokens |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens |
| `JWT_EXPIRES_IN` | Access token lifetime (e.g. `7d`) |
| `FRONTENDS` | Comma-separated list of allowed CORS origins |

### 📜 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the dev server with `tsx watch` |
| `npm run build` | Build the production bundle with `tsup` |
| `npm start` | Run the built server from `dist/` |

---

## 📡 API Endpoints (Quick Reference)

Base URL: `/api/v1`. Full request and response details are in the [API Endpoints Specification](#-api-endpoints-specification-10-endpoints) below.

| # | Method | Endpoint | Access |
| :-: | :--- | :--- | :--- |
| 1 | `POST` | `/auth/signup` | Public |
| 2 | `POST` | `/auth/login` | Public |
| 3 | `POST` | `/events` | Organizer |
| 4 | `GET` | `/events?search=` | Public |
| 5 | `GET` | `/events/:id` | Public |
| 6 | `PATCH` | `/events/:id` | Organizer (owner) |
| 7 | `DELETE` | `/events/:id` | Organizer (owner) |
| 8 | `POST` | `/bookings` | Authenticated |
| 9 | `GET` | `/bookings` | Authenticated (own bookings) |
| 10 | `PATCH` | `/bookings/:id/cancel` | Authenticated (booking owner) |

> ℹ️ All IDs are **UUIDs**. A malformed `:id` returns `400`.

### 🧪 Quick Test

```bash
BASE=http://localhost:5000/api/v1

# Sign up as an organizer
curl -X POST $BASE/auth/signup -H "Content-Type: application/json" \
  -d '{"name":"Sarah Connor","email":"sarah@eventhive.com","password":"securePassword123","role":"organizer"}'

# Log in and copy data.token from the response
curl -X POST $BASE/auth/login -H "Content-Type: application/json" \
  -d '{"email":"sarah@eventhive.com","password":"securePassword123"}'

# Create an event
curl -X POST $BASE/events -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"TypeScript Advanced Architecture","description":"Deep dive into TS patterns.","category":"tech","date":"2026-12-10T10:00:00.000Z","location":"Dhaka Tech Hub","total_seats":50,"price":1500}'
```

---


## 👥 User Roles & Permissions

| Role | Allowed Actions |
| :--- | :--- |
| **attendee** | • Register and log in<br>• Browse and search events (all events are publicly visible; there is no draft/published state)<br>• Book tickets for events (with automatic available seat validation & price calculation)<br>• View own booking history & cancel own bookings |
| **organizer** | • All attendee permissions, **except** booking tickets for their own events (rejected with `403`)<br>• Create, update, and delete their own organized events |

---

## 🗄️ Database Schema Design

### Table 1: `users`
| Field | Constraint / Rules | Description |
| :--- | :--- | :--- |
| `id` | Primary Key | Unique identifier for each account |
| `name` | Required | Full display name of the user |
| `email` | Unique, Required | Unique login email address |
| `password` | Required | Hashed password string (**never returned in responses**) |
| `role` | Default: `attendee`, Required, must be `attendee` or `organizer` | Access control role |
| `created_at` | Auto Timestamp | Account creation timestamp |
| `updated_at` | Auto Timestamp | Last update timestamp |

### Table 2: `events`
| Field | Constraint / Rules | Description |
| :--- | :--- | :--- |
| `id` | Primary Key | Unique identifier for each event |
| `title` | Required | Headline title of the event |
| `description` | Required | Detailed description of the event |
| `category` | Required | Category tag (e.g., `tech`, `music`, `workshop`) |
| `date` | Required | Scheduled date and time |
| `location` | Required | Venue location or online link |
| `total_seats` | Required, must be greater than 0 | Maximum ticket capacity |
| `available_seats` | Required, never below 0 and never above `total_seats` | Current available seats (initialized equal to `total_seats` on create; recalculated on updates, see Update Event) |
| `price` | Required, must be 0 or greater, decimal with 2 places | Price per single ticket |
| `organizer_id` | Foreign Key (References `users.id`), Required | Links the event to the organizing user |
| `created_at` | Auto Timestamp | Event creation timestamp |
| `updated_at` | Auto Timestamp | Event update timestamp |

### Table 3: `bookings`
| Field | Constraint / Rules | Description |
| :--- | :--- | :--- |
| `id` | Primary Key | Unique identifier for each booking |
| `event_id` | Foreign Key (References `events.id`), Required | Links the booking to the event. Cancelled bookings are removed together with their event (cascade delete). Events with confirmed bookings cannot be deleted. |
| `attendee_id` | Foreign Key (References `users.id`), Required | Links the booking to the attending user |
| `tickets_booked` | Required, must be greater than 0 | Number of seats reserved |
| `total_price` | Required, decimal with 2 places | Automatically calculated as `tickets_booked * event.price` |
| `status` | Default: `confirmed`, Required, must be `confirmed` or `cancelled` | Booking state |
| `created_at` | Auto Timestamp | Booking creation timestamp |
| `updated_at` | Auto Timestamp | Booking update timestamp |


## 🔐 Authentication Rules

- **JWT payload:** `{ "id": <user id>, "role": "<role>" }`.
- **Environment variables:** `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (e.g. `7d`), `PORT`.
- **Header:** every protected endpoint expects the token in the `Authorization` header. The auth middleware must accept both `Authorization: Bearer <JWT_TOKEN>` and `Authorization: <JWT_TOKEN>`.
- Missing, malformed, expired or invalid token → `401`.
- Valid token but wrong role → `403`.
- **`req.user`:** after verifying the token, the auth middleware attaches the decoded payload (`id`, `role`) to `req.user`. Since Express's `Request` type has no `user` property, extend the type once (for example with a TypeScript declaration file) so `req.user` compiles under strict mode.
- For endpoints that use a resource id (`:id`), check that the resource exists first (`404`), then check ownership/permission (`403`).

---

## 🌐 API Endpoints Specification (10 Endpoints)

### 🔹 Authentication Module

#### 1. User Registration
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:** `role` is optional and defaults to `attendee` when omitted. Only `attendee` and `organizer` are accepted.
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure · `409` email already registered

#### 2. User Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Error Cases:** `400` validation failure · `401` invalid email or password (use the same message for both cases)

---

### 🔹 Events Module

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

#### 4. Get All Events (With Optional Search Query)
- **Endpoint:** `GET /api/v1/events` (or `GET /api/v1/events?search=TypeScript`)
- **Access:** Public
- **Query Parameters & Rules:**
  - `search` *(optional)*: Case-insensitive partial match (`ILIKE`) on `title` or `description`. When omitted, return all events ordered by `created_at` descending (newest first).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
      }
    ]
  }
  ```
  > 💡 An empty result returns `200` with `"data": []`.

#### 5. Get Single Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` invalid id · `404` event not found

#### 6. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).
- **Request Body:**
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```
 
- **Success Response (200 OK):** *(the example assumes no tickets have been sold yet)*
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

#### 7. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rule:** Before deleting, check whether the event has any bookings with status `confirmed`. If any exist, prohibit deletion and return `400 Bad Request` to preserve booking history. Otherwise delete the event. Any remaining `cancelled` bookings of that event are removed together with it (cascade delete).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Error Cases:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### 🔹 Bookings Module

#### 8. Book Event Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Business Rules:**
  1. Find the event by `event_id`. If not found, return `404 Not Found`.
  2. If the event's `organizer_id` equals `req.user.id`, return `403 Forbidden` (organizers cannot book their own events).
  3. If the event `date` has already passed, return `400 Bad Request`.
  4. Check if `available_seats >= tickets_booked`. If insufficient, return `400 Bad Request` (Sold Out / Insufficient seats).
  5. Calculate `total_price = event.price * tickets_booked`.
  6. Decrement `available_seats` on the event and insert the booking record with status `confirmed`.
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

#### 9. Get User Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
  > 💡 **Developer Hint:** You can populate the nested `event` object using a SQL `JOIN`, or by querying the user's bookings first, fetching the matching events from the `events` table, and structuring the nested `event` object using JavaScript/TypeScript object manipulation. An empty list returns `200` with `"data": []`.
- **Error Cases:** `401` missing/invalid token

#### 10. Cancel Booking
- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business Rules:**
  1. Find the booking. If it does not exist, return `404 Not Found`. If it exists but `attendee_id` is not `req.user.id`, return `403 Forbidden`.
  2. If the booking status is already `cancelled`, return `409 Conflict`.
  3. If the event `date` has already passed, return `400 Bad Request` (a booking cannot be cancelled after the event has started).
  4. Update the booking status to `cancelled` and add `tickets_booked` back to the event's `available_seats`.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

## 🚨 Response Patterns & HTTP Status Codes

- **Standard Success Response Structure:**
  ```json
  {
    "success": true,
    "message": "Operation description",
    "data": {}
  }
  ```
- **Standard Error Response Structure:**
  ```json
  {
    "success": false,
    "message": "Validation Error",
    "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
  }
  ```
- **HTTP Status Codes Reference:**
  - `200 OK`: Successful `GET`, `PATCH`, `DELETE` requests.
  - `201 Created`: Successful `POST` request resulting in resource creation.
  - `400 Bad Request`: Zod validation failure, invalid input, sold-out/insufficient seats, booking or cancelling for an event that already passed, `total_seats` lower than tickets sold, or deletion prohibited due to active bookings.
  - `401 Unauthorized`: Missing, expired, or invalid JWT token.
  - `403 Forbidden`: Valid token but insufficient role permissions, an organizer booking their own event, or attempting to access/modify resources owned by another user.
  - `404 Not Found`: Requested resource (`event`, `booking`, `user`) does not exist.
  - `409 Conflict`: Duplicate unique email, or conflicting state (e.g., cancelling an already cancelled booking).
  - `500 Internal Server Error`: Unexpected server or database failure.

---

## 📂 Production-Ready Folder Structure

Your project must strictly follow the **feature-based layered architecture** (`route` → `controller` → `service` → `repository`):

```text
├── README.md
├── schema.sql
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    ├── middleware/
    ├── utils/
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

Each module contains its own `route`, `controller`, `service`, `repository` and Zod validation schema files.