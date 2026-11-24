# PassHub - Visitor Pass Management System (MERN)

> A full-stack, enterprise-grade digital visitor management system built with the **MERN Stack** (MongoDB, Express.js, React, Node.js). Designed for modern offices and institutions to replace manual paper registers with **QR-code digital passes, webcam photo capture, OTP verification, PDF badges, gate scanners, and real-time on-premises tracking.**

---

## 🌟 Key Features

### 1. 👥 Role-Based Access Control (RBAC) & Authentication
- **Admin**: System-wide analytics, staff user management (create, deactivate, assign roles), security audit trail, all-time reports.
- **Security / Frontdesk**: Dedicated Gate Terminal, webcam QR scanner, 1-click check-in/out, live on-premises roster, real-time overstay alert detection, instant walk-in pass issuance.
- **Employee / Host**: Pre-registration approvals/rejections with custom reason, visitor invitation workflow, host dashboard with notification alerts.
- **Visitor**: Self-service pre-registration, webcam photo capture, OTP identity verification, digital pass card, and downloadable PDF badge.
- **Instant Demo Switcher**: 1-click profile switcher on the navigation bar for frictionless evaluation.

### 2. 🪪 Pass Generation & Verification
- **Dynamic QR Codes**: Encodes secure cryptographic verification tokens, validity windows, visitor credentials, and allowed access zones.
- **Printable PDF Badge**: Generated with `PDFKit` on the server and downloadable/printable with company branding, visitor photo, host info, access zones, and QR code.
- **Webcam Photo Capture**: Integrated browser camera capture for visitor identification photos, with fallback file upload.

### 3. ⏱️ Check-In, Check-Out & Overstay Alerts
- **Gate QR Scanner**: Live camera scanning via `html5-qrcode` + manual code fallback for rapid gate verification.
- **Live On-Premises Roster**: Real-time headcount of everyone inside the facility with elapsed duration counters.
- **Automated Overstay Detection**: Flags visitors who remain inside past their scheduled checkout time with high-visibility alerts.
- **Emergency Evacuation List**: 1-click printable roster of on-site occupants for safety audits.

### 4. 📊 Analytics, Reports & Audit Trail
- **Analytics Dashboard**: 7-day visitor volume trends, department distribution bar charts, and visit purpose breakdowns powered by `Recharts`.
- **Customizable Reports**: Filter logs by gate, date range, status, or search query with 1-click **CSV Export**.
- **Security Audit Trail**: Logs every login, pass generation, check-in, check-out, and approval with IP address and timestamp.

### 5. 🎯 Bonus Challenges Implemented
- ✅ **OTP-Based Verification**: 6-digit cryptographic OTP verification via simulated SMS/Email with dev-mode autofill.
- ✅ **Multi-Location & Department Support**: Multi-building support (Tower A, Tower B, Executive Wing) and department access zones.
- ✅ **Docker + Nginx Ready**: Containerized deployment with `Dockerfile`, `docker-compose.yml`, and `nginx.conf`.
- ✅ **Zero-Config Database Fallback**: Automatically connects to local MongoDB/Atlas; if not found, seamlessly runs embedded `mongodb-memory-server` without failing.

---

## 🔑 Demo Accounts (All Passwords: `password123`)

| Role | Email | Password | Primary Functions |
|---|---|---|---|
| **Admin** | `admin@passhub.com` | `password123` | Analytics, User Mgmt, Audit Trail, Reports |
| **Security** | `security@passhub.com` | `password123` | Gate Scanner, Live Roster, Walk-In Passes, Check-Out |
| **Host (Tech)** | `host.tech@passhub.com` | `password123` | Approvals, Invites, VP Engineering Host |
| **Host (HR)** | `host.hr@passhub.com` | `password123` | Approvals, Invites, HR Director Host |
| **Visitor** | `visitor@passhub.com` | `password123` | Digital Pass, Pre-Registration, Elena Rostova |

> **Pro Tip:** In the top navigation bar, click the **Demo Switcher** pill to switch roles instantly with one click!

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** v18+ (tested on Node v20/v26)
- **npm** v9+
- Optional: Local MongoDB or MongoDB Atlas URI (if not present, an embedded MongoDB starts automatically)

### 1. Installation
Clone the repository and install dependencies for both backend and frontend:

```bash
# Clone the repository
git clone <repo-url>
cd finalassign

# Install Backend Dependencies
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
```

### 2. Environment Variables
A pre-configured `.env` is already included in `backend/`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/visitor_pass_db
JWT_SECRET=passhub_super_secret_jwt_key_2026_xyz987
```
*(If local MongoDB is not running on port 27017, PassHub automatically switches to embedded in-memory MongoDB without requiring any manual setup).*

### 3. Seed Demo Data
To populate the database with realistic sample visitors, passes, active check-ins, and audit logs:

```bash
cd backend
npm run seed
```
*(The server also auto-seeds automatically on first launch if the database is empty).*

### 4. Run Development Servers
Open two terminal windows:

**Terminal 1 (Backend API):**
```bash
cd backend
npm start
# Server runs on: http://localhost:5000
# Health check: http://localhost:5000/api/health
```

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm run dev
# Frontend runs on: http://localhost:5173
```

Now open **`http://localhost:5173`** in your browser!

---

## 🐳 Docker Deployment (Optional Bonus)

You can launch the complete full-stack system with MongoDB, Express, React, and Nginx in a single command:

```bash
docker-compose up --build
```
- Frontend (Nginx): `http://localhost`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

---

## 🏛️ System Architecture

```
passhub/
├── backend/
│   ├── config/             # Database connection & memory fallback
│   ├── controllers/        # Business logic for all modules
│   │   ├── authController.js
│   │   ├── visitorController.js
│   │   ├── appointmentController.js
│   │   ├── passController.js
│   │   ├── checkLogController.js
│   │   ├── adminController.js
│   │   └── notificationController.js
│   ├── middleware/         # JWT verification, RBAC, upload & error handling
│   ├── models/             # Mongoose schemas (User, Visitor, Pass, CheckLog, etc.)
│   ├── routes/             # Express API route declarations
│   ├── services/           # QR code generation, PDF badge streamer, OTP service
│   ├── uploads/            # Multer storage for visitor photos
│   ├── seed.js             # Realistic multi-role seed generator
│   └── server.js           # Server entry point
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, BadgeCard, QRScannerModal, OTP Modal
│   │   ├── context/        # AuthContext with 1-click demo switcher
│   │   ├── pages/
│   │   │   ├── admin/      # Analytics, User Management, Audit Logs, Reports
│   │   │   ├── security/   # QR Scanner Gate, Walk-in Pass, On-Premises Roster
│   │   │   ├── host/       # Dashboard, Approvals, Invite Visitor, Visitor Logs
│   │   │   ├── visitor/    # My Digital Passes, Badge Viewer
│   │   │   ├── public/     # Public Pre-Registration & Shareable Pass View
│   │   │   └── auth/       # Login with demo accounts
│   │   ├── services/       # Axios API client with interceptors
│   │   ├── App.jsx         # Role-based protected routes
│   │   └── main.jsx
│   └── vite.config.js
├── docker-compose.yml       # Production multi-container setup
├── nginx.conf              # Reverse proxy configuration
└── README.md
```

---

## 📡 API Reference Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | System status and uptime |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/hosts` | Public | List available host employees |
| `POST` | `/api/visitors` | Public | Register visitor details & photo |
| `POST` | `/api/visitors/:id/otp-request` | Public | Dispatch 6-digit verification code |
| `POST` | `/api/visitors/:id/otp-verify` | Public | Confirm visitor OTP |
| `POST` | `/api/appointments` | Public/Private | Create pre-registration or invite |
| `PUT` | `/api/appointments/:id/approve` | Host/Admin | Approve visit & auto-generate pass |
| `PUT` | `/api/appointments/:id/reject` | Host/Admin | Reject visit with reason |
| `POST` | `/api/passes/verify` | Security | Scan QR payload & validate access |
| `GET` | `/api/passes/:id/badge` | Public | Stream printable PDF badge |
| `POST` | `/api/checklogs/checkin` | Security | Log visitor gate check-in |
| `POST` | `/api/checklogs/checkout` | Security | Log visitor gate check-out |
| `GET` | `/api/checklogs/on-premises` | Staff | Live on-site visitor headcount |
| `GET` | `/api/checklogs/overstay-alerts`| Security | Active visitors past scheduled exit |
| `GET` | `/api/checklogs?format=csv` | Admin/Security | Export gate movement logs to CSV |
| `GET` | `/api/admin/analytics` | Admin | Comprehensive KPI & trend charts |
| `GET` | `/api/admin/audit-logs` | Admin | Security audit trail logs |

---

## 🧪 Testing Checklist

1. **Pre-Registration Flow**:
   - Navigate to `http://localhost:5173/public/pre-register`.
   - Fill in visitor details, snap photo with webcam or choose file, select Host Dr. Sarah Chen.
   - Enter the displayed OTP verification code.
   - Receive instant digital pass.
2. **Host Approval Flow**:
   - Switch to **Host** (`host.tech@passhub.com`).
   - Open **Pending Approvals** tab to view requests.
   - Click **Approve & Issue Pass**.
3. **Security Gate Scanning Flow**:
   - Switch to **Security** (`security@passhub.com`).
   - Open **QR Scanner Gate** (`/security/scan`).
   - Scan with webcam or click one of the quick test demo pass buttons (e.g. `VP-20261124-1001`).
   - Click **Check In at Gate 1**.
4. **Live On-Premises & Overstay Alert**:
   - Open **Live On-Premises** (`/security/on-premises`).
   - Note active visitor headcount and observe overstay alert banner for Robert Taylor.
   - Click **Check-Out** on any visitor.
5. **PDF Badge Download**:
   - Open any pass view or click **Download PDF** on the badge to receive a formatted printable PDF badge with QR code.
6. **Analytics & Reports**:
   - Switch to **Admin** (`admin@passhub.com`).
   - Review visitor flow charts on the Analytics Dashboard.
   - Go to **Reports** and click **Export to CSV**.

---

## 📜 License
MIT License. Built for MERN Stack Assignment.
