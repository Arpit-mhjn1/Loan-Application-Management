# Loan Application Management System (`CrimsonVault`)

A full-stack Loan Application Management System built with a **Spring Boot (Java 17) REST API**, an embedded **SQLite** database via JDBC, and a polymorphic frosted-glass **React + Vite** frontend designed in **Figma**.

- **Live Website:** [https://crimsonvault-api.vercel.app/](https://crimsonvault-api.vercel.app/)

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

## Key Features & Dedicated Routes

### Public & Authentication (`/`, `/login`, `/register`, `/calculator`)
- **Landing Page (`/`):** Hero showcase with live interactive quote simulator, four loan program cards (`Personal`, `Home`, `Education`, `Business`), and 20× policy guardrails.
- **Role-Based Sign-In & Onboarding (`/login`, `/register`):** Register new applicant accounts or sign in via the polymorphic Applicant / Loan Officer role switcher.
- **Standalone EMI & Amortization Studio (`/calculator`):** Model monthly EMI, Principal-vs-Interest split, and annual amortization schedules before or after signing in, with direct handoff to `/apply`.

### Applicant Portal (`/dashboard`, `/apply`, `/applications`, `/notifications`)
- **Overview Dashboard (`/dashboard`):** Portfolio summary KPIs, quick feature shortcuts, and recent application highlights.
- **Loan Application Studio (`/apply`):** Submit **Personal**, **Home**, **Education**, or **Business** loans with real-time age (`>= 18`), **20× Monthly Income Cap** progress meter, PAN (`10` chars) / Aadhar (`12` digits) validation, and PDF/JPG (`< 2 MB`) document attachment checks.
- **My Applications Tracker (`/applications`):** Search and filter submissions by `ALL`, `PENDING`, `APPROVED`, or `REJECTED`, inspect ratios/documents, and read officer feedback.
- **Notifications Center (`/notifications`):** Track submission receipts and underwriting status updates with unread filtering and `Mark Read` persistence.

### Admin / Loan Officer Portal (`/admin`, `/admin/applications`, `/admin/reports`)
- **Executive Overview (`/admin`):** Total applications, Pending Queue count, Approved Volume (`$`), Portfolio Approval Rate (`%`), and pending queue preview.
- **Underwriting Applications Queue (`/admin/applications`):** Search across applicant name, PAN/Aadhar, loan type, or `#ID`, expand full KYC/document details, enter inline comments, and **Approve** or **Reject** applications.
- **Reports & Analytics (`/admin/reports`):** Category distribution breakdown bars (`Personal`, `Home`, `Education`, `Business`), 20× policy compliance count, average ticket size, and one-click **CSV Report Export**.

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
        │   ├── AdminLayout.jsx                # Protected Officer topbar & subnav layout
        │   ├── ApplicantLayout.jsx            # Protected Applicant sidebar layout
        │   └── Polymorphic.jsx                # Polymorphic Surface, Button, Field & Status primitives
        ├── pages/
        │   ├── AdminApplications.jsx          # /admin/applications — Full underwriting queue
        │   ├── AdminDashboard.jsx             # /admin — Officer overview
        │   ├── AdminReports.jsx               # /admin/reports — Portfolio analytics & CSV export
        │   ├── ApplyLoan.jsx                  # /apply — Loan Application Studio
        │   ├── EmiCalculator.jsx              # /calculator — EMI & amortization schedule
        │   ├── Home.jsx                       # / — Landing page & live quote simulator
        │   ├── Login.jsx                      # /login
        │   ├── MyApplications.jsx             # /applications — Filterable loan tracker
        │   ├── Notifications.jsx              # /notifications — Status alerts & read tracking
        │   ├── Register.jsx                   # /register
        │   └── UserDashboard.jsx              # /dashboard — Applicant overview
        └── utils/
            ├── api.js                         # Shared REST API client & session helpers
            └── finance.js                     # EMI math, amortization, CSV, & validators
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
### Live Application Screenshots

#### 1. Landing Page Hero
Landing page hero with Cherry Red, Cream, and Cobalt Blue frosted theme and floating 3D loan icons.

![Landing Page Hero](Screenshots/Screenshot%202026-12-08%20010915.png)

#### 2. Applicant Sign-In Portal
Applicant authentication view on `/login` with role switcher and validation hints.

![Applicant Sign-In Portal](Screenshots/Screenshot%202026-12-08%20010941.png)

#### 3. Loan Officer Sign-In Portal
Loan Officer (Admin) sign-in toggle with Cobalt Blue portal accent.

![Loan Officer Sign-In Portal](Screenshots/Screenshot%202026-12-08%20010952.png)

#### 4. Applicant Dashboard Overview
Applicant overview dashboard (`/dashboard`) with KPI cards and feature shortcuts.

![Applicant Dashboard Overview](Screenshots/Screenshot%202026-12-08%20011145.png)

#### 5. New Loan Application Studio
Application submission form (`/apply`) showing live 20x income cap validation and EMI preview.

![New Loan Application Studio](Screenshots/Screenshot%202026-12-08%20011212.png)

#### 6. EMI & Amortization Studio
Interactive EMI calculator (`/calculator`) with reducing-balance sliders and Principal vs. Interest split.

![EMI & Amortization Studio](Screenshots/Screenshot%202026-12-08%20011234.png)

#### 7. Annual Amortization Summary & Footer
Year-by-year repayment breakdown table and polymorphic footer.

![Annual Amortization Summary & Footer](Screenshots/Screenshot%202026-12-08%20011245.png)

#### 8. My Applications Tracker
Applicant submission tracker (`/applications`) with status filters and View ID/Income Proof actions.

![My Applications Tracker](Screenshots/Screenshot%202026-12-08%20011419.png)

#### 9. Notifications & Updates Center
Applicant notification feed (`/notifications`) with unread filter and Mark Read controls.

![Notifications & Updates Center](Screenshots/Screenshot%202026-12-08%20011435.png)

#### 10. Admin Executive Overview
Loan Officer overview (`/admin`) displaying portfolio volume, approval rate, and document quick links.

![Admin Executive Overview](Screenshots/Screenshot%202026-12-08%20011520.png)

#### 11. Admin Underwriting Queue (Pending)
Applications queue (`/admin/applications`) with inline officer review notes and Approve/Reject actions.

![Admin Underwriting Queue (Pending)](Screenshots/Screenshot%202026-12-08%20011537.png)

#### 12. Admin Underwriting Queue (Approved)
Approved loan state retaining persistent View ID and View Income document inspection buttons.

![Admin Underwriting Queue (Approved)](Screenshots/Screenshot%202026-12-08%20011611.png)

#### 13. Admin Reports & Portfolio Analytics
Portfolio analytics (`/admin/reports`) with 20x cap compliance stats, distribution bars, and CSV export.

![Admin Reports & Portfolio Analytics](Screenshots/Screenshot%202026-12-08%20011632.png)

---

## Future Enhancements
- Multipart file upload endpoint storing physical PDF/JPG documents on disk or object storage
- Password hashing (BCrypt) and JWT-based authentication tokens
- Persistent applicant notification feed and email alerts via Spring Mail
- PDF loan sanction letter export and visual portfolio analytics charts
