const express      = require("express");
const multer       = require("multer");
const path         = require("path");
const fs           = require("fs");
const Note         = require("../models/Note");
const Notification = require("../models/Notification");

const router = express.Router();

// Multer setup
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e6);
    const ext    = path.extname(file.originalname);
    const base   = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    cb(null, `${unique}-${base}${ext}`);
  },
});
const fileFilter = (req, file, cb) =>
  file.mimetype === "application/pdf" ? cb(null, true) : cb(new Error("Only PDF allowed"), false);
const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

const withVirtuals = (note) => {
  const obj = note.toJSON();
  obj.averageRating = note.averageRating;
  obj.likeCount     = note.likeCount;
  return obj;
};

// Helper: create notification safely
const notify = async (userId, type, message, noteId, fromUser) => {
  try {
    if (!userId) return;
    await Notification.create({ userId, type, message, noteId: noteId || null, fromUser: fromUser || "Someone" });
  } catch (e) { /* silent fail */ }
};

// POST /api/upload-notes
router.post("/upload-notes", upload.single("file"), async (req, res) => {
  try {
    const { subject, description, uploadedBy, userId, department, semester, unit } = req.body;
    if (!subject || !department || !semester)
      return res.status(400).json({ message: "Subject, department and semester are required." });
    if (!req.file)
      return res.status(400).json({ message: "Please upload a PDF file." });

    const note = await Note.create({
      subject, description: description || "",
      uploadedBy: uploadedBy || "Anonymous",
      userId: userId || null,
      department, semester: Number(semester), unit: unit || "",
      fileName: req.file.originalname,
      fileUrl:  `uploads/${req.file.filename}`,
      fileSize: req.file.size,
    });

    res.status(201).json({ message: "Notes uploaded successfully!", note: withVirtuals(note) });
  } catch (err) {
    if (err.code === "LIMIT_FILE_SIZE")
      return res.status(400).json({ message: "File too large. Max 10 MB." });
    res.status(500).json({ message: "Upload failed.", error: err.message });
  }
});

// PATCH /api/notes/:id/edit — Edit note details
router.patch("/notes/:id/edit", async (req, res) => {
  try {
    const { userId, subject, description, unit, department, semester } = req.body;
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    if (userId && note.userId && note.userId.toString() !== userId.toString())
      return res.status(403).json({ message: "You can only edit your own notes." });

    if (subject)     note.subject     = subject;
    if (description !== undefined) note.description = description;
    if (unit !== undefined)        note.unit        = unit;
    if (department)  note.department  = department;
    if (semester)    note.semester    = Number(semester);

    await note.save();
    res.json({ message: "Note updated!", note: withVirtuals(note) });
  } catch (err) {
    res.status(500).json({ message: "Edit failed.", error: err.message });
  }
});

// GET /api/notes
router.get("/notes", async (req, res) => {
  try {
    const { department, semester, search, sort = "newest" } = req.query;
    const query = {};
    if (department) query.department = department;
    if (semester)   query.semester   = Number(semester);
    if (search)     query.subject    = { $regex: search, $options: "i" };

    const sortMap = { newest: { createdAt: -1 }, views: { views: -1 }, downloads: { downloads: -1 } };
    const notes   = await Note.find(query).sort(sortMap[sort] || { createdAt: -1 });
    res.json(notes.map(withVirtuals));
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// GET /api/notes/user/:userId — get notes by a specific user
router.get("/notes/user/:userId", async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(notes.map(withVirtuals));
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// GET /api/notes/:id
router.get("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found." });
    res.json(withVirtuals(note));
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// POST /api/notes/:id/download — notify uploader
router.post("/notes/:id/download", async (req, res) => {
  try {
    const { downloaderName } = req.body;
    const note = await Note.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } }, { new: true });
    if (!note) return res.status(404).json({ message: "Note not found." });

    // Notify uploader
    await notify(
      note.userId, "download",
      `📥 ${downloaderName || "Someone"} downloaded your note "${note.subject}"`,
      note._id, downloaderName
    );

    res.json({ fileUrl: note.fileUrl, downloads: note.downloads });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// POST /api/notes/:id/like — notify uploader
router.post("/notes/:id/like", async (req, res) => {
  try {
    const { userId, userName } = req.body;
    if (!userId) return res.status(400).json({ message: "userId required." });

    const note        = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    const alreadyLiked = note.likes.some((id) => id.toString() === userId);
    if (alreadyLiked) {
      note.likes = note.likes.filter((id) => id.toString() !== userId);
    } else {
      note.likes.push(userId);
      // Notify uploader when liked
      await notify(
        note.userId, "like",
        `❤️ ${userName || "Someone"} liked your note "${note.subject}"`,
        note._id, userName
      );
    }
    await note.save();
    res.json({ liked: !alreadyLiked, likeCount: note.likes.length });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// POST /api/notes/:id/rate — notify uploader
router.post("/notes/:id/rate", async (req, res) => {
  try {
    const { userId, userName, stars } = req.body;
    if (!stars || stars < 1 || stars > 5)
      return res.status(400).json({ message: "Stars must be 1 to 5." });

    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    if (userId) {
      const existing = note.ratings.find((r) => r.userId?.toString() === userId);
      if (existing) { existing.stars = stars; }
      else {
        note.ratings.push({ userId, stars });
        await notify(
          note.userId, "rating",
          `⭐ ${userName || "Someone"} rated your note "${note.subject}" ${stars} star${stars > 1 ? "s" : ""}`,
          note._id, userName
        );
      }
    } else { note.ratings.push({ stars }); }

    await note.save();
    res.json({ message: "Rating saved!", averageRating: note.averageRating, totalRatings: note.ratings.length });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// POST /api/notes/:id/comment — notify uploader
router.post("/notes/:id/comment", async (req, res) => {
  try {
    const { userId, userName, text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: "Comment text is required." });

    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    note.comments.push({ userId: userId || null, userName: userName || "Anonymous", text: text.trim() });

    await notify(
      note.userId, "comment",
      `💬 ${userName || "Someone"} commented on your note "${note.subject}": "${text.slice(0, 60)}${text.length > 60 ? "..." : ""}"`,
      note._id, userName
    );

    await note.save();
    res.status(201).json({ message: "Comment added!", comments: note.comments });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// DELETE /api/notes/:id
router.delete("/notes/:id", async (req, res) => {
  try {
    const { userId } = req.body;
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    if (userId && note.userId && note.userId.toString() !== userId.toString())
      return res.status(403).json({ message: "You can only delete your own notes." });

    const filePath = path.join(__dirname, "../", note.fileUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: "Note deleted successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed.", error: err.message });
  }
});

// GET /api/dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const User        = require("../models/User");
    const NoteRequest = require("../models/NoteRequest");

    const [totalNotes, totalStudents, pendingRequests,
           mostViewed, mostDownloaded, recentNotes, deptStats] = await Promise.all([
      Note.countDocuments(),
      User.countDocuments(),
      NoteRequest.countDocuments({ isFulfilled: false }),
      Note.find().sort({ views: -1 }).limit(5).select("subject department views downloads"),
      Note.find().sort({ downloads: -1 }).limit(5).select("subject department views downloads"),
      Note.find().sort({ createdAt: -1 }).limit(5).select("subject department createdAt uploadedBy"),
      Note.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 }, totalViews: { $sum: "$views" } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const allNotes = await Note.find({ "ratings.0": { $exists: true } }).select("subject department ratings");
    const topRated = allNotes
      .map((n) => ({
        _id: n._id, subject: n.subject, department: n.department,
        averageRating: n.ratings.length
          ? parseFloat((n.ratings.reduce((a, r) => a + r.stars, 0) / n.ratings.length).toFixed(1)) : 0,
        totalRatings: n.ratings.length,
      }))
      .sort((a, b) => b.averageRating - a.averageRating).slice(0, 5);

    res.json({ totalNotes, totalStudents, pendingRequests,
               mostViewed, mostDownloaded, topRated, recentNotes, departmentStats: deptStats });
  } catch (err) {
    res.status(500).json({ message: "Dashboard error.", error: err.message });
  }
});

module.exports = router;