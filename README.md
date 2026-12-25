<div align="center">

# 🔐 Simple JWT Authentication API

An authentication app built with **Node.js** and **Express.js** that implements secure JWT-based authentication with HTTP-only cookie storage and protected route middleware.

[![Node.js](https://img.shields.io/badge/Node.js-v20.19%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**Base URL:** `http://localhost:4001`

[Getting Started](#-getting-started) · [API Reference](#-api-reference) · [Authentication Flow](#-authentication-flow) · [Security](#-security)

</div>

---

##  Table of Contents

- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Authentication Flow](#-authentication-flow)
- [Security](#-security)
- [Testing](#-testing)
- [Deployment](#️-deployment)
- [Author](#-author)

---

##  Features

-  **User Authentication** — Register and login with JWT token generation
-  **Secure Cookies** — Tokens stored in HTTP-only cookies, inaccessible to JavaScript
-  **Protected Routes** — Middleware-based access control for private endpoints
-  **Modular Architecture** — Clean separation of routes, models, and views
-  **Lightweight & Scalable** — Minimal setup with a structure designed for easy extension

---

##  Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Runtime   | Node.js (v20.19+)          |
| Framework | Express.js              |
| Auth      | JSON Web Token (JWT)    |
| Database  | MongoDB with Mongoose   |
| Passwords | bcrypt                  |
| Views     | EJS                     |
| Storage   | HTTP-only Cookies       |

---

## 📁 Project Structure

```
simple-jwt/
├── middleware/      # Auth cookie helpers and route guard
├── models/          # Mongoose user schema
├── routes/          # Authentication and route logic
├── views/           # Response handling / UI templates
├── app.js           # Main server entry point
├── .env.example     # Template for your .env file
├── package.json     # Project metadata and dependencies
└── .gitignore       # Files excluded from version control
```

---

##  Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) **v20.19 or higher**
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [MongoDB](https://www.mongodb.com/) running locally, or a connection string

### 1. Clone the Repository

```bash
git clone https://github.com/BharadwajNB/Simple-JWT-.git
cd Simple-JWT-
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill it in. The server will not start without `JWT_SECRET`.

```env
JWT_SECRET=your_super_secret_key_here
MONGO_URI=mongodb://127.0.0.1:27017/jwt
PORT=4001
```

>  **Important:** Never commit your `.env` file. Make sure it's listed in `.gitignore`.

### 4. Start the Server

```bash
node app.js
```

The server will start at:

```
http://localhost:4001
```

---

##  API Reference

Forms and JSON bodies are both accepted.

| Method | Path | Login needed | What it does |
|--------|------|--------------|--------------|
| `GET` | `/`, `/create`, `/login` | No | Home, sign-up and login pages |
| `POST` | `/create` | No | Creates an account, sets the cookie, redirects to `/dashboard` |
| `POST` | `/login` | No | Checks the password, sets the cookie, redirects to `/dashboard` |
| `GET` | `/dashboard` | Yes | Dashboard page |
| `GET` | `/profile` | Yes | The logged-in user as JSON |
| `POST` | `/logout` | No | Clears the cookie, redirects to `/login` |

### Request bodies

`POST /create` (`age` is optional):

```json
{ "username": "user1", "email": "user1@example.com", "password": "a-long-password", "age": 20 }
```

`POST /login`:

```json
{ "email": "user1@example.com", "password": "a-long-password" }
```

### Errors

| Status | When |
|--------|------|
| `400` | A required sign-up field is missing, or age is not a number |
| `401` | Wrong email or password, or a protected route without a valid token |
| `409` | The email is already registered |

On a protected route without a valid token, browsers are redirected to `/login` and API clients get the `401`.

---

## Authentication Flow

```
┌─────────┐         ┌─────────────┐         ┌─────────────┐
│  Client │         │   Express   │         │  JWT/Cookie │
└────┬────┘         └──────┬──────┘         └──────┬──────┘
     │   POST /login       │                        │
     │ ──────────────────► │                        │
     │                     │  Validate credentials  │
     │                     │ ──────────────────────►│
     │                     │  Generate JWT token    │
     │                     │ ◄──────────────────────│
     │  Set-Cookie (JWT)   │                        │
     │ ◄────────────────── │                        │
     │                     │                        │
     │   GET /profile      │                        │
     │ ──────────────────► │                        │
     │                     │  Verify JWT cookie     │
     │                     │ ──────────────────────►│
     │                     │  Token valid ✓         │
     │                     │ ◄──────────────────────│
     │   Protected data    │                        │
     │ ◄────────────────── │                        │
└────┴────┘         └──────┴──────┘         └──────┴──────┘
```

1. User signs up via `POST /create` or logs in via `POST /login`
2. Server validates credentials and generates a signed JWT
3. JWT is stored in an **HTTP-only cookie** (not accessible via JavaScript)
4. On each request to a protected route, middleware extracts and verifies the cookie
5. Access is granted if the token is valid; otherwise browsers go to `/login` and API clients get `401 Unauthorized`
6. Logging out clears the cookie. Tokens are stateless, so each one also expires after an hour

---

## 🔒 Security

| Measure | Description |
|---------|-------------|
| **JWT Stateless Auth** | No server-side sessions; tokens are self-contained |
| **HTTP-only Cookies** | Tokens are inaccessible to JavaScript, so an XSS bug cannot steal them |
| **Environment Variables** | Secret keys kept out of source code via `.env` |
| **SameSite=Strict** | The browser does not send the cookie with requests from other sites |
| **Password Hashing** | Passwords are stored as salted bcrypt hashes |
| **Middleware Protection** | Route-level auth checks using reusable middleware |

---

##  Testing

This API was tested using [Postman](https://www.postman.com/). Below are the recommended test flows:

| Flow | Endpoints |
|------|-----------|
| Happy path | `POST /create` → `POST /login` → `GET /profile` → `POST /logout` |
| Unauthorized access | `GET /profile` (without logging in) → expect `401` |
| Re-access after logout | `POST /logout` → `GET /profile` → expect `401` |

> 📎 *(Add your Postman collection link here if available)*

---

## ☁️ Deployment

This app can be deployed to any Node.js-compatible platform:

| Platform | Notes |
|----------|-------|
| [Render](https://render.com/) | Free tier available; auto-deploys from GitHub |
| [Railway](https://railway.app/) | Simple setup with environment variable support |
| [Vercel](https://vercel.com/) | Supported via serverless functions |

### Pre-deployment Checklist

- [ ] Set `JWT_SECRET` and `MONGO_URI` in your platform's environment variables
- [ ] Set `NODE_ENV=production`, which marks the cookie as `Secure`
- [ ] Serve the app over **HTTPS**, because browsers only send `Secure` cookies over HTTPS

---

##  Author

**Bharadwaj** — Backend Developer | Building scalable systems

---

##  Acknowledgements

- [Express.js](https://expressjs.com/) — Fast, minimalist web framework for Node.js
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) — JWT implementation for Node.js
- [cookie-parser](https://github.com/expressjs/cookie-parser) — Middleware to parse cookies

---

<div align="center">

Made with ❤️ by Bharadwaj · [MIT License](LICENSE)

</div>
