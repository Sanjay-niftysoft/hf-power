# HF Power Technologies – Admin Authentication System

Full-stack admin authentication system with React.js, Tailwind CSS, Node.js, Express.js, MongoDB, and Nodemailer.

## 1. Prerequisites
- **Node.js** v18+
- **MongoDB Community Server** running locally on `mongodb://127.0.0.1:27017`
- **MongoDB Compass** (optional, for inspecting `hf_power_admin` collections)
- **Gmail App Password** (for live SMTP OTP emails)

## 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set strong random secrets for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `OTP_HASH_SECRET` (e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`), plus your Gmail `SMTP_USER` and `SMTP_PASS` (16-character App Password).

### Create Initial Admin Account
```bash
npm run create-admin
```
This prompts for Admin Name, Email, and Password (minimum 12 characters, hidden input) and stores the bcrypt hash in `hf_power_admin.admins`.

### Run Backend
```bash
npm run dev     # development (nodemon)
npm start       # production
```

## 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev     # development
npm run build   # production build
```

## 4. Admin Routes
- `/demo/hf-power/admin/login`
- `/demo/hf-power/admin/verify-login-otp`
- `/demo/hf-power/admin/forgot-password`
- `/demo/hf-power/admin/verify-reset-otp`
- `/demo/hf-power/admin/reset-password`
- `/demo/hf-power/admin/dashboard`
