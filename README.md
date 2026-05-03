# 📚 NoteVault v2.0 — Complete MERN Project
### Final Year Project with ALL Features Included

---

## 🚀 How to Run (Only 3 Steps!)

### Step 1 — Start Backend
Open a terminal in VS Code and type:
```
cd backend
npm install
npm run dev
```
Wait for: ✅ MongoDB connected

### Step 2 — Start Frontend  
Open a SECOND terminal (click + button) and type:
```
cd frontend
npm install
npm start
```
Browser opens automatically at http://localhost:3000 🎉

### Step 3 — Make sure MongoDB is running
- Windows: MongoDB runs as a service automatically
- If you see "MongoDB error" — open Services app and start MongoDB

---

## ✅ All Features Included

1. User Registration & Login
2. Upload Notes (with Department + Semester)
3. Browse Notes by Department sections
4. Filter by Department, Semester, Search
5. View Count (auto increases when you open a note)
6. Download Count (tracked on every download)
7. Like / Unlike Notes
8. Star Rating (1-5 stars)
9. Comments on Notes
10. Note Requests Board
11. Dashboard with Statistics

---

## 📁 Project Structure

```
notevault-v2/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Note.js          ← Has all new fields
│   │   └── NoteRequest.js   ← New
│   ├── routes/
│   │   ├── auth.js
│   │   ├── notes.js         ← All new APIs
│   │   └── requests.js      ← New
│   ├── uploads/             ← PDF files stored here
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── NoteCard.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Notes.jsx
    │   │   ├── NoteDetail.jsx   ← New
    │   │   ├── UploadNotes.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx    ← New
    │   │   └── NoteRequests.jsx ← New
    │   ├── css/  (all CSS files)
    │   ├── App.jsx
    │   └── index.js
    └── package.json
```

---

## ⚠️ Common Problems

**Problem: "MongoDB error"**
Solution: Start MongoDB service on your computer

**Problem: "npm not found"**  
Solution: Install Node.js from https://nodejs.org

**Problem: White screen**
Solution: Make sure frontend npm install finished properly. Try again.

**Problem: "Cannot connect to server"**
Solution: Make sure backend is running on port 5000 first
