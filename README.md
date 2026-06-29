# Employee Management System

A full-stack Employee Management System built using the MERN Stack (MongoDB, Express.js, React.js, Node.js). The application provides secure authentication, role-based access control, and complete CRUD operations for managing employee records.

---

## 📌 Features

### Authentication
- User Registration
- User Login
- JWT Authentication
- Password Hashing using bcrypt
- Protected Routes
- Role-Based Access Control (Admin & Employee)

### Employee Management
- Add Employee
- View Employee Details
- Update Employee Information
- Delete Employee
- Search Employees
- Upload Employee Profile Image

### Dashboard
- Total Employees
- Total Admins
- Department-wise Statistics
- Quick Overview Cards

### Validation
- Email Validation
- Phone Number Validation
- Required Field Validation
- Secure Password Storage

---

## 🛠️ Tech Stack

### Frontend
- React.js
- React Router DOM
- Axios
- CSS

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Authentication
- JWT (JSON Web Token)
- bcrypt.js

---


## 📊 Database Schema

### Employee

| Field | Type |
|--------|------|
| Employee ID | String |
| Name | String |
| Email | String |
| Phone | String |
| Department | String |
| Salary | Number |
| Joining Date | Date |
| Profile Image | String |

### User

| Field | Type |
|--------|------|
| Name | String |
| Email | String |
| Password | String (Hashed) |
| Role | Admin / Employee |

---

## 🔐 Authentication Flow

```
User enters Email & Password
        │
        ▼
Backend verifies credentials
        │
        ▼
bcrypt compares password
        │
        ▼
JWT Token generated
        │
        ▼
Token sent to React Frontend
        │
        ▼
Stored in LocalStorage
        │
        ▼
Token sent in Authorization Header
        │
        ▼
Protected APIs Accessed
```

---

## 🚀 REST APIs

### Authentication APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register User |
| POST | /api/auth/login | Login User |

---

### Employee APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employees | Get All Employees |
| GET | /api/employees/:id | Get Employee |
| POST | /api/employees | Add Employee |
| PUT | /api/employees/:id | Update Employee |
| DELETE | /api/employees/:id | Delete Employee |

---


## 🔒 Security Features

- Password Hashing using bcrypt
- JWT Authentication
- Protected Routes
- Role-Based Authorization
- Input Validation
- Secure API Access

---

## 👨‍💻 User Roles

### Admin

- Add Employees
- Edit Employees
- Delete Employees
- View Dashboard
- Search Employees

### Employee

- Login
- View Employee Details
- Update Own Profile (if permitted)

---


## 📈 Future Enhancements

- Email Verification
- Forgot Password
- Pagination
- Export Employee Data (PDF/Excel)
- Attendance Management
- Payroll Module
- Dark Mode

---

## 🎯 Learning Outcomes

This project helped in understanding:

- MERN Stack Development
- REST API Development
- MongoDB with Mongoose
- JWT Authentication
- Password Hashing using bcrypt
- CRUD Operations
- Role-Based Access Control
- React State Management
- Express Middleware
- Deployment using Render and Vercel

---

## 👩‍💻 Author

**Vaishali Sunepwar**

GitHub: https://github.com/111-Vaishali

---

## 📄 License

This project is created for educational and learning purposes.
