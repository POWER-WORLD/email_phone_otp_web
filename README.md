# email_phone_otp_app

A full-stack OTP demo with two independent verification flows:

1. Email OTP via a Node.js + Express backend and Nodemailer.
2. Phone OTP via Firebase Authentication (SMS + invisible reCAPTCHA) in the React frontend.

This project is useful for learning and testing end-to-end verification UX with clear UI feedback and basic validation.

## Screenshots

![home](./otp-app/public/Screenshot%202026-03-13%20220610.png)

## Tech Stack

- Frontend: React 19, Vite, Axios, Firebase Web SDK
- Backend: Node.js, Express 5, Nodemailer, dotenv, cors
- Mail Provider: Gmail SMTP (via Nodemailer `service: "gmail"`)
- Phone Auth Provider: Firebase Authentication

## Project Structure

```
.
|-- backend/
|   |-- package.json
|   `-- server.js
|-- otp-app/
|   |-- package.json
|   |-- vite.config.js
|   |-- index.html
|   `-- src/
|       |-- App.jsx
|       |-- main.jsx
|       |-- index.css
|       |-- components/
|       |   |-- EmailOTP.jsx
|       |   `-- PhoneOTP.jsx
|       `-- config/
|           `-- firebase.js
`-- README.md
```

## How It Works

## 1) Email OTP flow

1. User enters email in frontend.
2. Frontend calls backend `POST /send-email-otp`.
3. Backend generates 6-digit OTP, stores it in memory with 10-minute expiry, and sends mail.
4. User enters OTP in frontend.
5. Frontend calls backend `POST /verify-email-otp`.
6. Backend validates OTP and expiry, then returns success/failure.

## 2) Phone OTP flow

1. User selects country code and enters local number in frontend.
2. Frontend normalizes and builds E.164 number (example: `+911234567890`).
3. Frontend triggers Firebase `signInWithPhoneNumber` with invisible reCAPTCHA.
4. User enters SMS OTP.
5. Frontend confirms OTP with Firebase `confirmation.confirm(otp)`.

## Backend API (Email OTP)

Base URL (default): `http://localhost:5000`

### POST /send-email-otp

Request body:

```json
{
	"email": "user@example.com"
}
```

Success response:

```json
{
	"success": true,
	"message": "OTP sent"
}
```

### POST /verify-email-otp

Request body:

```json
{
	"email": "user@example.com",
	"otp": "123456"
}
```

Success response:

```json
{
	"success": true,
	"message": "Email verified"
}
```

Error cases include invalid email/OTP, expired OTP, missing payload, and internal server issues.

## Environment Variables

## Backend (`backend/.env`)

```env
PORT=5000
MAIL_USER=your_gmail_address@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

Notes:

- Use Gmail App Password, not your regular Gmail login password.
- The backend strips whitespace from `MAIL_PASSWORD` before auth.

## Frontend (`otp-app/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

If Firebase variables are missing, frontend throws an error at startup from `src/config/firebase.js`.

## Firebase Setup Checklist

1. Create/select a Firebase project.
2. Enable Authentication.
3. Enable `Phone` sign-in provider.
4. Add your app domain to authorized domains (for local dev include `localhost`).
5. Use test phone numbers in Firebase console during development.

## Local Development Setup

## Prerequisites

- Node.js 18+ (recommended)
- npm
- Gmail account with App Password enabled
- Firebase project configured for Phone Auth

## Install dependencies

From repository root:

```bash
cd backend
npm install

cd ../otp-app
npm install
```

## Run backend

```bash
cd backend
npm start
```

Backend starts at `http://localhost:5000` by default.

## Run frontend

```bash
cd otp-app
npm run dev
```

Frontend runs on Vite dev server (usually `http://localhost:5173`).

## Scripts

### backend/package.json

- `npm start`: run `server.js`

### otp-app/package.json

- `npm run dev`: start Vite dev server
- `npm run build`: production build
- `npm run preview`: preview production build
- `npm run lint`: run ESLint

## Important Implementation Notes

- Email OTPs are stored in-memory using a `Map`.
- OTP expiry is currently 10 minutes (`OTP_EXPIRY_MS`).
- OTP records are removed after successful verification or expiry check.
- Email regex validation is basic (`/.+@.+\..+/`).
- Phone number is validated against E.164 regex in frontend before Firebase call.
- reCAPTCHA is created as invisible and bound to `#recaptcha-container`.

## Security and Production Considerations

Current implementation is good for demo/testing, but for production you should:

1. Store OTPs in Redis/DB instead of process memory.
2. Hash OTPs before storing.
3. Add rate limiting by IP/email/phone.
4. Add abuse protection and request throttling.
5. Add audit logging and monitoring.
6. Avoid leaking detailed auth failure reasons in responses.
7. Use HTTPS and strict CORS origin allowlist.
8. Add structured input validation (for example zod/joi).

## Troubleshooting

### Backend fails to send email

- Verify `MAIL_USER` and `MAIL_PASSWORD` are set.
- Confirm Gmail App Password is used.
- Check backend logs for `Failed to send email`.

### Frontend cannot reach backend

- Check `VITE_API_BASE_URL` in `otp-app/.env`.
- Ensure backend is running on the same URL/port.

### Firebase phone OTP not sending

- Verify Firebase Phone Auth is enabled.
- Confirm domain is authorized.
- Ensure Firebase env vars are present.
- Check browser console for reCAPTCHA/Firebase errors.

### Command issue in backend folder

- Backend has `npm start`, not `npm run dev`.

## Future Improvements

1. Add resend OTP cooldown timer.
2. Add attempt limits and lockout behavior.
3. Persist verification sessions with JWT or server sessions.
4. Add integration tests for API routes.
5. Add Docker setup for one-command local startup.

## License

ISC (as defined in `backend/package.json`; frontend package is private).
