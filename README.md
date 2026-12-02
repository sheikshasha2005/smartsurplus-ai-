# SmartSurplus AI – Intelligent Surplus Resource Matching Platform

SmartSurplus AI is a full-stack, AI-driven platform built to combat food and resource wastage by intelligently connecting commercial donors (restaurants, hostels, supermarkets, banquet organizers, and households) with verified NGOs, orphanages, shelters, and community food banks.

---

## 🌟 Key Features

1. **Multi-Factor AI Recommendation Engine (FastAPI + Scikit-Learn)**
   - Trains a `GradientBoostingRegressor` (`scikit-learn`) on domain-calibrated matching features: Haversine distance decay, shelf-life spoilage urgency, shelter capacity utilization, cold-chain compatibility, spoilage-risk interaction, and historical reliability ratings.
   - Explainable AI (XAI) breakdown with human-readable rationale for every match.

2. **Donor Surplus Submission Flow**
   - Submit surplus food with category tags, quantity, perishable flags, real-time shelf-life slider (1h - 48h), storage requirements, and GPS coordinates.
   - Instant simulated match preview before dispatch.

3. **Role-Based Context Switcher (Live Interactive Demo)**
   - 1-click switch between **Donor** (*The Grand Bistro*), **Verified NGO** (*City Hope Children's Shelter*), **Transporter Driver** (*Rahul Verma - Eco-Van*), and **Platform Administrator**.

4. **Live Pickup Assignment & Delivery Telemetry**
   - 5-stage milestone tracking: `Scheduled` ➔ `Dispatched` ➔ `Collected (Quality Verified)` ➔ `In Transit` ➔ `Delivered`.
   - Real-time route telemetry simulation with live vehicle movement and ETA.
   - Digital OTP handshake verification code for proof of delivery.

5. **Environmental Impact & Sustainability Analytics**
   - Real-time calculation of surplus food diverted (kg), nutritious meals provided, and Greenhouse Gas $CO_2e$ emissions prevented.
   - Carbon offset equivalencies (passenger car km avoided, urban trees planted equivalent).
   - Monthly trend visualizations and partner leaderboard.

6. **Strict Authentication Gateway & Password Recovery**
   - Full-page login screen blocks all platform access until authenticated via email + bcrypt-hashed password.
   - **Forgot Password** flow: request a 6-digit verification code by email, verify it, and set a new password — all without leaving the app.
   - JWT tokens stored in `localStorage` with strict session validation on reload.

7. **Customer OTP-Verified Delivery Handover**
   - Deliveries **cannot** be marked as DELIVERED without the customer entering the correct OTP.
   - OTP is auto-dispatched to the recipient when the delivery reaches `IN_TRANSIT` status.
   - Driver can resend OTP. Delivery finalizes only after customer OTP verification — ensuring proof-of-delivery.

8. **Admin Sign-in Audit Trail**
   - Every login, registration, role switch, and password reset is recorded with IP address, browser, timestamp, and status.
   - Admin-only dashboard with real-time sign-in event stream.

9. **Resilient Dual-Mode Database Architecture**
   - Connects to **MongoDB / MongoDB Atlas** via Mongoose when configured in `.env`.
   - Automatically activates a zero-crash reactive in-memory data store with realistic seed data if a local MongoDB daemon is not running, ensuring 100% out-of-the-box evaluation.

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph TD
    A[React.js + Tailwind CSS Frontend\nPort 3000] -->|REST API / JWT| B[Node.js + Express.js Backend\nPort 5000]
    B -->|HTTP Inference Request| C[Python + FastAPI AI Service\nPort 8000]
    C -->|Haversine + Urgency + ML Scorer| C
    B -->|Mongoose / Fallback Store| D[(MongoDB / In-Memory Store)]
    B -->|Live Milestones & OTP| E[Logistics & Tracking Engine]
```

- **Frontend**: React.js (Vite) + Tailwind CSS + Lucide React Icons
- **Backend**: Node.js + Express.js + Mongoose + JWT
- **AI Microservice**: Python 3.11 + FastAPI + Uvicorn + Scikit-Learn (`GradientBoostingRegressor`) + NumPy
- **Database**: MongoDB (with seamless in-memory fallback for immediate testing)
- **Authentication**: JWT with Role-Based Access Control (RBAC)
- **Deployment Ready**: Vercel (Frontend) + Render (Backend & AI Microservice)

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- **Node.js**: v18+ or v20+
- **Python**: v3.10+ or v3.11+
- **MongoDB**: (Optional; built-in in-memory fallback runs out of the box)

---

### Option A: 1-Click Launch (Windows)
Double-click `start.bat` or run:
```powershell
.\start.ps1
```
This automatically launches all three services in separate terminals:
- **Frontend Web UI**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **AI Microservice Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Option B: Manual Setup

#### 1. AI Recommendation Microservice
```bash
cd ai-service
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

#### 2. Express Backend API
```bash
cd backend
npm install
npm run dev
```

#### 3. React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 REST API Documentation

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate user & issue JWT |
| `POST` | `/api/auth/register` | Register donor or NGO partner |
| `POST` | `/api/auth/forgot-password` | Request 6-digit email verification code for password reset |
| `POST` | `/api/auth/reset-password` | Verify code & set new password (auto-login) |
| `GET` | `/api/auth/me` | Fetch active authenticated profile |
| `GET` | `/api/auth/demo-users` | Fetch list of pre-configured demo roles |
| `POST` | `/api/auth/switch/:userId` | Instant role switch for live testing |
| `GET` | `/api/auth/signins` | Admin-only: fetch sign-in audit log |
| `GET` | `/api/auth/users` | Admin-only: list all registered users |

### 2. Surplus Resources (`/api/surplus`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/surplus` | List all surplus items (filters: category, status) |
| `POST` | `/api/surplus` | Submit surplus donation & trigger initial AI match |
| `GET` | `/api/surplus/:id` | Get specific surplus details |
| `GET` | `/api/surplus/:id/matches` | Call AI engine to evaluate candidate recipients |
| `POST` | `/api/surplus/:id/claim` | NGO claims resource & schedules pickup |

### 3. Deliveries & Telemetry (`/api/deliveries`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/deliveries` | List active & past deliveries |
| `GET` | `/api/deliveries/:id` | Get specific delivery details |
| `POST` | `/api/deliveries/:id/advance` | Progress delivery to next pipeline stage (blocks at DELIVERED) |
| `POST` | `/api/deliveries/:id/send-otp` | Send / resend delivery handover OTP to customer |
| `POST` | `/api/deliveries/:id/verify-otp` | Verify customer OTP & finalize delivery as DELIVERED |
| `POST` | `/api/deliveries/:id/location` | Update driver GPS coordinates |

### 4. Sustainability Analytics (`/api/analytics`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/analytics/impact` | Aggregate kg diverted, meals, CO₂ offset & trends |
| `GET` | `/api/analytics/notifications` | Real-time activity alert feed |

---

## 🧠 AI Recommendation Algorithm Details

Candidate recipient suitability is scored using 6 engineered features fed into a `scikit-learn` **`GradientBoostingRegressor`** trained on 800 domain-calibrated scenarios (80/20 train/validation split, exposed via `/health`):

1. **Proximity Factor ($S_{\text{dist}}$)**: Great-circle distance via the Haversine formula between $(\text{lat}_1, \text{lon}_1)$ and $(\text{lat}_2, \text{lon}_2)$, decaying from `100` to `0` at `30 km`.
2. **Spoilage Risk Flag**: Binary interaction feature triggered when `expiry_hours < 3` and `distance_km > 10`, penalizing long-haul matches for highly perishable items.
3. **Category & Cold-Chain Alignment ($S_{\text{cat}}$)**: Checks accepted categories and rewards cold storage availability (`100` vs `65`) for `Cooked Meals` and `Bakery & Dairy`.
4. **Demand Balance ($S_{\text{cap}}$)**: Evaluates $Q_{\text{surplus}} / C_{\text{daily}}$ (optimal between `0.3` and `1.0`) to avoid under-utilization or shelter overload.
5. **Shelf-Life Decay ($S_{\text{urg}}$)**: Non-linear decay curve $\frac{100}{1 + 0.08 \cdot h^{1.15}}$ scaled by category perishability weight.
6. **Reliability Index ($S_{\text{rel}}$)**: Historical fulfillment rating normalized to a `0–100` scale.

---

## ☁️ Deployment Guide

### Frontend Deployment (Vercel)
1. Push code to GitHub repository.
2. In Vercel, import the repository and set Root Directory to `frontend`.
3. Set Build Command to `npm run build` and Output Directory to `dist`.
4. Configure environment variable `VITE_API_URL` pointing to the deployed backend.

### Backend Deployment (Render)
1. In Render, create a **Web Service** with Root Directory set to `backend`.
2. Build Command: `npm install`
3. Start Command: `node src/server.js`
4. Set Environment Variables:
   - `PORT=5000`
   - `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/smartsurplus`
   - `AI_SERVICE_URL=https://<your-fastapi-service>.onrender.com`
   - `JWT_SECRET=your_jwt_secret`

### AI Microservice Deployment (Render / Railway)
1. Create a **Web Service** with Root Directory set to `ai-service`.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
