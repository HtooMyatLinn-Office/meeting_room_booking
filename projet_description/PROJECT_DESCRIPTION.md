# Meeting Room Booking System

## Objective

Build a small web application for managing bookings for a **single meeting room**.

The system must include:

- A backend HTTP API
- A frontend interface
- Role-based behavior
- Basic administrative management features

You may use any libraries or frameworks. **The backend API must be in Node.js.**

---

## Roles

The system supports three roles:

- **Admin**
- **Owner**
- **User**

You may design how users are created and how roles are assigned.

Authentication does not need to be production-grade, but the system must **clearly distinguish between roles** when performing actions.

---

## Core Entities

### User

Each user must have:

| Field | Description |
| ----- | ----------- |
| `id` | Unique identifier |
| `name` | Display name |
| `role` | One of: `admin`, `owner`, or `user` |

### Booking

Each booking must have:

| Field | Description |
| ----- | ----------- |
| `id` | Unique identifier |
| `userId` | Creator of the booking |
| `startTime` | Start of the reservation |
| `endTime` | End of the reservation |
| `createdAt` | When the booking was created |

---

## Booking Rules

1. **`startTime` must be before `endTime`.**
2. **Bookings must not overlap.**
3. Overlap detection must correctly handle:
   - Identical ranges
   - Partial overlaps
   - One range fully inside another
   - **Back-to-back bookings** (clearly define your logic)
4. All time handling must be **consistent** (document assumptions).
5. Invalid operations must return **clear error responses**.

---

## Permissions

### User

**Can:**

- Create booking
- View all bookings
- Delete **their own** bookings only

**Cannot:**

- Delete others’ bookings
- Manage users

### Owner

**Can:**

- Create booking
- View all bookings
- Delete **any** booking
- View bookings grouped by user
- View basic usage summary (e.g., total bookings per user)

**Cannot:**

- Create or delete users
- Change user roles

### Admin

**Can:**

- Create users
- Delete users
- Change user roles
- View all users
- View all bookings
- Delete any booking

**System behavior when deleting a user** must be clearly defined (e.g., what happens to their bookings).

---

## API Requirements

You may design the route structure. However, the API must clearly support:

- User management (admin)
- Booking creation
- Booking deletion (with permission rules enforced server-side)
- Listing bookings
- Listing users
- Summary/aggregation endpoint for owner/admin

**All permission checks must be enforced in the backend.**

---

## Frontend Requirements

The frontend must:

- Allow selecting or logging in as a specific user
- Display role clearly
- Allow:
  - Booking creation
  - Viewing bookings
  - Deleting bookings (based on role)
  - User management (admin only)
- Display validation and permission errors clearly
- Provide a usable interface (layout does not need to be visually polished)
- Communicate with your backend API

---

## Time Expectation

This assignment is designed to be completed within **3 days**.

---

## Submission

- **Deployment:** You are required to deploy your application to a free hosting service (e.g., Vercel, Render, Railway).
- **Submission:** Submit your code along with any instructions needed to access the deployed application.

---

## Related project documentation

This repository implements the brief above. For how this codebase maps to these requirements, see:

- [`docs/API.md`](../docs/API.md) — HTTP API reference (endpoints, payloads, errors)
- [`docs/PROJECT_EXPLANATION.md`](../docs/PROJECT_EXPLANATION.md) — project overview and specification alignment
- [`docs/REQUIREMENTS_CHECKLIST.md`](../docs/REQUIREMENTS_CHECKLIST.md) — requirement-by-requirement status
- [`README.md`](../README.md) — setup, API overview, deployment notes
- [`docs/PERMISSIONS.md`](../docs/PERMISSIONS.md) — permission matrix
- [`docs/BOOKING_OVERLAP.md`](../docs/BOOKING_OVERLAP.md) — overlap algorithm and time assumptions

### Original PDF

The assignment brief was also provided as:

`Meeting Room Booking System (1) (1).pdf`

This Markdown file is a readable equivalent of that document.
