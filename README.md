# 🐇 RabbitAI — Sales Insight Automator

AI-powered sales data analysis and email delivery platform. Upload a `.csv` or `.xlsx` file with sales data, and an LLM generates a professional narrative summary that gets emailed to any recipient.

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v20+)
- A **Groq** or **Google Gemini** API key (free tiers available)
- SMTP credentials for sending emails (Gmail App Password, Brevo, Resend, etc.)


### 2. Backend

```bash
cd server
npm install
npm run dev
```

Backend → **http://localhost:4000**  
Swagger → **http://localhost:4000/api-docs**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend → **http://localhost:5173**

---

## 🐳 Docker

Run the entire stack in containers:

```bash
cp server/.env.example server/.env
# Edit server/.env with your credentials

docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Swagger Docs | http://localhost:4000/api-docs |

---

## 🔐 Security

This application implements multiple layers of security:

| Layer | Implementation |
|---|---|
| **Helmet.js** | Sets security HTTP headers (X-Content-Type-Options, X-Frame-Options, CSP, etc.) |
| **CORS** | Configurable origin whitelist via `CORS_ORIGIN` env var |
| **Rate Limiting** | 100 requests per 15 min per IP (express-rate-limit) |
| **Input Validation** | Server-side email format validation, file type whitelist (.csv/.xlsx only), 10 MB file size limit |
| **Data Capping** | Max 500 rows processed to prevent AI prompt injection and cost overruns |
| **XSS Protection** | DOMPurify sanitizes all AI-generated HTML before rendering |
| **Non-Root Docker** | Backend container runs as unprivileged user |
| **Nginx Hardening** | Security headers (X-Frame-Options, X-XSS-Protection, Referrer-Policy) |
| **Environment Validation** | Fail-fast startup if required env vars are missing |

---

## 🔐 Environment Variables

Create `server/.env` (copy from `server/.env.example`) and configure:

### Server

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `4000` | Port the backend server runs on |
| `CORS_ORIGIN` | No | `*` | Allowed CORS origins |
| `API_URL` | No | `http://localhost:4000` | Public API URL for Swagger docs |

### AI Provider

| Variable | Required | Default | Description |
|---|---|---|---|
| `AI_PROVIDER` | No | `groq` | Which AI to use: `groq` or `gemini` |
| `GROQ_API_KEY` | Yes (if groq) | — | Get it free from [console.groq.com](https://console.groq.com) |
| `GROQ_MODEL` | No | `llama-3.3-70b-versatile` | Groq model to use |
| `GEMINI_API_KEY` | Yes (if gemini) | — | Get it from [aistudio.google.com](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model to use |

### Email (SMTP)

| Variable | Required | Default | Description |
|---|---|---|---|
| `SMTP_HOST` | Yes | `smtp.gmail.com` | SMTP server hostname |
| `SMTP_PORT` | Yes | `587` | SMTP port (587=STARTTLS, 465=TLS) |
| `SMTP_USER` | Yes | — | SMTP username / email address |
| `SMTP_PASS` | Yes | — | SMTP password or app-specific password |
| `SMTP_FROM` | No | Same as `SMTP_USER` | "From" address on sent emails |

> **Gmail Users:** Enable 2FA on your Google account, then generate an [App Password](https://myaccount.google.com/apppasswords) to use as `SMTP_PASS`.

---

## 📡 API Reference

Interactive Swagger UI is available at `/api-docs` when the server is running.

### `POST /api/upload`

Upload a sales data file and receive an AI-generated report via email.

**Request:** `multipart/form-data`
| Field | Type | Description |
|---|---|---|
| `file` | File | `.csv` or `.xlsx` file (max 10 MB) |
| `email` | String | Recipient email address |

**Response (200):**
```json
{
  "success": true,
  "message": "Report generated and sent to user@example.com",
  "report": "<h2>Executive Summary</h2>...",
  "rowsProcessed": 100,
  "durationMs": 12345
}
```

### `GET /api/health`

Returns server health status, version, and uptime.

---

## 🧪 Testing

```bash
cd server
npm test
```

Tests cover:
- File parser (CSV parsing, row capping, auto-detection)
- Input validation (email format, edge cases)
- Environment validation (missing keys, provider configs)

---

## 🏗 Architecture

```
RabbitAI/
├── .github/workflows/ci.yml     # CI/CD pipeline
├── docker-compose.yml            # Full-stack orchestration
├── frontend/
│   ├── Dockerfile                # Multi-stage Nginx build
│   ├── nginx.conf                # SPA routing + API proxy + CSP
│   └── src/
│       ├── components/           # Modular React components
│       │   ├── Header.jsx
│       │   ├── StepIndicator.jsx
│       │   ├── UploadZone.jsx
│       │   ├── StatusCard.jsx
│       │   ├── ReportPreview.jsx # Full-page report view (ReportView)
│       │   └── SettingsPanel.jsx # AI provider / key / model settings
│       ├── hooks/
│       │   └── useFileUpload.js  # Custom upload logic hook
│       ├── utils/
│       │   └── settingsStorage.js # localStorage settings persistence
│       ├── App.jsx
│       └── index.css             # Apple-style design system
└── server/
    ├── Dockerfile                # Multi-stage, non-root user
    ├── __tests__/                # Jest test suites
    └── src/
        ├── config/swagger.js
        ├── middleware/
        │   ├── validateUpload.js
        │   └── errorHandler.js
        ├── routes/upload.js
        ├── services/
        │   ├── aiService.js
        │   └── emailService.js
        └── utils/
            ├── fileParser.js
            └── validateEnv.js
```

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express |
| AI Engine | Groq (Llama 3.3) / Google Gemini |
| Email | Nodemailer (SMTP) |
| API Docs | Swagger / OpenAPI 3.0 |
| Security | Helmet, CORS, Rate Limiting, DOMPurify |
| Containers | Docker + docker-compose |
| CI/CD | GitHub Actions |
| Testing | Jest |