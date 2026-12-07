# Loan Application Management System

## Overview
This is a modern, full-stack Web Application for managing loan applications. It features a premium, interactive UI built with React (Vite) and a robust backend built with Java Spring Boot and an embedded SQLite database.

## Tech Stack
- **Frontend:** React (Vite), React Router, Lucide Icons, Vanilla CSS (Glassmorphism design)
- **Backend:** Java Spring Boot, REST APIs, JDBC
- **Database:** SQLite (Embedded, ZERO server installation required)

## Project Folder Structure
```
LoanApplicationSystem/
│── backend/                 # Spring Boot Java Application
│   ├── src/main/java/...    # Controllers, DAOs, Models
│   ├── src/main/resources/  # Database schemas
│   └── pom.xml              # Maven dependencies
│
└── frontend/                # Vite React Application
    ├── src/                 # Pages, Components, CSS
    ├── package.json         # Node dependencies
    └── vite.config.js
```

## How to Run the Project

Since this is now a full-stack web application, you need to run **both** the backend server and the frontend development server simultaneously.

### Step 1: Start the Backend (Spring Boot)
1. Open the **`backend`** folder in your Java IDE (VS Code, Eclipse, or IntelliJ).
2. Allow your IDE to resolve the Maven dependencies (it will download Spring Boot and SQLite JDBC automatically).
3. Open `backend/src/main/java/main/BackendApplication.java`.
4. Run this file. The Spring Boot server will start on port `8080` and the database (`loan_management.db`) will be automatically created inside the `backend` folder.

### Step 2: Start the Frontend (React/Vite)
1. Open a terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the necessary Node modules (you only need to do this once):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. The terminal will output a local URL (usually `http://localhost:5173/`). Open this URL in your web browser.

### Step 3: Log In
- **Applicant:** Click "Register here" on the login page to create a new user account and apply for loans.
- **Admin:** Check the "Login as Administrator" box on the login screen and use the default credentials:
  - **Username:** `admin`
  - **Password:** `admin123`
