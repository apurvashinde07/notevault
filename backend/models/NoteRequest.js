const mongoose = require("mongoose");

const noteRequestSchema = new mongoose.Schema({
  requestedBy: { type: String, default: "Anonymous" },
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

  // ✅ Updated department list with Data Science and AIML added
  department: {
    type: String, required: true,
    enum: [
      "Computer Science",
      "Information Technology",
      "Data Science",           // ✅ NEW
      "AIML",                   // ✅ NEW
      "Mechanical Engineering",
      "Civil Engineering",
      "Electrical Engineering",
      "Electronics & Telecommunication",
      "Other",
    ],
  },
  semester:    { type: Number, required: true, min: 1, max: 8 },
  subject:     { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  isFulfilled: { type: Boolean, default: false },
  fulfilledBy: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("NoteRequest", noteRequestSchema);