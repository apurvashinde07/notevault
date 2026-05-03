const express     = require("express");
const NoteRequest = require("../models/NoteRequest");
const router      = express.Router();

// POST /api/requests
router.post("/requests", async (req, res) => {
  try {
    const { requestedBy, userId, department, semester, subject, description } = req.body;
    if (!department || !semester || !subject)
      return res.status(400).json({ message: "Department, semester and subject are required." });

    const request = await NoteRequest.create({
      requestedBy: requestedBy || "Anonymous",
      userId: userId || null,
      department, semester: Number(semester), subject, description: description || "",
    });
    res.status(201).json({ message: "Request posted!", request });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// GET /api/requests
router.get("/requests", async (req, res) => {
  try {
    const requests = await NoteRequest.find({ isFulfilled: false }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

// PATCH /api/requests/:id/fulfill
router.patch("/requests/:id/fulfill", async (req, res) => {
  try {
    const { fulfilledBy } = req.body;
    const request = await NoteRequest.findByIdAndUpdate(
      req.params.id,
      { isFulfilled: true, fulfilledBy: fulfilledBy || "Anonymous" },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: "Request not found." });
    res.json({ message: "Marked as fulfilled!", request });
  } catch (err) {
    res.status(500).json({ message: "Error.", error: err.message });
  }
});

module.exports = router;
