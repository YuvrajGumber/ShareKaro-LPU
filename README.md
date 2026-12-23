<div align="center">

# ShareKaro — LPU Campus Borrowing & Renting Platform

**Built exclusively for Lovely Professional University (LPU) students.**  
*Your Campus. Unlocked.*

A full-stack peer-to-peer borrowing, renting, and item-sharing marketplace designed around everyday student life at LPU — built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **FastAPI**, and **SQLAlchemy**.

![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white)

</div>

---

## Table of Contents

- [Overview](#overview)
- [The Problem & Why ShareKaro Matters at LPU](#the-problem--why-sharekaro-matters-at-lpu)
- [How ShareKaro Works (Step-by-Step)](#how-sharekaro-works-step-by-step)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [API Endpoints](#api-endpoints)
- [Design & UX Highlights](#design--ux-highlights)
- [Frequently Asked Questions](#frequently-asked-questions)
- [Roadmap](#roadmap)
- [Contributing & License](#contributing--license)

---

## Overview

**ShareKaro** is a dedicated peer-to-peer lending, borrowing, and renting platform created **specifically for Lovely Professional University (LPU) students**. Instead of buying expensive items you only need for a few days — like a scientific calculator before an exam, a tripod for a weekend shoot, a lab textbook, or sports gear — ShareKaro lets LPU students easily share and rent from fellow students right inside the campus (BH-1 to BH-6, GH blocks, academic blocks, and campus apartments).

With ShareKaro, LPU students can:
- **List items** they aren't using for **free borrowing** or **affordable paid renting** with optional refundable security deposits.
- **Discover items** in a fast, filterable **Marketplace** by category, hostel/block, price, and availability.
- **Post Wanted Requests** with a target budget and duration whenever an item isn't listed yet.
- **Chat directly inside the app** using a WhatsApp-style messaging experience with photo/file uploads, voice notes, message editing, and deletion.
- **Track every exchange** cleanly from request → handover → return → mutual star rating, backed by live **notifications**.

> **Note on Sign-Up:** ShareKaro is designed for the LPU campus community (with hostel/block pickup, LPU registration ID field, and student verification). For easier testing and demos, registration currently accepts both campus emails (`@lpu.edu.in` / `@lpu.in`) and personal emails (e.g., Gmail).

---

## The Problem & Why ShareKaro Matters at LPU

Living and studying on a huge campus like LPU means thousands of students share the exact same short-term needs every semester:
- **High short-term costs:** Buying a textbook, camera lens, soldering kit, or travel bag for just 1–2 weeks wastes money.
- **Idle items everywhere:** At the same time, hundreds of students already own those exact items sitting unused in their hostel rooms.
- **Scattered WhatsApp groups:** Asking in random WhatsApp or Telegram groups gets buried quickly with no search, no filters, no pickup details, and no trust/rating history.

**ShareKaro solves this in one place** — giving LPU students a structured, searchable, trusted platform tailored to hostel-to-hostel handovers and campus life.

---

## How ShareKaro Works (Step-by-Step)

1. **Create an Account & Profile** — Sign up in seconds, add your department, course, hostel/block, and optional LPU registration number, then verify your student status.
2. **Browse or Post a Request** — Search the **Marketplace** for what you need using category chips, price filters, and sorting. Can't find it? Post a **Wanted Request** with your max budget and how long you need it.
3. **List Your Unused Items** — Upload multiple photos (with live previews), set the price (`₹0` for free borrowing), optional security deposit, condition, and pickup block.
4. **Request & Chat Instantly** — Sending a borrow/rent request automatically notifies **and** messages the owner. You can also message directly anytime with text, photos, files, or voice notes.
5. **Confirm Handover on Campus** — Agree on a time and meetup spot (e.g., Block 34, Uni-Mall, BH-1 gate) and confirm each stage inside **Transactions**.
6. **Return & Rate Each Other** — Once the item is returned and marked complete, both students leave star ratings and feedback to build community trust.

> **No Online Payment Lock-In:** ShareKaro coordinates requests, agreements, deposits, chat, and handover tracking. Students settle any rental amount or deposit directly during the in-person campus handover.

---

## Key Features

### Authentication, Roles & Profile Management
- JWT-based authentication (`python-jose` + `bcrypt`) with persistent sessions.
- Role-based access control separating **Student** and **Admin** experiences.
- Editable user profiles with hostel/block, department, course, verification badge, and live ratings.
- Student verification workflow (`/verify`) required before sending borrow/rent requests.

### Marketplace & Listings
- Create, edit, and **soft-delete** your own listings (strict owner-only authorization; preserves transaction history safely without breaking foreign keys).
- Multi-image upload with live preview thumbnails and gallery viewer on listing details.
- Search, category filter chips, price range filtering, sorting (**Newest**, **Free**, **Low ₹**), **Grid / List view toggle**, and an instant **Quick Preview modal**.

### Wanted Requests Board
- Post requests when a desired item isn't available in the Marketplace.
- Set a **max borrow budget** and **required duration**.
- Search, filter by category, sort (**Newest**, **Highest Budget**, **Open Budget**), and click **I Have This — Message** to connect immediately with the requester.

### WhatsApp-Style Real-Time Messaging
- Start conversations directly from any listing, wanted request, or transaction.
- **Auto-message on Borrow/Rent Request:** requesting an item automatically opens/reuses a chat thread and notifies the owner.
- **Photo & File Uploads** with inline image previews and downloadable document attachments.
- **Voice Notes** recorded in-browser with the `MediaRecorder` API and playable inline audio bubbles.
- **Edit & Delete Own Messages** inline with an *edited* indicator.
- Quick-reply chips, emoji bar, and conversation search.

### Notifications & Activity Center
- Live unread polling in the top navbar with animated badge counters and floating toast popups.
- Dedicated Activity Center (`/notifications`) with filter tabs (**All**, **Unread**, **Messages**, **Requests**), **Mark all read**, and click-to-navigate links.

### Exchange Pipeline (Transactions) & Reviews
- End-to-end transaction state machine: `requested` → `agreed` → `handed_over` → `received` → `returned` → `completed` (or `cancelled`).
- Mutual star ratings and written reviews after completed exchanges.

### Admin Command Center
- Dedicated dark-glass analytics dashboard (`/admin`) displaying live platform metrics: total users, students, admins, active listings, transactions, pending verifications, and open reports.
- Automatic login redirect to `/admin` for admin accounts.

---

## Architecture

```mermaid
flowchart LR
    U[Browser / React 19 + Vite] -->|Axios + JWT Bearer| API[FastAPI Backend :8000]
    API -->|ORM| DB[(SQLite / PostgreSQL)]
    API -->|Static Mount /uploads| FS[Local File Storage]
    U -->|MediaRecorder API| API
    U -->|Canvas 60fps| BG[Interactive 3D UI Layer]
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, React Router v7, Axios, Lucide Icons |
| **Styling & Motion** | Tailwind CSS v4, custom 3D mouse-tracking `TiltCard`, HTML5 Canvas particle constellation, glassmorphism, CSS keyframes |
| **Backend** | Python 3, FastAPI 0.115, Uvicorn, Pydantic v2, Python-Multipart |
| **Database & ORM** | SQLAlchemy 2.0, Alembic migrations, SQLite (dev) / PostgreSQL (prod-ready) |
| **Auth & Security** | JWT (`python-jose`), `bcrypt` / `passlib`, owner-only resource guards |
| **AI Ready** | `google-generativeai` (Gemini SDK installed for smart descriptions & matching) |

---

## Project Structure

```text
sharekaro/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── endpoints/          # auth, users, categories, listings,
│   │   │   │                       # wanted_requests, transactions, messages,
│   │   │   │                       # notifications, reviews, reports, verification, admin
│   │   │   ├── api_router.py
│   │   │   └── deps.py             # JWT & role dependencies
│   │   ├── core/security.py        # Password hashing & JWT helpers
│   │   ├── models/                 # SQLAlchemy ORM models
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py                 # FastAPI app, CORS, /uploads mount, safe migrations
│   ├── uploads/                    # Uploaded listing photos & chat attachments
│   ├── requirements.txt
│   └── sharekaro.db                # Local development SQLite database
├── frontend/
│   ├── public/favicon.svg          # Custom 3D isometric ShareKaro favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnimatedBackdrop.tsx  # Interactive 60fps canvas constellation
│   │   │   ├── ConfirmModal.tsx      # Animated dark-glass delete modal
│   │   │   ├── ErrorBoundary.tsx     # Graceful runtime error fallback
│   │   │   ├── Navbar.tsx            # Dark glass pill navbar + live notifications
│   │   │   ├── PrivateRoute.tsx
│   │   │   ├── ShareKaroLogo.tsx     # Custom 3D isometric SVG logo
│   │   │   └── TiltCard.tsx          # Mouse-tracking 3D perspective card
│   │   ├── context/AuthContext.tsx
│   │   ├── pages/                    # Landing, Login, Register, Dashboard,
│   │   │                             # Marketplace, ListingDetail, CreateListing,
│   │   │                             # WantedRequests, CreateWantedRequest,
│   │   │                             # Messages, Notifications, Transactions,
│   │   │                             # Profile, VerifyAccount, AdminDashboard
│   │   ├── services/api.ts           # Typed Axios API client
│   │   ├── App.tsx
│   │   └── index.css                 # Tailwind v4 theme + custom animations
│   ├── index.html
│   └── package.json
└── docs/
    └── DATABASE_SCHEMA.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd sharekaro
```

### 2. Start the Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- API base URL: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 3. Start the Frontend (React + Vite)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
- App URL: `http://localhost:5173`

### 4. Production Build Check
```bash
cd frontend
npm run build
```

---

## Demo Accounts

One-click **Student Demo** and **Admin Demo** autofill buttons are built directly into the Login page (`/login`):

| Role | Email | Password | Lands On |
|---|---|---|---|
| **Student** | `student1@lpu.edu.in` | `password123` | `/dashboard` |
| **Admin** | `admin@sharekaro.local` | `admin123` | `/admin` |

> You can also register a brand-new account using any personal email address on `/register`.

---

## API Endpoints

| Domain | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` |
| **Users** | `GET /api/users/me`, `PUT /api/users/me`, `GET /api/users/` |
| **Listings** | `GET /api/listings/` (supports `search`, `category_id`, `owner_id`, `max_price`, `free_only`), `POST /api/listings/` (multipart), `GET /api/listings/{id}`, `PUT /api/listings/{id}`, `DELETE /api/listings/{id}` (owner/admin soft delete) |
| **Wanted Requests** | `GET /api/wanted-requests/`, `POST /api/wanted-requests/`, `PUT /api/wanted-requests/{id}`, `DELETE /api/wanted-requests/{id}` |
| **Transactions** | `GET /api/transactions/`, `POST /api/transactions/` (auto-messages & notifies owner), `PUT /api/transactions/{id}` |
| **Messages** | `GET /api/messages/conversations`, `POST /api/messages/conversations`, `GET /api/messages/conversations/{id}/messages`, `POST /api/messages/conversations/{id}/messages`, `POST /api/messages/conversations/{id}/upload`, `PUT /api/messages/conversations/{id}/messages/{msg_id}`, `DELETE /api/messages/conversations/{id}/messages/{msg_id}` |
| **Notifications** | `GET /api/notifications/`, `GET /api/notifications/unread-count`, `PUT /api/notifications/{id}/read` |
| **Reviews & Reports** | `POST /api/reviews/`, `GET /api/reviews/user/{user_id}`, `POST /api/reports/`, `GET /api/reports/` |
| **Admin** | `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/listings`, `GET /api/admin/transactions` |

---

## Design & UX Highlights

- **Custom 3D Brand Identity:** Isometric SVG **ShareKaro** logo and matching browser tab favicon (`public/favicon.svg`).
- **Interactive 3D Surfaces:** Mouse-tracking `TiltCard` component with dynamic `rotateX`/`rotateY` perspective and radial specular glare.
- **Live Canvas Backdrop:** Lightweight 60fps particle constellation (`AnimatedBackdrop.tsx`) with subtle mouse reactivity and calm ambient lighting.
- **Dark-Glass Consistency:** Unified frosted dark-slate glass aesthetic across the Navbar, Landing, Login, Marketplace, Listing Detail, Wanted Requests, Messages, Notifications, Transactions, Dashboard, Profile, and Admin Console.
- **Zero Native Browser Popups:** Custom animated `ConfirmModal` replaces all `window.confirm()` dialogs for deleting listings, requests, and messages.
- **Error Resilience:** React `ErrorBoundary` prevents silent blank screens, and automatic SQLite startup column checks keep local dev databases in sync.

---

## Frequently Asked Questions

**Who is ShareKaro built for?**  
ShareKaro is built specifically for **Lovely Professional University (LPU)** students who want to borrow, lend, or rent items easily within the campus community.

**Does ShareKaro charge any commission or process online payments?**  
No. ShareKaro is completely free to use for students. It handles discovery, requests, chat, handover tracking, and ratings — while any agreed rental fee or refundable deposit is settled directly between students during pickup.

**What happens when I delete a listing that already has past requests?**  
ShareKaro performs a safe **soft delete** — the listing is removed immediately from the Marketplace and Dashboard, while historical transactions and messages remain intact. Only the listing's owner (or an admin) can delete it.

**Why did a borrow request also appear in Messages?**  
For smoother coordination, submitting a borrow or rent request automatically creates (or reuses) a conversation with the item owner and sends an introductory message so you can immediately decide on a pickup time and campus location.

---

## Roadmap

- WebSocket real-time messaging (replacing 4–5s polling)
- Google Gemini AI listing description generator & semantic search
- Cloud media storage (S3 / Cloudinary) & PostgreSQL production deployment
- Automated due-date / overdue reminder scheduler
- Unit & end-to-end test suite (`pytest` + Playwright)

---

## Contributing & License

Contributions, issues, and feature requests are welcome!  
Built as a full-stack campus innovation & portfolio project. Licensed under the **MIT License**.
