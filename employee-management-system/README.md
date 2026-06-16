# Employee Management System (EMS)

A full-stack, secure, and responsive Employee Management System built with the MERN stack (MongoDB, Express, React, Node.js) and custom Vanilla CSS. The application features user authentication, role-based access control (Admin vs. Employee), comprehensive employee profiles CRUD, image uploads, dynamic analytics cards, and direct search filtering.

---

## 🚀 Key Features

1. **Authentication & Authorization**:
   - Secure login and registration.
   - JWT-based authentication with storage in client state/local storage.
   - Role-Based Access Control (RBAC):
     - **Admin**: Full authority to create, view, edit, and delete employee records, upload profile pictures, and access dashboard metrics.
     - **Employee**: Directory viewer rights (read-only search access), own profile viewer, and dashboard metrics. Cannot create, edit, or delete employees.

2. **Employee Directory CRUD**:
   - Full Create, Read, Update, and Delete operations for Admins.
   - Profile image uploads (integrated with **Multer** storage limits and type checks).
   - Real-time directory searching by Name, Department, or Email.

3. **Analytics Dashboard**:
   - Real-time aggregation of metrics: Total Employees, Total Departments, and Average Salary.
   - Carousel-like feed of Recent Joiners.
   - Quick Links mapping standard operations based on permissions.

4. **Premium Aesthetics**:
   - Modern dark theme using glassmorphism components (`backdrop-filter` blur).
   - Rich interactive CSS variables, custom loaders, responsive layouts, hover effects, and slide-up modal overlays.

---

## 🛠️ Technology Stack

* **Frontend**: React (Vite compilation), React Router DOM (v6), Axios, Context API, Vanilla CSS.
* **Backend**: Node.js, Express.js.
* **Database**: MongoDB Atlas with Mongoose schemas.
* **Authentication**: JWT token signing, Bcrypt password hashing.
* **File Uploads**: Multer disk-storage for employee photos.

---

## 📂 Project Structure

```text
employee-management-system/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── EmployeeList.jsx
│       │   ├── AddEmployee.jsx
│       │   ├── EditEmployee.jsx
│       │   └── Profile.jsx
│       ├── services/
│       │   └── api.js
│       └── styles/
│           └── index.css
│
└── server/
    ├── package.json
    ├── server.js
    ├── .env.example
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── employeeController.js
    │   └── dashboardController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── roleMiddleware.js
    │   ├── uploadMiddleware.js
    │   └── validationMiddleware.js
    ├── models/
    │   ├── User.js
    │   └── Employee.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── employeeRoutes.js
    │   └── dashboardRoutes.js
    └── uploads/             # (Auto-created for local profile image storage)
```

---

## 🔌 API Endpoints Summary

### Authentication API (`/api/auth`)
* `POST /api/auth/register` - Registers a new user. Expects `name`, `email`, `password`, and optional `role` ('admin' or 'employee').
* `POST /api/auth/login` - Authenticates user credentials. Returns JWT.
* `GET /api/auth/profile` - Fetches authenticated user's account summary. (Bearer JWT required).

### Employees CRUD API (`/api/employees`)
* `GET /api/employees` - Lists all employees. Optional query param: `?search=keyword` (matches name, department, or email).
* `GET /api/employees/:id` - Retrieves detailed employee record.
* `POST /api/employees` - Creates a new employee. **(Admin only)**. Handles multipart file uploads under field name `profileImage`.
* `PUT /api/employees/:id` - Modifies employee details. **(Admin only)**. Handles optional image updates.
* `DELETE /api/employees/:id` - Removes employee record. **(Admin only)**. Deletes associated local photo file.

### Dashboard Statistics API (`/api/dashboard`)
* `GET /api/dashboard/stats` - Calculates count metrics, average salary, and lists the 5 most recent joiners.

---

## ⚙️ Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) installed (v16+ recommended).
* A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account and database instance.

### 1. Backend Server Setup
1. Open a terminal in `server/` directory:
   ```bash
   cd server
   ```
2. Install server-side dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` root directory:
   - You can copy the contents of `.env.example`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` to include your specific MongoDB Atlas credentials:
     ```env
     PORT=5000
     MONGODB_URI=mongodb+srv://<username>:<password>@your-cluster.mongodb.net/employee_db?retryWrites=true&w=majority
     JWT_SECRET=your_jwt_secret_key_here
     NODE_ENV=development
     ```
4. Start the backend in development (utilizing `nodemon` hot reloading):
   ```bash
   npm run dev
   ```
   The console should output:
   `MongoDB Connected: <cluster-host>`
   `Server running in development mode on port 5000`

### 2. Frontend Client Setup
1. Open a new terminal in `client/` directory:
   ```bash
   cd client
   ```
2. Install client-side dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   This will boot the client and automatically open `http://localhost:3000` in your browser.

---

## 🧪 Testing Guidelines

1. **Verify Registration**:
   - Register an user with the **Admin** role selected in the dropdown.
   - Register a second user with the **Employee** role selected.
2. **Admin Operations**:
   - Login as the Admin user.
   - Go to "Add Employee", upload a picture, fill in details (make sure Salary is positive, dates are selected) and submit.
   - Verify that they appear in the "Employees" list and on the "Dashboard" stats.
   - Test "Search" by typing a department or email in the search input.
   - Test editing details or uploading a replacement image.
3. **Employee Operations**:
   - Sign in as the Employee user.
   - Access the dashboard and observe that counts and average salary are shown.
   - Navigate to the employee directory. Confirm you can search and "View" full details in the modal, but the "Add", "Edit", and "Delete" actions are hidden.
   - Test directly navigating to `/employees/add`. The router guard will intercept and redirect you back to `/dashboard` as you are unauthorized.
