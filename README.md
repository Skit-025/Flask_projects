# 🔐 Notes Vault

A secure, multi-user notes management REST API built with **Flask**, **PostgreSQL**, **SQLAlchemy**, and **JWT authentication**.

Notes Vault allows users to create, read, update, and delete their own notes through authenticated API endpoints. Each user's notes are isolated using JWT-based user identification.

---

## 📌 Features

### Authentication
- User registration with email and password
- Secure password hashing
- JWT-based authentication
- Login and immediate authentication
- Duplicate email detection
- Logout through client-side JWT removal
- No email verification or OTP system

### Notes Management
- Create notes
- Retrieve all notes belonging to the authenticated user
- Retrieve a specific note
- Update notes
- Delete notes
- User-specific note isolation

### Backend
- Flask REST API
- Flask-SQLAlchemy ORM
- PostgreSQL database
- Neon PostgreSQL hosting
- JWT authentication
- Request rate limiting
- Response compression
- Environment-based configuration

---

# 🏗️ Architecture

```text
                    ┌──────────────────────┐
                    │      Frontend        │
                    │ HTML / CSS / JS      │
                    └──────────┬───────────┘
                               │
                               │ HTTP / JSON
                               ▼
                    ┌──────────────────────┐
                    │      Flask API       │
                    │                      │
                    │  Authentication      │
                    │  Notes API            │
                    └──────────┬───────────┘
                               │
                     JWT       │
                     User ID   │
                               ▼
                    ┌──────────────────────┐
                    │   SQLAlchemy ORM     │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   PostgreSQL / Neon  │
                    │                      │
                    │ users                │
                    │ notes                │
                    └──────────────────────┘
