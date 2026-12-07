# Loan Application Management System (`CrimsonVault`)

A full-stack Loan Application Management System built with a **Spring Boot (Java 17) REST API**, an embedded **SQLite** database via JDBC, and a polymorphic frosted-glass **React + Vite** frontend designed in **Figma**.

---

## Design System & Figma Prototype

- **Figma Design File:** [Loan Application Management System — Interactive UI](https://www.figma.com/design/CPW2IoRE1JlWYPpxx2Pfae)
- **Visual Direction:** Warm **Cream** canvas (`#FAF5EB` / `#FCF9F3`) and **Crimson Red** brand surfaces (`#B91C1C` / `#DC2626`) layered with frosted `backdrop-filter: blur(...)` refraction over ambient blurred orbs, recessed tactile cream wells, and **Cobalt Blue** (`#1D4ED8`) interactive accents and focus rings.
- **Polymorphic UI Architecture:** Shared `<Surface>` (`glass` | `recessed` | `crimson` | `cobalt`), `<ActionButton>`, `<StatusBadge>`, and `<FormField>` primitives in [Polymorphic.jsx](frontend/src/components/Polymorphic.jsx) synchronized with Figma variable collections and component sets.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Lucide Icons, Vanilla CSS (`Playfair Display`, `Plus Jakarta Sans`, `JetBrains Mono`) |
| **Backend** | Java 17, Spring Boot 3.2.3 (`spring-boot-starter-web`), REST Controllers, DAO Pattern, JDBC |
| **Database** | Embedded SQLite (`sqlite-jdbc` 3.45.1.0, zero server setup) + reference schema in `schema.sql` |
| **Design** | Figma Design Tokens, Auto-Layout Component Sets, Smart-Animate Prototype |

---

## Key Features

### Applicant Portal (`/login`, `/register`, `/dashboard`)
- **Account Onboarding & Role-Based Sign-In:** Register new applicant accounts or sign in via the polymorphic Applicant / Loan Officer role switcher.
- **Loan Application Studio:** Submit **Personal**, **Home**, **Education**, or **Business** loans with Full Name, Date of Birth, PAN (10 chars) / Aadhar (12 digits), Employment Type, Reason, and Document Attachment checks.
- **Real-Time Policy Validations:**
  - Applicant age verification (`>= 18` years from DOB).
  - Live **20× Monthly Income Cap** progress meter (`loanAmount <= 20 * monthlyIncome`).
  - Document checks accepting `.pdf`, `.jpg`, or `.jpeg` under `2 MB`.
- **Interactive EMI Estimator:** Adjust loan tenure (`6–84` months) and APR (`6%–18%`) to compute monthly EMI, total interest, and Principal-vs-Interest split.
- **Status Tracking:** Filter personal applications by `ALL`, `PENDING`, `APPROVED`, or `REJECTED` and inspect officer review notes.

### Admin / Loan Officer Portal (`/admin`)
- **Executive Analytics Cards:** Total applications, Pending Queue count, Approved Volume (`$`), and Portfolio Approval Rate (`%`).
- **Search & Status Filtering:** Search live across applicant name, PAN/Aadhar, loan type, or `#ID`, and filter by application status.
- **Underwriting Review Workflow:** Inspect the computed `loanAmount / monthlyIncome` ratio, enter inline officer comments, and **Approve** or **Reject** pending requests.

---

## Project Folder Structure

```text
LoanApplicationSystem/
├── .gitignore
├── README.md
├── sqlite-jdbc-3.45.1.0.jar
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/
│       │   ├── controller/
│       │   │   ├── AuthController.java        # /api/auth/register, /login, /admin/login
│       │   │   └── LoanController.java        # /api/loans/submit, /user/{id}, /admin/all, /admin/review/{id}
│       │   ├── dao/
│       │   │   ├── LoanApplicationDAO.java
│       │   │   └── UserDAO.java
│       │   ├── main/
│       │   │   └── BackendApplication.java    # Spring Boot entry point
│       │   ├── model/
│       │   │   ├── LoanApplication.java
│       │   │   └── User.java
│       │   └── utility/
│       │       ├── DatabaseConnection.java    # Embedded SQLite auto-initializer
│       │       └── ValidationUtil.java
│       └── resources/
│           └── database/
│               └── schema.sql
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css                          # Red/Cream/Cobalt design tokens & glass blur system
        ├── main.jsx
        ├── components/
        │   └── Polymorphic.jsx                # Polymorphic Surface, Button, Field & Status primitives
        ├── pages/
        │   ├── AdminDashboard.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── UserDashboard.jsx
        └── utils/
            └── finance.js                     # EMI math, age, PAN/Aadhar & file validators
```

---

## REST API & Database Overview

### Backend Endpoints (`http://localhost:8080`)
- `POST /api/auth/register` — Create an applicant account
- `POST /api/auth/login` — Authenticate applicant (`email`, `password`)
- `POST /api/auth/admin/login` — Authenticate loan officer (`username`, `password`)
- `POST /api/loans/submit` — Submit a new loan application
- `GET /api/loans/user/{userId}` — Fetch applications for a specific applicant
- `GET /api/loans/admin/all` — Fetch all loan applications for underwriting
- `POST /api/loans/admin/review/{appId}` — Update application `status` and `comments`

### Embedded SQLite Tables
When the backend starts for the first time, `DatabaseConnection.java` automatically creates `loan_management.db` in the working directory with:
- `users` (`id`, `full_name`, `email`, `password`, `role`, `created_at`)
- `admins` (`id`, `username`, `password`) — seeded with default officer credentials
- `loan_applications` (`id`, `user_id`, `full_name`, `dob`, `pan_aadhar`, `loan_type`, `loan_amount`, `monthly_income`, `employment_type`, `reason`, `id_proof_path`, `income_proof_path`, `status`, `admin_comments`, `created_at`)
- `notifications` (`id`, `user_id`, `message`, `is_read`, `created_at`)

---

## How to Run Locally

Run **both** the Spring Boot backend and the React/Vite frontend simultaneously.

### 1. Start the Backend (Spring Boot)
1. Open the `backend` folder in VS Code, IntelliJ IDEA, or Eclipse (or use Maven from the terminal).
2. Let Maven download Spring Boot and `sqlite-jdbc` dependencies from `backend/pom.xml`.
3. Run `backend/src/main/java/main/BackendApplication.java` (or `mvn spring-boot:run` inside `backend/`).
4. The API server starts on **`http://localhost:8080`** and initializes `loan_management.db` automatically.

### 2. Start the Frontend (React + Vite)
1. Open a terminal in `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies (first time only):
   ```bash
   npm install
   ```
3. Launch the development server:
   ```bash
   npm run dev
   ```
4. Open the local Vite URL shown in the terminal (typically `http://localhost:5173/`) in your browser.

---

## Default Credentials

- **Applicant:** Click **Create an Account** on `/login` (or visit `/register`) to register a new applicant user.
- **Loan Officer (Admin):** Select the **Loan Officer (Admin)** tab on `/login` and sign in with:
  - **Username:** `admin`
  - **Password:** `admin123`

---

## Screenshots

- *Figma Design Screens:* View all 4 screens, tokens, and interactive flows in the [Figma file](https://www.figma.com/design/CPW2IoRE1JlWYPpxx2Pfae).
- *Live App Preview:* Add screenshots of your local `/login`, `/dashboard`, and `/admin` views under `docs/screenshots/` here.

---

## Future Enhancements
- Multipart file upload endpoint storing physical PDF/JPG documents on disk or object storage
- Password hashing (BCrypt) and JWT-based authentication tokens
- Persistent applicant notification feed and email alerts via Spring Mail
- PDF loan sanction letter export and visual portfolio analytics charts
