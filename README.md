# CareSync Client (`caresync-liveside`)

CareSync is a role-based doctor booking, telehealth coordination, membership, and AI-assisted triage platform built with **Next.js App Router (JavaScript)**, **Tailwind CSS v4**, **shadcn/ui**, **Motion**, **lucide-react**, **Sonner**, and **jsPDF**.

## Live Links
- **Frontend:** https://caresync-liveside.vercel.app
- **Backend API:** https://caresync-backend-one.vercel.app
- **Backend Repo:** https://github.com/jonathanavibis/caresync-backend

## Test Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@caresync.health` | `Admin@CareSync2026` |
| **Verified Doctor (Operator)** | `dr.farhana@caresync.health` | `Doctor@2026` |
| **Patient** | `patient@caresync.health` | `Patient@2026` |

> **Note:** Registration supports `patient` and `operator` accounts only. `admin` is seeded from server environment variables.

## Key Features
- **Public Discovery:** Home page with hero search, live MongoDB trust metrics, featured verified doctors, 6 department cards, 4-step workflow, and testimonials; `/doctors` directory with combined search/department/fee/location/mode filters, sorting, and skip/limit pagination; `/doctors/[id]`; `/departments`; `/how-it-works`; `/about`; `/contact` (support tickets, hotlines, 999 emergency banner, Dhanmondi clinic map).
- **Authentication & Role Protection:** Custom JWT in `httpOnly` cookie, Google ID token sign-in, GitHub OAuth login, refresh-safe `ProtectedRoute` (`401`/`403`), role badge dropdown, and `/profile` with ImgBB uploads + Operator medical license application.
- **Slots & Atomic Booking:** Verified doctors manage `Asia/Dhaka` slots (rejecting past/overlapping slots). Patients lock a slot atomically for 15 minutes and pay via **Stripe Hosted Checkout** (test mode).
- **Memberships & Server-Side Discounts:** Dedicated `/memberships` page (`CareSync Basic`, `CareSync Plus` 15% off, `CareSync Family Care` 25% off). One active membership at a time, automatic expiry handling, and server-calculated consultation fee discounts applied directly in Stripe Checkout.
- **Role Dashboards:**
  - **Patient (`/dashboard/patient`):** Appointments with status badges, cancel pending holds, Stripe payment history, downloadable PDF receipts with doctor BMDC registration number, prescription PDFs, reviews, Membership panel, and Saved Doctors wishlist.
  - **Operator (`/dashboard/operator`):** Patient queue with symptoms & history, attendance, status transitions (`Pending`/`Confirmed` → `In-Progress` → `Completed`), structured prescription editor, downloadable clinical notes PDF, slot CRUD, and `$match`/`$group`/`$project` analytics.
  - **Admin (`/dashboard/admin`):** Doctor verification/license review, badges, suspend/reactivate, user role management, departments CRUD, all bookings, transaction audit (incl. `RefundRequired` → `Refunded`), and support tickets.
- **Gemini AI Health Assistant:** Full triage page (`/assistant`) + floating hover-expand corner chatbot (`FloatingAiChatbot`) with fast multi-turn English/Bengali conversation, abuse moderation, `999` emergency guidance, medical disclaimer, and live verified CareSync doctor recommendations.
- **Polish:** Dark/Light theme toggle, custom medical 404 page, responsive sidebar `DashboardShell`, equal-height cards, and loading/empty/error states.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure:
   ```env
   API_SERVER_URL=https://caresync-backend-one.vercel.app
   NEXT_PUBLIC_APP_NAME=CareSync
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
   ```
   *(For local backend testing, set `API_SERVER_URL=http://localhost:5000`.)*
3. Run development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
