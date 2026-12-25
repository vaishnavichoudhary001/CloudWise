# CloudWise

## 1. Project Overview

- **Project name:** CloudWise
- **Student name:** Vaishnavi Choudhary
- **University roll number:** 2500320101277
- **Section:** 35
- **Problem chosen:** Problem 2 — CloudWise (Service-Model and Cost Advisor)
- **Summary:** Recommends cloud models, compares ABES Cloud costs, and simulates 24-hour elastic auto-scaling.

---

## 2. System Parameters

All system parameters and the entire ABES Cloud rate card are stored in **one single config file**:
**`src/config/cloudwise.ts`**

| Parameter | Value | Config Key |
| --- | --- | --- |
| Target utilisation | `70%` per instance (`0.7`) | `SYSTEM_PARAMETERS.TARGET_UTILISATION` |
| Minimum instances | `1`, at every hour | `SYSTEM_PARAMETERS.MIN_INSTANCES` |
| Scale-up delay | `1` hour | `SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS` |
| Billing month | `30` days (`720` hours) | `SYSTEM_PARAMETERS.DAYS_PER_MONTH` / `HOURS_PER_MONTH` |
| Reserved IaaS discount | `40%` off (`0.4`) | `SYSTEM_PARAMETERS.RESERVED_DISCOUNT` |

Formula implemented in `src/lib/calculator.ts` (`calculateInstancesNeeded`):
```text
instances needed = max(MIN_INSTANCES, ceiling(requests_per_second ÷ (instance_capacity × TARGET_UTILISATION)))
```

---

## 3. Technical Architecture

![CloudWise Architecture Diagram](./public/architecture.svg)

| Layer | Platform / Technology | Service Model | Why This Service Model |
| --- | --- | --- | --- |
| **Frontend (UI)** | Next.js App Router (React, Tailwind CSS, Recharts) on **Vercel Hobby** | **PaaS** | Zero server/OS management; automatic HTTPS, global CDN edge caching, and instant Git deployments. |
| **Backend (API)** | Next.js Route Handlers (`/health`, `/api/estimate`, `/api/scenarios/*`) as **Vercel Serverless Functions** | **PaaS (FaaS/Serverless)** | Stateless request handling that scales to zero when idle and bursts horizontally with traffic. |
| **Database** | **Neon Free** or **Supabase Free** (Managed PostgreSQL) | **PaaS (DBaaS)** | Managed Postgres with automated durability, TLS connections, and zero OS patching. |
| **Object Storage** | Not needed | — | All scenarios and estimates are compact JSON documents stored in PostgreSQL `JSONB` columns. |
| **Source Code & CI/CD** | **GitHub** (public repository) connected to Vercel | **SaaS** | Ready-to-use version control, commit audit trail, and automatic build/deploy triggers. |

**Stateless Design:** No scenario or user state is stored in server memory or local disk. All persistence goes directly to PostgreSQL using `process.env.DATABASE_URL`.

---

## 4. Proof of Zero Cost

Free-tier services used:
- **Vercel Hobby** (free personal plan — pauses on limit, never bills)
- **Neon Free** or **Supabase Free** (free PostgreSQL tier — no expiry / free project quota)
- **GitHub Free** (public repository)

> **Zero-cost confirmation:** No credit card or debit card was entered on any platform, and no paid or pay-as-you-go plan or trial was started.

---

## 5. Scaling to 800 Users

If all **800 students** open CloudWise at the exact same moment:
1. **What handles it smoothly:** The Next.js frontend static assets and calculator run in the browser / Vercel CDN edge, so cost estimation UI interactions do **not** hit the backend server or database at all.
2. **What fails first:** Concurrent requests to **`GET /api/scenarios` / `POST /api/scenarios`** will hit the **PostgreSQL connection limit** on the free tier (and Neon/Supabase free compute cold-start latency if the database had scaled to zero).
3. **How elasticity handles it:**
   - **Frontend & Serverless API:** Vercel automatically spins up concurrent serverless function instances horizontally to serve `/health`, `/api/estimate`, and `/api/scenarios`.
   - **Database protection:** Using a **connection pooler** (e.g., Neon PgBouncer / Supabase Supavisor), capping `pg.Pool` size (`max: 5`), adding an index on `created_at DESC`, and caching read-heavy scenario lists with short `Cache-Control` / CDN headers prevents exhausting DB connections.

---

## 6. Setup and API

### Local Setup

```bash
git clone https://github.com/vaishnavichoudhary001/CloudWise.git
cd CloudWise
npm install
cp .env.example .env.local
# Fill in DATABASE_URL and ROLL_NO inside .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables (from `.env.example`)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (Neon Free or Supabase Free) |
| `ROLL_NO` | University roll number returned by `GET /health` |
| `GIT_COMMIT` | Optional override for git commit SHA returned by `GET /health` |
| `NEXT_PUBLIC_APP_URL` | Optional base URL for shareable scenario links |

### API Endpoints

#### `GET /health`
Returns deployment health metadata matching the hackathon spec:
```json
{ "roll_no": "2500320101277", "problem": 2, "commit": "a1b2c3d" }
```

#### `POST /api/estimate`
Computes the full recommendation, monthly cost breakdown (compute, storage, transfer), 24-hour elasticity simulation with scale-up delay and SLA breach hours, optimal mixed plan, and 60-month break-even curve.

**Request body:**
```json
{
  "name": "Food Delivery Startup",
  "users": 450,
  "storageGb": 200,
  "dataOutGb": 600,
  "needsOsControl": false,
  "dataMustStayOnCampus": false,
  "preferredVmSize": "medium",
  "trafficCurve": [
    45, 25, 15, 10, 8, 12, 25, 55, 75, 85, 130, 290,
    410, 360, 180, 120, 140, 210, 390, 520, 460, 310, 170, 85
  ]
}
```

**Response (`200 OK`):** JSON containing `recommendation`, `costComparison`, `iaasSizeComparison`, `cheapestOption`, `mixedPlan`, `elasticity`, and `breakEven`.

#### `GET /api/scenarios`
Lists saved scenarios from PostgreSQL (newest first, up to 50).

#### `POST /api/scenarios`
Validates, computes, persists a scenario in PostgreSQL, and returns `{ scenario, shareUrl: "/scenario/{id}" }`.

#### `GET /api/scenarios/{id}`
Fetches a single saved scenario by ID.

#### `DELETE /api/scenarios/{id}`
Deletes a saved scenario by ID.

---

## 7. Important Links

- **Live Demo:** https://cloud-wise-eight.vercel.app/
- **Health Endpoint:** https://cloud-wise-eight.vercel.app/health
- **GitHub Repository:** https://github.com/vaishnavichoudhary001/CloudWise
- **Demo Video (2–3 min):** `<YOUR_UNLISTED_YOUTUBE_OR_DRIVE_LINK>`

---

## 8. Declaration

I declare that this project is my own individual work completed within the 48-hour hackathon window, that I understand every file and formula in this repository, and that I can explain and modify it live during the viva.

- **AI tools used:** Antigravity (Google DeepMind) for project scaffolding, code generation, debugging, documentation, and architecture diagram creation. All code, formulas, and system parameters have been reviewed by me.
