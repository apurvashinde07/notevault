const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const path     = require("path");
require("dotenv").config();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notevault";
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB error:", err));

const authRoutes          = require("./routes/auth");
const notesRoutes         = require("./routes/notes");
const requestRoutes       = require("./routes/requests");
const notificationRoutes  = require("./routes/notifications"); // ✅ NEW

app.use("/api", authRoutes);
app.use("/api", notesRoutes);
app.use("/api", requestRoutes);
app.use("/api", notificationRoutes); // ✅ NEW

app.get("/", (req, res) => res.json({ message: "NoteVault API v2.0 🚀 Running!" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));