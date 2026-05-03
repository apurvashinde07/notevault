import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar          from "./components/Navbar";
import Home            from "./pages/Home";
import Notes           from "./pages/Notes";
import NoteDetail      from "./pages/NoteDetail";
import UploadNotes     from "./pages/UploadNotes";
import Login           from "./pages/Login";
import Register        from "./pages/Register";
import Dashboard       from "./pages/Dashboard";
import NoteRequests    from "./pages/NoteRequests";
import Profile         from "./pages/Profile";
import Notifications   from "./pages/Notifications";
import ForgotPassword  from "./pages/ForgotPassword";   // ✅ NEW
import "./css/App.css";

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/"                element={<Home />} />
            <Route path="/notes"           element={<Notes />} />
            <Route path="/notes/:id"       element={<NoteDetail />} />
            <Route path="/upload"          element={<UploadNotes />} />
            <Route path="/login"           element={<Login />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/dashboard"       element={<Dashboard />} />
            <Route path="/requests"        element={<NoteRequests />} />
            <Route path="/profile"         element={<Profile />} />
            <Route path="/notifications"   element={<Notifications />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />  {/* ✅ NEW */}
          </Routes>
        </main>
        <footer className="footer">
          <p>© 2025 NoteVault — Second Year Project | MERN Stack | Apurva Santosh Shinde</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;