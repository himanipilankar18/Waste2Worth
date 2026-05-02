# Waste2Worth - Development Setup

## Prerequisites

- **Node.js** (v16+)
- **npm** or **bun**
- **MongoDB** (local or Atlas cloud instance)
- **Git**

## Quick Start

### 1. Clone & Install

```bash
# Clone repository
git clone <repo-url>
cd waste2worth

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

#### Backend Setup

```bash
cd backend

# Copy the example env file
cp .env.example .env

# Edit .env with your actual values
# Required:
#   - PORT: Server port (default: 8080)
#   - JWT_SECRET: Generate with: openssl rand -hex 32
#   - MONGO_URI: MongoDB connection string
#   - GEMINI_API_KEY: Google Gemini API key (get from https://aistudio.google.com)
#   - FRONTEND_URL: Frontend URL (default: http://localhost:5173)
```

**MongoDB Options:**

- **Local:** `mongodb://127.0.0.1:27017/Waste2Worth`
- **Atlas Cloud:** `mongodb+srv://username:password@cluster.mongodb.net/waste2worth`

To use Atlas:
1. Create MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Add your IP to Network Access
4. Create a database user
5. Copy connection string from Connect button

#### Frontend Setup

```bash
cd ../frontend

# No .env needed for basic development
# All API calls default to http://localhost:8080
```

### 3. Start Development Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

Expected output:
```
🚀 Server is running on port 8080
✅ MongoDB connected successfully
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### 4. Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8080
- **API Docs:** http://localhost:8080 (root endpoint returns status)

---

## Environment Variables Reference

### Backend (.env)

| Variable | Required | Example | Notes |
|----------|----------|---------|-------|
| `PORT` | No | `8080` | Server port |
| `JWT_SECRET` | Yes | `abc123...` | Generate: `openssl rand -hex 32` |
| `MONGO_URI` | Yes | `mongodb+srv://...` | MongoDB connection string |
| `GEMINI_API_KEY` | Yes | `AIzaSy...` | Get from Google AI Studio |
| `FRONTEND_URL` | No | `http://localhost:5173` | CORS origin |

---

## Troubleshooting

### MongoDB Connection Error

```
❌ MongoDB connection error: Error: querySrv ECONNREFUSED
```

**Solutions:**
1. Check MongoDB is running (local) or cluster is active (Atlas)
2. Verify `MONGO_URI` in `.env` is correct
3. If using Atlas, ensure your IP is in Network Access whitelist
4. Try local MongoDB: `MONGO_URI=mongodb://127.0.0.1:27017/Waste2Worth`

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::8080
```

**Solution:** Change `PORT` in `.env` or kill process on port 8080

### CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:** Ensure `FRONTEND_URL` in `.env` matches your frontend URL (default: http://localhost:5173)

---

## Git & Deployment

### Before Pushing

- **Never commit `.env`** — it's in `.gitignore`
- Copy `.env.example` as template for new deployments
- Remove sensitive data from logs

### Production Deployment

1. Set real environment variables on hosting platform
2. Ensure MongoDB Atlas IP whitelist includes production server
3. Build frontend: `cd frontend && npm run build`
4. Deploy `backend/` and `frontend/dist/`

---

## Project Structure

```
waste2worth/
├── backend/               # Node.js Express server
│   ├── controllers/       # Route handlers
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API endpoints
│   ├── middleware/        # Auth, uploads, etc.
│   ├── uploads/          # User uploads (not committed)
│   ├── server.js         # Main entry point
│   └── .env.example      # Environment template
├── frontend/              # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   └── services/     # API calls
│   ├── vite.config.ts    # Vite config
│   └── tailwind.config.ts
└── package.json          # Root workspace (optional)
```

---

## Available Scripts

### Backend

```bash
npm run dev      # Start with nodemon (watch mode)
npm start        # Start production server
npm test         # Run tests (if configured)
```

### Frontend

```bash
npm run dev      # Start Vite dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## Support

For issues or questions, check existing documentation in `backend/API_DOCUMENTATION.md` or raise an issue in the repository.
