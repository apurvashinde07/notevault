const express      = require("express");
const Notification = require("../models/Notification");
const router       = express.Router();

// GET /api/notifications/:userId — get all notifications for a user
router.get("/notifications/:userId", async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// PATCH /api/notifications/:userId/read-all — mark all as read
router.patch("/notifications/:userId/read-all", async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.params.userId }, { isRead: true });
    res.json({ message: "All marked as read." });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// PATCH /api/notifications/:id/read — mark one as read
router.patch("/notifications/:id/read", async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: "Marked as read." });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

module.exports = router;