# Job Portal System (MERN Stack)

Ek basic lekin complete Job Portal — MongoDB, Express.js, React.js, Node.js pe bana hua.

## Features
- Job listings + search/filter (title, location, job type, skill)
- Job applications with resume upload
- Resume parsing (PDF/TXT) + auto skill extraction + job-candidate match score (%)
- Candidate Dashboard: profile, resume upload, applications list
- Employer Dashboard: post/edit/delete jobs, view applicants sorted by match score, update application status
- Admin Panel: block/unblock/delete users, approve/block/delete job listings
- LinkedIn API integration (OAuth) to import candidate profile

## Folder Structure
```
job-portal/
  backend/     -> Node + Express + MongoDB API
  frontend/    -> React app (Bootstrap for styling)
```

## Prerequisites
- Node.js (v18+) installed
- MongoDB running locally (or a MongoDB Atlas connection string)

## Backend Setup (Terminal 1)
```bash
cd backend
npm install
cp .env.example .env
```
`.env` file open karke MONGO_URI aur JWT_SECRET set karo. LinkedIn wale variables sirf tab chahiye jab LinkedIn import feature use karna ho (optional — baaki sab features iske bina bhi chalenge).

Admin user create karo (one-time):
```bash
node createAdmin.js
```
Yeh admin@jobportal.com / admin123 create karega — login karke password admin panel se change kar sakte ho (ya seedhe DB me update kar do).

Server start karo:
```bash
npm run dev
```
Backend chalega: http://localhost:5000

## Frontend Setup (Terminal 2 — naya terminal khol lo)
```bash
cd frontend
npm install
cp .env.example .env
npm start
```
(Frontend Vite pe bana hai — fast aur bina dependency issues wala. `npm start` ya `npm run dev` dono kaam karenge.)
Frontend khulega: http://localhost:3000

## How to Use
1. Register as "Candidate" ya "Employer" from the Register page.
2. Employer login karke "Post a Job" se job daal sakta hai.
3. Candidate job listing me se job open karke resume upload kar ke apply kar sakta hai — system automatically resume se skills nikaal ke match score bata dega.
4. Employer dashboard me apne job pe applicants dekh sakta hai, match score ke hisaab se sort hoke, aur status update kar sakta hai (Shortlisted / Rejected / Hired).
5. Admin (admin@jobportal.com) login karke Users aur Jobs ko moderate (block/approve/delete) kar sakta hai.

## LinkedIn Integration Setup (Optional Advanced Add-on)
1. https://www.linkedin.com/developers/apps pe app banao
2. "Sign In with LinkedIn using OpenID Connect" product add karo
3. Redirect URL set karo: `http://localhost:5000/api/linkedin/callback`
4. `.env` me `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` fill karo
5. Candidate Dashboard me "Import from LinkedIn" button use karo

## Notes
- Yeh ek basic/functional version hai — production ke liye aur security (rate limiting, input validation, file storage on cloud like S3, HTTPS, etc.) add karna recommended hai.
- Resume parsing sirf .pdf aur .txt files ke liye text extract karta hai (basic keyword matching se skills nikalta hai). .doc/.docx file upload ho jayegi lekin uska text parse nahi hoga is basic version me.
