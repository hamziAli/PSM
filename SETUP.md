# PSM ALUMNI // CONSULT — Setup, Tools & Integration Guide

A production-ready career consultancy web application and CRM platform for the **Pakistan School Muscat (PSM) Federal Board Alumni Initiative** (Grades 9–12), created by Batch of 2024 alumni **Hamza Ali** and **Aleena Mohsin**.

---

## 1. Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Initialize database & seed Admins + initial availability slots:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

### Pre-Seeded Accounts
| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | Hamza Ali | `hamza@psmalumni.org` | `Hamza@PSM2024` |
| **Admin** | Aleena Mohsin | `aleena@psmalumni.org` | `Aleena@PSM2024` |
| **Student** | Ayaan Tariq | `student@psm.edu.om` | `Student@PSM2026` |

---

## 2. Adding Mentor Portrait Photos

Mentor profile configurations and image paths live in `src/config/mentors.ts`.
To integrate real portraits:

1. Place your portrait files inside `public/images/mentors/`:
   - **Male Mentor (Hamza Ali):** `public/images/mentors/hamza-ali.jpg`
   - **Female Mentor (Aleena Mohsin):** `public/images/mentors/aleena-mohsin.jpg`
2. If you use `.png` or `.webp` instead of `.jpg`, update `imagePath` in `src/config/mentors.ts`.
3. Recommended image dimensions: portrait orientation (`3:4` or `4:5`), minimum `900px` wide.

---

## 3. Third-Party Tool Integrations

### A. Automated Email Notifications (Resend or Nodemailer SMTP)
The email engine (`src/lib/email.ts`) automatically triggers HTML emails (styled in `#050505`, `#FFFFFF`, and `#01FF01`) when an Admin:
- Confirms a booking
- Reschedules a booking's date/time
- Adds or updates a Google Meet / Zoom link

**Option 1: Resend (Recommended — 2 minutes)**
1. Create a free account at [resend.com](https://resend.com) and generate an API key.
2. Add to `.env`:
   ```env
   RESEND_API_KEY="re_your_api_key_here"
   EMAIL_FROM="PSM Alumni Consult <onboarding@resend.dev>"
   ```

**Option 2: Nodemailer SMTP (Gmail App Password / Custom SMTP)**
1. Add to `.env`:
   ```env
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="your-16-char-app-password"
   EMAIL_FROM="PSM Alumni Consult <your-email@gmail.com>"
   ```

> **Note:** If neither `RESEND_API_KEY` nor `SMTP_HOST` is set, the app runs cleanly in **Dev Log Mode** and prints every outgoing email payload to the server terminal.

---

### B. Switching Database to Supabase / PostgreSQL (Production)
By default, the app uses local SQLite (`file:./dev.db`) so it runs immediately with zero cloud setup. To switch to **Supabase PostgreSQL**:

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Replace `DATABASE_URL` in `.env` with your Supabase connection string:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   ```
3. Push schema & seed:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

---

## 4. Git Rollback & Module History
Each module was committed locally to Git in clean stages so you can inspect or revert any module anytime:
```bash
git log --oneline
```
