const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type:     {
    type: String,
    enum: ["download", "like", "comment", "rating", "request_fulfilled"],
    required: true,
  },
  message:  { type: String, required: true },
  noteId:   { type: mongoose.Schema.Types.ObjectId, ref: "Note", default: null },
  fromUser: { type: String, default: "Someone" },
  isRead:   { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);