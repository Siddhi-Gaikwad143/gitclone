# GitClone — MERN Stack GitHub Clone

A fully-featured GitHub-like version control platform built with the MERN stack and a **custom VCS engine** (no Git used internally).

---

## 🚀 Features

- **Authentication** — JWT-based register/login
- **Repositories** — Create, view, delete public/private repos
- **Custom VCS Engine** — Built from scratch in `/server/vcs/vcsEngine.js`
  - Full file snapshots per commit
  - Change tracking (added / modified / deleted / unchanged)
  - Commit history with parent references
  - Restore to any previous commit
- **File Explorer** — Browse repo file tree
- **Code Viewer** — Syntax-highlighted file contents with line numbers
- **Diff View** — Side-by-side and unified diff between commits
- **Stars** — Star/unstar repositories
- **Responsive UI** — GitHub-inspired dark theme with Tailwind CSS

---

## 📁 Project Structure

```
gitclone/
├── client/                    # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── common/        # Shared UI components
│       │   ├── layout/        # Navbar
│       │   └── repo/          # Repo-specific components
│       ├── context/           # AuthContext
│       ├── hooks/             # Custom React hooks
│       ├── pages/             # Route pages
│       └── utils/             # API client, helpers
└── server/                    # Express backend
    ├── controllers/           # Route handlers
    ├── middleware/            # Auth middleware
    ├── models/                # Mongoose models
    ├── routes/                # Express routers
    ├── storage/               # File storage (auto-created)
    └── vcs/
        └── vcsEngine.js       # ⭐ Custom VCS engine
```

---

## ⚙️ Setup & Installation

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- npm

### 1. Clone / Extract the project

```bash
unzip gitclone.zip
cd gitclone
```

### 2. Setup the Server

```bash
cd server
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET
npm install
```

### 3. Setup the Client

```bash
cd ../client
npm install
```

### 4. Run in Development

**Terminal 1 — Server:**
```bash
cd server
npm run dev
```

**Terminal 2 — Client:**
```bash
cd client
npm start
```

The app will be available at **http://localhost:3000**

---

## 🔧 Environment Variables (server/.env)

| Variable        | Description                        | Default                          |
|-----------------|------------------------------------|----------------------------------|
| `PORT`          | Server port                        | `5000`                           |
| `MONGO_URI`     | MongoDB connection string          | `mongodb://localhost:27017/gitclone` |
| `JWT_SECRET`    | Secret key for JWT signing         | *(required — change this!)*     |
| `JWT_EXPIRES_IN`| Token expiry                       | `7d`                             |
| `CLIENT_URL`    | Frontend URL for CORS              | `http://localhost:3000`          |
| `NODE_ENV`      | Environment                        | `development`                    |

---

## 🔌 API Reference

### Auth
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | `/api/auth/register`  | Register user      |
| POST   | `/api/auth/login`     | Login              |
| GET    | `/api/auth/me`        | Get current user   |
| PATCH  | `/api/auth/profile`   | Update profile     |

### Repositories
| Method | Endpoint                  | Description            |
|--------|---------------------------|------------------------|
| GET    | `/api/repos`              | List repos             |
| POST   | `/api/repos`              | Create repo            |
| GET    | `/api/repos/:owner/:name` | Get single repo        |
| PATCH  | `/api/repos/:id`          | Update repo            |
| DELETE | `/api/repos/:id`          | Delete repo            |
| POST   | `/api/repos/:id/star`     | Toggle star            |

### Commits
| Method | Endpoint                              | Description        |
|--------|---------------------------------------|--------------------|
| POST   | `/api/commits/:repoId`                | Create commit      |
| GET    | `/api/commits/:repoId`                | Get history        |
| GET    | `/api/commits/:repoId/:hash`          | Get commit detail  |
| GET    | `/api/commits/:repoId/:hash/diff/*`   | Get file diff      |
| POST   | `/api/commits/:repoId/restore/:hash`  | Restore commit     |

### Files
| Method | Endpoint                          | Description        |
|--------|-----------------------------------|--------------------|
| GET    | `/api/files/:repoId/tree`         | Get file tree      |
| GET    | `/api/files/:repoId/content/*`    | Read file content  |

---

## 🧠 How the Custom VCS Works

The VCS engine (`server/vcs/vcsEngine.js`) works without Git:

1. **Commit creation**: Each commit stores a **full snapshot** of all files on disk at `storage/<repoId>/<commitHash>/<filePath>`
2. **Change detection**: Files are hashed (SHA-256) and compared against the parent commit to classify as `added`, `modified`, `unchanged`, or `deleted`
3. **History**: Each commit stores a reference to its parent commit, forming a linked list
4. **Restore**: Extracting files from any commit and re-committing them creates a restore point
5. **Diff**: A custom LCS (Longest Common Subsequence) algorithm generates line-by-line diffs

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router 6, Tailwind CSS |
| Backend    | Node.js, Express 4                |
| Database   | MongoDB, Mongoose                 |
| Auth       | JWT (jsonwebtoken), bcryptjs      |
| VCS        | Custom (no Git)                   |
| Validation | express-validator                 |
