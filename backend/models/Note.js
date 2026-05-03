const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  stars:  { type: Number, min: 1, max: 5, required: true },
}, { _id: false });

const commentSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  userName:  { type: String, default: "Anonymous" },
  text:      { type: String, required: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const noteSchema = new mongoose.Schema({
  // Basic info
  subject:     { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  uploadedBy:  { type: String, default: "Anonymous" },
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
    default: "Computer Science",
  },
  semester: { type: Number, required: true, min: 1, max: 8 },
  unit:     { type: String, default: "" },

  // File
  fileName: { type: String, required: true },
  fileUrl:  { type: String, required: true },
  fileSize: { type: Number, default: 0 },

  // Engagement
  views:     { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  likes:     [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  ratings:   [ratingSchema],
  comments:  [commentSchema],
}, { timestamps: true });

noteSchema.virtual("averageRating").get(function () {
  if (!this.ratings || this.ratings.length === 0) return 0;
  const sum = this.ratings.reduce((a, r) => a + r.stars, 0);
  return parseFloat((sum / this.ratings.length).toFixed(1));
});

noteSchema.virtual("likeCount").get(function () {
  return this.likes ? this.likes.length : 0;
});

noteSchema.set("toJSON",   { virtuals: true });
noteSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Note", noteSchema);